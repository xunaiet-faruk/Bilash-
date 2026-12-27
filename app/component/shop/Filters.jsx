"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button, Input, Select, cx } from "../ui";

// Kept outside Filters so typing a price does not rebuild the box and lose focus.
const Group = ({ title, children: c }) => <fieldset className="border-b border-slate-200 py-5 first:pt-0"><legend className="float-left mb-3 w-full text-sm font-semibold text-brand-navy">{title}</legend><div className="clear-both space-y-1">{c}</div></fieldset>;
const Pick = ({ type = "radio", on, label, extra, onChange, name }) => <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm text-slate-700 hover:text-slate-950"><input type={type} name={name} checked={on} onChange={onChange} className="h-4 w-4 accent-brand-orange-dark" /><span className="flex-1">{label}</span>{extra != null && <span className="text-xs text-slate-500">{extra}</span>}</label>;

export default function Filters({ categories, brands, total, lock = {}, children }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const ref = useRef(null);
  const [all, setAll] = useState(false);
  const [price, setPrice] = useState({ min: sp.get("min_price") || "", max: sp.get("max_price") || "" });
  const key = sp.toString();
  useEffect(() => { setPrice({ min: sp.get("min_price") || "", max: sp.get("max_price") || "" }); }, [key]); // eslint-disable-line
  const set = (o) => { const n = new URLSearchParams(sp); n.delete("page"); for (const [k, v] of Object.entries(o)) if (v) n.set(k, v); else n.delete(k); start(() => router.push(`${path}${n.size ? `?${n}` : ""}`, { scroll: false })); };
  const picked = (sp.get("brand") || "").split(",").filter(Boolean);
  const active = ["category", "brand", "min_price", "max_price", "rating", "in_stock", "origin", "q"].filter((k) => sp.get(k));
  const panel = (id) => (
    <div>
      {!lock.category && <Group title="Category"><Pick name={id + "c"} label="All categories" on={!sp.get("category")} onChange={() => set({ category: "" })} />{categories.filter((c) => c.products > 0).map((c) => <Pick key={c.id} name={id + "c"} label={c.name} extra={c.products} on={sp.get("category") === c.slug} onChange={() => set({ category: c.slug })} />)}</Group>}
      <Group title="Price (৳)"><form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); set({ min_price: price.min, max_price: price.max }); }}><Input type="number" min="0" inputMode="numeric" aria-label="Lowest price" placeholder="Min" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} className="h-10 min-w-0 px-2.5" /><span className="text-slate-400">–</span><Input type="number" min="0" inputMode="numeric" aria-label="Highest price" placeholder="Max" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} className="h-10 min-w-0 px-2.5" /><Button type="submit" size="sm" variant="outline" className="px-3">Go</Button></form></Group>
      {brands.length > 0 && <Group title="Brand"><>{brands.filter((b, i) => all || i < 8 || picked.includes(b.slug)).map((b) => <Pick key={b.id} type="checkbox" label={b.name} on={picked.includes(b.slug)} onChange={() => set({ brand: (picked.includes(b.slug) ? picked.filter((x) => x !== b.slug) : [...picked, b.slug]).join(",") })} />)}{brands.length > 8 && <button type="button" onClick={() => setAll(!all)} aria-expanded={all} className="min-h-9 text-sm font-semibold text-brand-orange-dark hover:underline">{all ? "Show fewer" : `Show all ${brands.length} brands`}</button>}</></Group>}
      <Group title="Rating">{[["", "Any rating"], ["4", "4 stars and up"], ["3", "3 stars and up"]].map(([v, l]) => <Pick key={v} name={id + "r"} label={l} on={(sp.get("rating") || "") === v} onChange={() => set({ rating: v })} />)}</Group>
      {!lock.origin && <Group title="Ships from">{[["", "Anywhere"], ["local", "Bangladesh"], ["china", "China"]].map(([v, l]) => <Pick key={v} name={id + "o"} label={l} on={(sp.get("origin") || "") === v} onChange={() => set({ origin: v })} />)}</Group>}
      <div className="py-5"><Pick type="checkbox" label="In stock only" on={!!sp.get("in_stock")} onChange={() => set({ in_stock: sp.get("in_stock") ? "" : "1" })} /></div>
    </div>
  );
  return (
    <div className="lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-8">
      <aside aria-label="Filters" className="thin-scroll hidden lg:sticky lg:top-24 lg:-ml-1 lg:block lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:pl-1 lg:pr-3">{panel("d")}</aside>
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600" aria-live="polite"><b className="font-semibold text-slate-900">{total}</b> {total === 1 ? "product" : "products"}</p>
          <div className="flex items-center gap-2"><Button variant="outline" size="sm" className="h-10 lg:hidden" onClick={() => ref.current.showModal()}><SlidersHorizontal className="h-4 w-4" />Filters{active.length > 0 && ` (${active.length})`}</Button><Select aria-label="Sort by" value={sp.get("sort") || ""} onChange={(e) => set({ sort: e.target.value })} className="h-10 w-auto rounded-full"><option value="">Most popular</option><option value="newest">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="rating">Top rated</option></Select></div>
        </div>
        {active.length > 0 && <div className="mb-5 flex flex-wrap gap-2">{active.map((k) => { const v = sp.get(k); const l = { category: categories.find((c) => c.slug === v)?.name || v, brand: picked.map((s) => brands.find((b) => b.slug === s)?.name || s).join(", "), min_price: `From ৳${v}`, max_price: `Up to ৳${v}`, rating: `${v}+ stars`, in_stock: "In stock", origin: v === "china" ? "From China" : "From Bangladesh", q: `“${v}”` }[k]; return <button key={k} type="button" onClick={() => set({ [k]: "" })} aria-label={`Remove filter ${l}`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-slate-100 px-3.5 text-[0.8125rem] font-medium hover:bg-slate-200">{l}<X className="h-3.5 w-3.5" /></button>; })}<button type="button" onClick={() => start(() => router.push(path))} className="px-2 text-[0.8125rem] font-semibold text-brand-orange-dark hover:underline">Clear all</button></div>}
        <div className={cx("transition-opacity", pending && "opacity-50")} aria-busy={pending}>{children}</div>
      </div>
      <dialog ref={ref} aria-label="Filters" onMouseDown={(e) => e.target === ref.current && ref.current.close()} className="m-0 ml-auto h-dvh max-h-none w-[88%] max-w-sm bg-white p-0 backdrop:bg-slate-950/50 open:animate-slide"><div className="flex h-full flex-col"><header className="flex items-center justify-between border-b px-5 py-3"><h2 className="font-semibold">Filters</h2><button type="button" aria-label="Close filters" onClick={() => ref.current.close()} className="grid h-10 w-10 place-items-center rounded-full hover:bg-slate-100"><X className="h-5 w-5" /></button></header><div className="flex-1 overflow-y-auto p-5">{panel("m")}</div><footer className="border-t p-4"><Button className="w-full" onClick={() => ref.current.close()}>Show {total} products</Button></footer></div></dialog>
    </div>
  );
}
