import Link from "next/link";
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import { get } from "@/app/lib/server";
import Filters from "./Filters";
import { Grid } from "./ProductCard";

const KEYS = ["q", "category", "brand", "store", "min_price", "max_price", "rating", "origin", "in_stock", "deals", "sort", "page"];

// Listing is the product browser shared by shop, category, deals, China Direct and store pages.
export default async function Listing({ title, text, path, searchParams, lock = {}, header }) {
  const sp = await searchParams;
  const q = new URLSearchParams();
  for (const k of KEYS) { const v = lock[k] ?? sp[k]; if (typeof v === "string" && v) q.set(k, v); }
  q.set("limit", "24");
  const [d, categories, brands] = await Promise.all([get(`/products?${q}`, 30), get("/categories"), get("/brands")]);
  const list = d || { items: [], total: 0, page: 1, pages: 0 };
  const link = (page) => { const n = new URLSearchParams(Object.entries(sp).filter(([, v]) => typeof v === "string")); if (page > 1) n.set("page", page); else n.delete("page"); return `${path}${n.size ? `?${n}` : ""}`; };
  const P = "grid h-11 w-11 place-items-center rounded-full border border-slate-300 hover:bg-slate-50";
  return (
    <div className="wrap py-8 sm:py-10">
      {header || <div className="mb-8"><h1 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-4xl">{title}</h1>{text && <p className="mt-2 max-w-2xl text-[0.9375rem] leading-relaxed text-slate-600">{text}</p>}</div>}
      <Filters categories={categories || []} brands={brands || []} total={list.total} lock={lock}>
        {list.items.length ? <Grid items={list.items} className="grid-cols-2 md:grid-cols-3 wide:grid-cols-4 3xl:grid-cols-6" /> : <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-20 text-center"><SearchX className="mx-auto h-9 w-9 text-slate-400" /><h2 className="mt-4 font-semibold">No products match</h2><p className="mt-1 text-sm text-slate-600">Try removing a filter or searching for something else.</p></div>}
        {list.pages > 1 && <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-4 text-sm">{list.page > 1 ? <Link href={link(list.page - 1)} aria-label="Previous page" className={P}><ChevronLeft className="h-5 w-5" /></Link> : <span className="w-11" />}<span className="tnum">Page {list.page} of {list.pages}</span>{list.page < list.pages ? <Link href={link(list.page + 1)} aria-label="Next page" className={P}><ChevronRight className="h-5 w-5" /></Link> : <span className="w-11" />}</nav>}
      </Filters>
    </div>
  );
}
