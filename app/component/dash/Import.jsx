"use client";

import { useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { Badge, Button, Card, Loading, PageHead, Table, useAction, useApi } from "../ui";
import { useSite } from "../providers";
import { taka } from "@/app/lib/format";
import { post } from "@/app/lib/api";

// [field, header, accepted names, note]
const COLS = [
  ["title", "name", ["name", "product_name", "title"], "Required. Rows with the same name become options of one product."],
  ["category", "category", ["category"], "Required. Must match a category in the shop."],
  ["store", "store", ["store", "vendor", "supplier"], "Required for admins. The store that sells it."],
  ["price", "price", ["price", "selling_price", "sale_price"], "Required. Customer price in taka."],
  ["stock", "stock", ["stock", "quantity", "qty"], "Required. Whole number."],
  ["image", "image_url", ["image_url", "image", "images"], "Required. Photo links; separate several with |"],
  ["wholesale", "wholesale_price", ["wholesale_price", "wholesale"], "Set it to let resellers sell the product. Leave enough below the price for them to earn."],
  ["compare", "usual_price", ["usual_price", "compare_at_price", "old_price"], "Shown crossed out."],
  ["brand", "brand", ["brand"], "Must match a brand in the shop."],
  ["color", "color", ["color", "colour"], "For products with colors."],
  ["size", "size", ["size"], "For products with sizes."],
  ["code", "sku", ["sku", "code"], "Your own code."],
  ["description", "description", ["description", "details"], "Plain text."],
  ["tags", "tags", ["tags"], "Search words; separate with |"],
];
const norm = (h) => String(h ?? "").replace(/^\uFEFF/, "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const number = (s) => { const t = String(s ?? "").replace(/[,৳\s]/g, ""); return t === "" ? NaN : Number(t); };
const split = (s) => String(s || "").split(/[|;]/).map((x) => x.trim()).filter(Boolean);

async function read(file) {
  if (file.size > 5 * 1024 * 1024) throw new Error("Choose a file smaller than 5 MB");
  const ext = file.name.split(".").pop().toLowerCase();
  let rows;
  if (ext === "csv") {
    const Papa = (await import("papaparse")).default;
    rows = await new Promise((ok, no) => Papa.parse(file, { header: true, skipEmptyLines: "greedy", transformHeader: norm, complete: (r) => ok(r.data), error: no }));
  } else if (["xlsx", "xls"].includes(ext)) {
    const X = await import("xlsx");
    const b = X.read(await file.arrayBuffer());
    rows = X.utils.sheet_to_json(b.Sheets[b.SheetNames[0]], { defval: "", raw: false }).map((o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [norm(k), v])));
  } else throw new Error("Choose a .csv, .xlsx or .xls file");
  if (!rows.length) throw new Error("This file has no products");
  if (rows.length > 1000) throw new Error("Import up to 1,000 rows at a time");
  return rows.map((r) => Object.fromEntries(COLS.map(([k, , names]) => [k, String(r[names.find((n) => n in r)] ?? "").trim()])));
}

function build(rows, { cats, brands, stores, admin, margin }) {
  const by = (l, n, key = "name") => l.find((x) => x[key].toLowerCase() === n.toLowerCase());
  const groups = new Map();
  rows.forEach((r, i) => { const k = `${r.title.toLowerCase()}|${r.store.toLowerCase()}`; const g = r.title ? k : `row${i}`; if (!groups.has(g)) groups.set(g, []); groups.get(g).push({ ...r, line: i + 2 }); });
  return [...groups.values()].map((g) => {
    const f = g[0], bad = [];
    const cat = by(cats, f.category), brand = f.brand && by(brands, f.brand), store = admin && by(stores, f.store, "store_name");
    if (f.title.length < 3) bad.push("Name is missing");
    if (!cat) bad.push(f.category ? `Unknown category “${f.category}”` : "Category is missing");
    if (f.brand && !brand) bad.push(`Unknown brand “${f.brand}”`);
    if (admin && !store) bad.push(f.store ? `Unknown store “${f.store}”` : "Store is missing");
    const images = [...new Set(g.flatMap((r) => split(r.image)))].slice(0, 12);
    if (!images.length) bad.push("Add an image link"); else if (images.some((u) => !/^https?:\/\//i.test(u))) bad.push("Image links must start with https://");
    const useColor = g.some((r) => r.color), useSize = g.some((r) => r.size);
    const resellable = g.every((r) => r.wholesale);
    const skus = g.map((r) => {
      const price = number(r.price), stock = number(r.stock), w = r.wholesale ? number(r.wholesale) : price;
      if (!(price > 0)) bad.push(`Row ${r.line}: price is missing`);
      if (!Number.isInteger(stock) || stock < 0) bad.push(`Row ${r.line}: stock must be a whole number`);
      if (!(w >= 0 && w <= price) && price > 0) bad.push(`Row ${r.line}: wholesale is above the price`);
      else if (resellable && price > 0 && !(w > 0 && w <= Math.round(price * (100 - margin)) / 100)) bad.push(`Row ${r.line}: wholesale must be at least ${margin}% below the price`);
      if ((useColor && !r.color) || (useSize && !r.size)) bad.push(`Row ${r.line}: color or size is missing`);
      return { id: "", code: r.code, attributes: { ...(useColor && { Color: r.color }), ...(useSize && { Size: r.size }) }, price, wholesale: w, stock, image: g.length > 1 ? split(r.image)[0] || "" : "" };
    });
    if (new Set(skus.map((s) => JSON.stringify(s.attributes))).size !== skus.length) bad.push("Rows repeat the same options");
    return { id: `${f.line}`, title: f.title, bad, status: bad.length ? "bad" : "ready", price: Math.min(...skus.map((s) => s.price)), stock: skus.reduce((a, s) => a + s.stock, 0), options: skus.length,
      body: { title: f.title, name_bn: "", category_id: cat?.id, brand_id: brand?.id || "", short_description: "", description: f.description, compare_at_price: number(f.compare) || 0, origin: "LOCAL_BD", warranty_info: "", cod: true, resellable, tags: split(f.tags), images, skus, seller_id: store?.user_id || "" } };
  });
}

export default function Import({ kind }) {
  const admin = kind === "admin";
  const cats = useApi("/categories"), brands = useApi("/brands"), stores = useApi(admin ? "/admin/vendors?status=APPROVED&limit=100" : null);
  const [items, setItems] = useState(null);
  const [name, setName] = useState("");
  const [busy, run] = useAction();
  const margin = Number(useSite().reseller_min_margin ?? 10);
  const ready = cats.data && brands.data && (!admin || stores.data);
  const cols = COLS.filter(([k]) => admin || k !== "store");
  const template = () => {
    const c = cats.data?.[0]?.name || "", s = stores.data?.items?.[0]?.store_name || "";
    const row = (o) => cols.map(([k]) => `"${String(o[k] ?? "").replace(/"/g, '""')}"`).join(",");
    const base = { title: "Cotton T-shirt", category: c, store: s, price: 650, wholesale: 480, stock: 20, image: "https://example.com/shirt.jpg", color: "Blue", description: "Soft everyday cotton", tags: "shirt|cotton" };
    const url = URL.createObjectURL(new Blob(["\uFEFF" + [cols.map((x) => x[1]).join(","), row({ ...base, size: "M" }), row({ ...base, size: "L" })].join("\n")], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "products-template.csv" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const todo = items?.filter((i) => i.status === "ready" || i.status === "failed") || [];
  const start = () => run(async () => {
    for (const it of todo) {
      const mark = (o) => setItems((l) => l.map((x) => (x.id === it.id ? { ...x, ...o } : x)));
      mark({ status: "saving" });
      for (let tries = 0; ; tries++) {
        try { await post(`/${kind}/products`, it.body); mark({ status: "done", bad: [] }); break; }
        catch (e) { if (e.status === 429 && tries < 5) { await new Promise((r) => setTimeout(r, 15000)); continue; } mark({ status: "failed", bad: [e.message] }); break; }
      }
    }
  });
  const label = { bad: ["Needs fixing", "red"], ready: ["Ready", "blue"], saving: ["Saving", "amber"], done: ["Added", "green"], failed: ["Not added", "red"] };
  return <><PageHead title="Import products" text="Add many products from a CSV or Excel file. Nothing is saved until you press Import."><Button variant="outline" href={`/${kind}/dashboard/products`}>Back to products</Button><Button variant="outline" onClick={template} disabled={!ready}><Download className="h-4 w-4" />Download template</Button></PageHead>
    {!ready ? <Card><Loading rows={3} /></Card> : <div className="space-y-6"><label className="relative flex cursor-pointer flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center focus-within:border-brand-orange hover:border-brand-orange"><FileSpreadsheet className="h-9 w-9 text-brand-orange-dark" /><b className="mt-3">{name || "Choose a file"}</b><span className="mt-1 text-sm text-slate-600">CSV or Excel, up to 1,000 rows and 5 MB</span><input type="file" accept=".csv,.xlsx,.xls" disabled={busy} aria-label="Choose a product file" className="absolute inset-0 cursor-pointer opacity-0" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setItems(null); setName(f.name); const r = await run(() => read(f)); if (r) setItems(build(r, { cats: cats.data, brands: brands.data, stores: stores.data?.items || [], admin, margin })); }} /></label>
      {items ? <Card title={`${items.length} ${items.length === 1 ? "product" : "products"}, ${items.filter((i) => i.status === "done").length} added`} pad={false} action={todo.length > 0 && <Button size="sm" busy={busy} onClick={start}>Import {todo.length}</Button>}><Table rows={items} columns={[["Product", (i) => <><b className="font-semibold">{i.title || "No name"}</b>{i.bad.length > 0 && <ul className="mt-1 text-xs text-red-700">{i.bad.slice(0, 4).map((b, n) => <li key={n}>{b}</li>)}</ul>}</>], ["Options", (i) => i.options, { right: true }], ["Price", (i) => (i.price > 0 ? taka(i.price) : "–"), { right: true }], ["Stock", (i) => (i.stock >= 0 ? i.stock : "–"), { right: true }], ["Status", (i) => <Badge tone={label[i.status][1]}>{label[i.status][0]}</Badge>]]} /></Card>
        : <Card title="Columns" pad={false}><Table rows={cols.map(([id, h, , note]) => ({ id, h, note }))} columns={[["Column", (c) => <code className="text-sm font-semibold">{c.h}</code>], ["What to put in it", (c) => c.note]]} /></Card>}</div>}</>;
}
