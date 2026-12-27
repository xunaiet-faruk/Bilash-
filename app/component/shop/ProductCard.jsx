"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth, useCart } from "../providers";
import { Img, cx } from "../ui";
import { off, taka, short } from "@/app/lib/format";
import { api, del, put } from "@/app/lib/api";

// Saved product ids are shared by every heart on the page.
let saved = { user: null, ids: new Set(), load: null };
const listeners = new Set();
const changed = () => listeners.forEach((f) => f());

export function useSaved(id) {
  const { user } = useAuth();
  const router = useRouter();
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    listeners.add(f);
    if (saved.user !== (user?.id ?? null)) saved = { user: user?.id ?? null, ids: new Set(), load: null };
    if (user && !saved.load) saved.load = api("/wishlist").then((l) => { saved.ids = new Set(l.map((p) => p.id)); changed(); }, () => {});
    return () => listeners.delete(f);
  }, [user]);
  const on = !!user && saved.ids.has(id);
  const toggle = async () => {
    if (!user) return router.push(`/login?next=${encodeURIComponent(location.pathname)}`);
    if (on) saved.ids.delete(id); else saved.ids.add(id);
    changed();
    try { await (on ? del : put)(`/wishlist/${id}`); toast.success(on ? "Removed from saved items" : "Saved for later"); }
    catch (e) { if (on) saved.ids.add(id); else saved.ids.delete(id); changed(); toast.error(e.message); }
  };
  return [on, toggle];
}

export const Heartish = ({ id, title, className }) => {
  const [on, toggle] = useSaved(id);
  return <button type="button" onClick={toggle} aria-pressed={on} aria-label={`Save ${title}`} className={cx("grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow-sm transition hover:scale-110", on ? "text-red-600" : "text-slate-600", className)}><Heart className={cx("h-[18px] w-[18px]", on && "fill-current")} /></button>;
};

export default function ProductCard({ p, priority, reseller }) {
  const { add } = useCart();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const price = p.reseller_price ?? p.price;
  const cut = p.reseller_price ? 0 : off(p.price, p.old_price);
  const href = `/product/${p.slug}${reseller ? `?ref=${encodeURIComponent(reseller)}` : ""}`;
  const buy = async () => {
    if (p.sku_count > 1) return router.push(href);
    setBusy(true);
    await add(p.sku_id, 1, reseller);
    setBusy(false);
  };
  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-line/80 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-brand-navy/20 hover:shadow-xl hover:shadow-brand-navy/10">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Img src={p.image} alt="" priority={priority} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 290px" className="transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {cut > 0 && <span className="rounded-full bg-brand-orange-dark px-2.5 py-1 text-[11px] font-bold leading-none text-white">-{cut}%</span>}
          {p.origin === "CHINA_DIRECT" && <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold leading-none text-brand-teal-dark shadow-sm">China Direct</span>}
        </div>
        {p.stock < 1 && <span className="absolute inset-x-0 bottom-0 bg-slate-900/80 py-1.5 text-center text-xs font-medium text-white">Out of stock</span>}
      </div>
      <div className="absolute right-2.5 top-2.5 z-10"><Heartish id={p.id} title={p.title} /></div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="truncate text-xs text-slate-500">{p.store}</p>
        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-medium leading-5 text-ink"><Link href={href} className="after:absolute after:inset-0 group-hover:text-brand-orange-dark">{p.title}</Link></h3>
        <p className="mt-1.5 flex h-4 items-center gap-1 text-xs text-slate-600">
          {p.reviews > 0 && <><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden /><span className="font-medium">{p.rating.toFixed(1)}</span><span className="text-slate-500">({p.reviews})</span></>}
          {p.sold > 0 && <span className="text-slate-500">{p.reviews > 0 && "· "}{short(p.sold)} sold</span>}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className="min-w-0 leading-tight">
            {cut > 0 && <s className="block text-xs text-slate-500">{taka(p.old_price)}</s>}
            <span className="text-base font-bold text-brand-navy sm:text-lg">{taka(price)}</span>
          </p>
          <button type="button" onClick={buy} disabled={busy || p.stock < 1} aria-label={p.sku_count > 1 ? `Choose options for ${p.title}` : `Add ${p.title} to cart`} className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-navy text-white transition hover:bg-brand-orange-dark disabled:opacity-40"><ShoppingCart className="h-[18px] w-[18px]" /></button>
        </div>
      </div>
    </article>
  );
}

export const Grid = ({ items, reseller, className = "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" }) => <ul className={cx("grid gap-3 sm:gap-5", className)}>{items.map((p, i) => <li key={p.id} className="min-w-0"><ProductCard p={p} priority={i < 2} reseller={reseller} /></li>)}</ul>;
