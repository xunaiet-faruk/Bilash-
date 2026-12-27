"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Package, Pencil, Plus, Share2, Star, Trash2, X } from "lucide-react";
import { Button, Card, Input, List, Load, Modal, PageHead, Select, Status, Textarea, Thumb, Toggle, cx, useAction, useApi, useConfirm } from "../ui";
import { useSite } from "../providers";
import ShareModal from "./Share";
import { date, dateTime, human, options, taka } from "@/app/lib/format";
import { api, del, post, put, uploadImage } from "@/app/lib/api";

export const Act = ({ icon: I, label, danger, ...p }) => { const c = cx("grid h-9 w-9 place-items-center rounded-full transition disabled:opacity-40", danger ? "text-red-600 hover:bg-red-50" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"); return p.href ? <Link className={c} aria-label={label} title={label} {...p}><I className="h-4 w-4" /></Link> : <button type="button" className={c} aria-label={label} title={label} {...p}><I className="h-4 w-4" /></button>; };
export const Item = ({ image, title, sub, href }) => <div className="flex min-w-0 items-center gap-3"><Thumb src={image} name={title} className="h-11 w-11 text-sm" /><div className="min-w-0 max-w-[16.25rem]">{href ? <Link href={href} className="line-clamp-2 font-semibold leading-snug hover:text-brand-orange-dark">{title}</Link> : <p className="line-clamp-2 font-semibold leading-snug">{title}</p>}{sub && <p className="truncate text-xs text-slate-500">{sub}</p>}</div></div>;

export function Products({ kind }) {
  const admin = kind === "admin";
  const base = `/${kind}/dashboard/products`, path = `/${kind}/products`;
  const [dialog, ask] = useConfirm();
  const [busy, run] = useAction();
  const list = useRef(null);
  const [share, setShare] = useState(null);
  const go = async (fn, done) => { if (await run(fn, done)) list.current?.(); };
  const review = async (p, status) => { const reason = status === "APPROVED" ? "" : await ask({ title: status === "REJECTED" ? "Reject this product?" : "Hide this product?", text: p.title, reason: "Tell the store why", action: status === "REJECTED" ? "Reject" : "Hide", danger: true }); if (reason !== null) go(() => put(`${path}/${p.id}/review`, { status, reason }), "Product updated"); };
  return <><PageHead title="Products" text={admin ? "Review what stores submit and keep the catalog tidy." : "New and edited products are reviewed before customers see them."}><Button variant="outline" href={`${base}/import`}>Import from file</Button><Button href={`${base}/new`}><Plus className="h-4 w-4" />Add product</Button></PageHead>{dialog}<ShareModal item={share} onClose={() => setShare(null)} />
    <List reloadRef={list} path={path} search="Search products" tabs={[["", "All"], ["PENDING_REVIEW", "In review"], ["APPROVED", "Live"], ["REJECTED", "Rejected"], ["INACTIVE", "Hidden"]]} empty={{ icon: Package, title: "No products yet", text: "Add the first one to get started." }}
      columns={[["Product", (p) => <Item image={p.image} title={p.title} sub={admin ? p.store : p.category} href={`${base}/${p.id}`} />], admin && ["Category", (p) => p.category || "–"], ["Price", (p) => taka(p.price), { right: true }], ["Stock", (p) => <span className={p.stock < 1 ? "font-semibold text-red-700" : ""}>{p.stock}</span>, { right: true }], ["Sold", (p) => p.sold, { right: true }], ["Added", (p) => date(p.created_at), { nowrap: true }], ["Status", (p) => <><Status value={p.status} />{p.rejection_reason && <span className="mt-1 block max-w-48 text-xs text-red-700">{p.rejection_reason}</span>}</>],
        ["", (p) => <div className="flex items-center justify-end gap-0.5">{admin && p.status === "PENDING_REVIEW" && <><Button size="sm" variant="navy" disabled={busy} onClick={() => review(p, "APPROVED")}>Approve</Button><Button size="sm" variant="ghost" disabled={busy} onClick={() => review(p, "REJECTED")}>Reject</Button></>}{admin && p.status === "APPROVED" && <><button type="button" aria-pressed={p.is_featured} aria-label={p.is_featured ? "Remove from featured" : "Feature on the homepage"} title={p.is_featured ? "Remove from featured" : "Feature on the homepage"} disabled={busy} onClick={() => go(() => put(`${path}/${p.id}/featured`, { featured: !p.is_featured }), p.is_featured ? "No longer featured" : "Featured on the homepage")} className="grid h-9 w-9 place-items-center rounded-full hover:bg-slate-100"><Star className={cx("h-4 w-4", p.is_featured ? "fill-amber-400 text-amber-500" : "text-slate-500")} /></button><Button size="sm" variant="ghost" disabled={busy} onClick={() => review(p, "INACTIVE")}>Hide</Button></>}{admin && ["INACTIVE", "REJECTED"].includes(p.status) && <Button size="sm" variant="ghost" disabled={busy} onClick={() => review(p, "APPROVED")}>Publish</Button>}{!admin && p.status === "APPROVED" && <Act icon={Share2} label={`Share ${p.title}`} onClick={() => setShare({ title: p.title, image: p.image, price: p.price, path: `/product/${p.slug}` })} />}<Act icon={Pencil} label={`Edit ${p.title}`} href={`${base}/${p.id}`} /><Act icon={Trash2} danger label={`Delete ${p.title}`} disabled={busy} onClick={async () => { if (await ask({ title: "Delete this product?", text: `${p.title} will leave the shop. Past orders keep their details.`, action: "Delete", danger: true })) go(() => del(`${path}/${p.id}`), "Product deleted"); }} /></div>]].filter(Boolean)} /></>;
}

const blank = { title: "", name_bn: "", category_id: "", brand_id: "", short_description: "", description: "", compare_at_price: "", origin: "LOCAL_BD", warranty_info: "", cod: true, resellable: false, tags: [], images: [], skus: [{ id: "", code: "", attributes: {}, price: "", wholesale: "", stock: "", image: "" }], seller_id: "" };

export function ProductPage({ kind, id }) {
  const p = useApi(id ? `/${kind}/products/${id}` : null);
  if (!id) return <Editor kind={kind} start={blank} />;
  return <Load of={p}>{(d) => <Editor key={d.id} kind={kind} id={id} start={{ ...blank, ...Object.fromEntries(Object.entries(d).filter(([, v]) => v !== null)) }} />}</Load>;
}

function Editor({ kind, id, start }) {
  const router = useRouter();
  const [v, setV] = useState(start);
  const [names, setNames] = useState(() => { const n = [...new Set(start.skus.flatMap((s) => Object.keys(s.attributes || {})))]; return n; });
  const [rows, setRows] = useState(() => start.skus.map((s, i) => ({ key: s.id || `n${i}`, ...s, values: [...new Set(start.skus.flatMap((x) => Object.keys(x.attributes || {})))].map((n) => s.attributes?.[n] || "") })));
  const [busy, run] = useAction();
  const [up, runUp] = useAction();
  const next = useRef(0);
  // Resellers sell for up to the shop price, so the wholesale price has to leave them something to earn.
  const margin = Number(useSite().reseller_min_margin ?? 10);
  const most = (price) => Math.round(price * (100 - margin)) / 100;
  const cats = useApi("/categories"), brands = useApi("/brands"), stores = useApi(kind === "admin" && !id ? "/admin/vendors?status=APPROVED&limit=100" : null);
  const set = (k, x) => setV((o) => ({ ...o, [k]: x }));
  const on = (k) => ({ value: v[k] ?? "", onChange: (e) => set(k, e.target.value) });
  const tree = useMemo(() => { const l = cats.data || []; return l.filter((c) => !c.parent_id).flatMap((c) => [c, ...l.filter((x) => x.parent_id === c.id).map((x) => ({ ...x, name: `${c.name} / ${x.name}` }))]); }, [cats.data]);
  const row = (i, o) => setRows((r) => r.map((x, n) => (n === i ? { ...x, ...o } : x)));
  const addImages = async (files) => { for (const f of files) { const r = await runUp(() => uploadImage(f)); if (!r) break; setV((o) => (o.images.length < 12 ? { ...o, images: [...o.images, r.url] } : o)); } };
  const move = (i, d) => { const a = [...v.images]; [a[i], a[i + d]] = [a[i + d], a[i]]; set("images", a); };
  const save = (e) => { e.preventDefault(); run(async () => {
    if (!v.images.length) throw new Error("Add at least one photo");
    const clean = names.map((n) => n.trim());
    if (new Set(clean.map((n) => n.toLowerCase())).size !== clean.length) throw new Error("Each option needs a different name");
    const skus = rows.map((r) => ({ id: r.id || "", code: (r.code || "").trim(), attributes: Object.fromEntries(clean.map((n, i) => [n, r.values[i].trim()])), price: Number(r.price), wholesale: Number(r.wholesale || r.price), stock: Number(r.stock), image: r.image || "" }));
    if (new Set(skus.map((s) => JSON.stringify(s.attributes))).size !== skus.length) throw new Error("Two rows have the same options");
    const { skus: _s, slug: _g, status: _t, rejection_reason: _r, id: _i, ...rest } = v;
    const body = { ...rest, compare_at_price: Number(v.compare_at_price || 0), skus };
    const r = id ? await put(`/${kind}/products/${id}`, body) : await post(`/${kind}/products`, body);
    router.push(`/${kind}/dashboard/products`); return r;
  }, kind === "admin" ? "Product saved" : "Product sent for review"); };
  return (
    <form onSubmit={save}><PageHead title={id ? "Edit product" : "Add a product"} text={kind === "vendor" ? "Our team reviews it before it goes live. This applies to edits too." : undefined}><Button variant="outline" href={`/${kind}/dashboard/products`}>Cancel</Button><Button type="submit" busy={busy}>{kind === "admin" ? "Save product" : "Send for review"}</Button></PageHead>
      {v.rejection_reason && <p role="alert" className="mb-5 rounded-2xl bg-red-50 p-4 text-sm text-red-700">Not approved: {v.rejection_reason}</p>}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21.25rem]">
        <div className="min-w-0 space-y-6">
          <Card title="Details"><div className="grid gap-4"><Input label="Product name" required minLength={3} maxLength={250} {...on("title")} /><Input label="Name in Bangla (optional)" lang="bn" maxLength={250} {...on("name_bn")} /><Input label="Short description" maxLength={300} hint="One line shown next to the price" {...on("short_description")} /><Textarea label="Full description" rows={7} {...on("description")} /></div></Card>
          <Card title="Photos" action={<span className="text-xs text-slate-500">{v.images.length} of 12</span>}><ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">{v.images.map((src, i) => <li key={src} className="relative overflow-hidden rounded-xl border border-slate-200"><Thumb src={src} className="aspect-square h-auto w-full rounded-none" />{i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-brand-navy px-2 py-0.5 text-[0.6875rem] font-semibold text-white">Main</span>}<div className="flex justify-between bg-white"><Act icon={ArrowUp} label="Move earlier" disabled={i === 0} onClick={() => move(i, -1)} /><Act icon={ArrowDown} label="Move later" disabled={i === v.images.length - 1} onClick={() => move(i, 1)} /><Act icon={X} danger label="Remove photo" onClick={() => set("images", v.images.filter((x) => x !== src))} /></div></li>)}
            {v.images.length < 12 && <li><label className="relative grid aspect-square cursor-pointer place-items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-600 focus-within:border-brand-orange hover:border-brand-orange"><span className="flex flex-col items-center gap-1.5 text-xs font-medium">{up ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}{up ? "Uploading" : "Add photos"}</span><input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" aria-label="Add photos" disabled={up} className="absolute inset-0 cursor-pointer opacity-0" onChange={(e) => { const f = [...e.target.files]; e.target.value = ""; addImages(f); }} /></label></li>}</ul></Card>
          <Card title="Price and stock" action={names.length < 3 && <Button size="sm" variant="ghost" onClick={() => { setNames([...names, ["Color", "Size", "Type"].find((n) => !names.includes(n))]); setRows(rows.map((r) => ({ ...r, values: [...r.values, ""] }))); }}><Plus className="h-4 w-4" />Add an option</Button>}>
            {names.length === 0 && <p className="mb-4 text-sm text-slate-600">Selling different colors or sizes? Add an option such as Color.</p>}
            {names.length > 0 && <div className="mb-5 flex flex-wrap gap-3">{names.map((n, i) => <div key={i} className="flex items-end gap-1"><Input label={`Option ${i + 1} name`} value={n} required maxLength={30} onChange={(e) => setNames(names.map((x, k) => (k === i ? e.target.value : x)))} wrap="w-36" /><Act icon={X} label="Remove option" disabled={rows.length > 1 && names.length === 1} onClick={() => { setNames(names.filter((_, k) => k !== i)); setRows(rows.map((r) => ({ ...r, values: r.values.filter((_, k) => k !== i) }))); }} /></div>)}</div>}
            <ul className="space-y-3">{rows.map((r, i) => <li key={r.key} className="rounded-xl border border-slate-200 p-4"><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{names.map((n, k) => <Input key={k} label={n || `Option ${k + 1}`} required maxLength={60} value={r.values[k]} onChange={(e) => row(i, { values: r.values.map((x, z) => (z === k ? e.target.value : x)) })} />)}<Input label="Price (৳)" type="number" required min="1" step="0.01" value={r.price} onChange={(e) => row(i, { price: e.target.value })} /><Input label={v.resellable ? "Wholesale (৳)" : "Wholesale (optional)"} type="number" required={v.resellable} min={v.resellable ? "0.01" : "0"} step="0.01" max={r.price ? (v.resellable ? most(r.price) : r.price) : undefined} hint={v.resellable && r.price > 0 ? (r.wholesale > 0 && r.wholesale <= most(r.price) ? `Resellers can earn up to ${taka(r.price - r.wholesale)}` : `${taka(most(r.price))} or less`) : undefined} value={r.wholesale} onChange={(e) => row(i, { wholesale: e.target.value })} /><Input label="Stock" type="number" required min="0" value={r.stock} onChange={(e) => row(i, { stock: e.target.value })} /><Input label="Code (optional)" maxLength={60} value={r.code} onChange={(e) => row(i, { code: e.target.value })} /></div>{(rows.length > 1 || v.images.length > 1) && names.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-3"><Select aria-label="Photo for this option" className="h-9 w-auto" value={r.image || ""} onChange={(e) => row(i, { image: e.target.value })}><option value="">Use the main photo</option>{v.images.map((s, n) => <option key={s} value={s}>Photo {n + 1}</option>)}</Select>{r.image && <Thumb src={r.image} className="h-9 w-9" />}{rows.length > 1 && <button type="button" onClick={() => setRows(rows.filter((_, k) => k !== i))} className="ml-auto text-sm font-medium text-red-700 hover:underline">Remove</button>}</div>}</li>)}</ul>
            {names.length > 0 && <Button className="mt-4" size="sm" variant="outline" onClick={() => setRows([...rows, { key: `a${++next.current}`, id: "", code: "", values: names.map(() => ""), price: rows.at(-1).price, wholesale: rows.at(-1).wholesale, stock: "", image: "" }])}><Plus className="h-4 w-4" />Add another</Button>}
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Where it belongs"><div className="grid gap-4">{kind === "admin" && !id && <Select label="Store" required {...on("seller_id")}><option value="">Choose</option>{stores.data?.items.map((s) => <option key={s.user_id} value={s.user_id}>{s.store_name}</option>)}</Select>}<Select label="Category" required {...on("category_id")}><option value="">Choose</option>{tree.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select><Select label="Brand" {...on("brand_id")}><option value="">No brand</option>{brands.data?.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select><Input label="Search words" hint="Separate with commas" value={Array.isArray(v.tags) ? v.tags.join(",") : v.tags} onChange={(e) => set("tags", e.target.value.split(",").map((t) => t.trimStart()))} onBlur={() => set("tags", v.tags.map((t) => t.trim()).filter(Boolean))} /></div></Card>
          <Card title="Selling"><div className="grid gap-5"><Input label="Usual price (৳)" type="number" min="0" step="0.01" hint="Shown crossed out if it is higher than the price" {...on("compare_at_price")} /><Select label="Ships from" {...on("origin")}><option value="LOCAL_BD">Bangladesh</option><option value="CHINA_DIRECT">China (China Direct)</option></Select><Input label="Warranty" maxLength={200} placeholder="Such as 6 months" {...on("warranty_info")} /><Toggle label="Cash on delivery" checked={v.cod} onChange={(x) => set("cod", x)} /><Toggle label="Resellers can sell this" hint={`You get the wholesale price, less commission. It must be at least ${margin}% below your price.`} checked={v.resellable} onChange={(x) => set("resellable", x)} /></div></Card>
        </div>
      </div>
    </form>
  );
}

export function Stock({ kind }) {
  const list = useRef(null);
  const [row, setRow] = useState(null);
  const [f, setF] = useState({ delta: "", note: "", threshold: "" });
  const [busy, run] = useAction();
  const h = useApi(row ? `/${kind}/stock/${row.id}/history` : null);
  const open = (r) => { setRow(r); setF({ delta: "", note: "", threshold: r.threshold }); };
  return <><PageHead title="Inventory" text="Every change is recorded with who made it and why." />
    <List reloadRef={list} path={`/${kind}/stock`} tabKey="level" tabs={[["", "All"], ["low", "Running low"], ["out", "Out of stock"]]} search="Search product or code" columns={[["Product", (r) => <Item image={r.image} title={r.title} sub={[options(r.attributes), kind === "admin" && r.store].filter(Boolean).join(" · ")} />], ["Code", (r) => <span className="break-all text-xs text-slate-600">{r.code}</span>], ["Price", (r) => taka(r.price), { right: true }], ["In stock", (r) => <b className={r.stock < 1 ? "text-red-700" : r.stock <= r.threshold ? "text-amber-800" : ""}>{r.stock}</b>, { right: true }], ["Warn at", (r) => r.threshold, { right: true }], ["", (r) => <Button size="sm" variant="outline" onClick={() => open(r)}>Adjust</Button>]]} />
    <Modal open={!!row} onClose={() => setRow(null)} title="Adjust stock">{row && <><Item image={row.image} title={row.title} sub={`${options(row.attributes) || row.code} · ${row.stock} in stock`} /><form className="mt-5 space-y-4" onSubmit={async (e) => { e.preventDefault(); if (await run(() => post(`/${kind}/stock/${row.id}`, { delta: Number(f.delta || 0), note: f.note, threshold: Number(f.threshold) }), "Stock updated")) { setRow(null); list.current?.(); } }}><div className="grid grid-cols-2 gap-4"><Input label="Add or remove" type="number" placeholder="10 or -3" min={-row.stock} hint={f.delta ? `New stock: ${row.stock + Number(f.delta)}` : "Use a minus sign to remove"} value={f.delta} onChange={(e) => setF({ ...f, delta: e.target.value })} /><Input label="Warn me at" type="number" min="0" value={f.threshold} onChange={(e) => setF({ ...f, threshold: e.target.value })} /></div><Input label="Reason" required={!!Number(f.delta)} placeholder="New delivery" maxLength={300} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /><Button type="submit" busy={busy} className="w-full">Save</Button></form>
      <h3 className="mt-7 text-sm font-semibold">History</h3>{h.data?.length ? <ul className="mt-2 divide-y divide-slate-100">{h.data.map((x) => <li key={x.id} className="flex items-center justify-between gap-3 py-2.5 text-sm"><div className="min-w-0"><p className="truncate font-medium">{x.note || human(x.reason)}</p><p className="truncate text-xs text-slate-500">{dateTime(x.created_at)}{x.by && `, ${x.by}`}</p></div><p className="tnum text-right"><b className={x.delta > 0 ? "text-emerald-700" : "text-red-700"}>{x.delta > 0 && "+"}{x.delta}</b><span className="block text-xs text-slate-500">{x.stock_after} left</span></p></li>)}</ul> : <p className="mt-2 text-sm text-slate-600">{h.loading ? "Loading" : "No changes yet."}</p>}</>}</Modal></>;
}

export function StoreReviews({ kind }) {
  const admin = kind === "admin";
  const list = useRef(null);
  const [row, setRow] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, run] = useAction();
  return <><PageHead title="Reviews" text={admin ? "Hide reviews that break the rules. Hidden reviews don't count toward ratings." : "Reply to customers. Your answer is shown under their review."} />
    <List reloadRef={list} path={`/${kind}/reviews`} tabs={admin && [["", "All"], ["APPROVED", "Shown"], ["HIDDEN", "Hidden"]]} empty={{ icon: Star, title: "No reviews yet", text: "Customers can review a product after it is delivered." }} columns={[["Review", (r) => <div className="max-w-md"><p className="flex items-center gap-2"><span className="flex items-center gap-1 font-bold"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{r.rating}</span><b className="font-semibold">{r.title || "No title"}</b></p><p className="mt-1 text-slate-700">{r.comment}</p>{r.seller_reply && <p className="mt-2 rounded-lg bg-slate-50 p-2.5 text-xs"><b>Store reply:</b> {r.seller_reply}</p>}</div>], ["Product", (r) => <Link className="hover:text-brand-orange-dark" href={`/product/${r.slug}`}>{r.product}</Link>], ["Customer", (r) => r.customer], ["Date", (r) => date(r.created_at), { nowrap: true }], admin && ["Status", (r) => <Status value={r.status === "APPROVED" ? "ACTIVE" : "HIDDEN"} />], ["", (r) => admin ? <Button size="sm" variant="outline" disabled={busy} onClick={async () => { if (await run(() => put(`/admin/reviews/${r.id}`, { status: r.status === "APPROVED" ? "HIDDEN" : "APPROVED" }), "Review updated")) list.current(); }}>{r.status === "APPROVED" ? "Hide" : "Show"}</Button> : <Button size="sm" variant="outline" onClick={() => { setRow(r); setMsg(r.seller_reply || ""); }}>{r.seller_reply ? "Edit reply" : "Reply"}</Button>]].filter(Boolean)} />
    <Modal open={!!row} onClose={() => setRow(null)} title="Reply to review"><form onSubmit={async (e) => { e.preventDefault(); if (await run(() => post(`/vendor/reviews/${row.id}/reply`, { message: msg }), "Reply saved")) { setRow(null); list.current(); } }}><p className="rounded-xl bg-slate-50 p-3 text-sm">{row?.comment}</p><Textarea wrap="mt-4" label="Your reply" required maxLength={2000} value={msg} onChange={(e) => setMsg(e.target.value)} /><Button type="submit" busy={busy} className="mt-4 w-full">Save reply</Button></form></Modal></>;
}
