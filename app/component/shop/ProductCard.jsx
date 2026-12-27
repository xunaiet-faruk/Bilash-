"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth, useCart } from "../providers";
import { cx } from "../ui";
import CardPhotos, { useCardPhotos } from "./CardPhotos";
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
  return <button type="button" onClick={toggle} aria-pressed={on} aria-label={`Save ${title}`} className={cx("grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow-sm transition hover:scale-110", on ? "text-red-600" : "text-slate-600", className)}><Heart className={cx("h-[1.125rem] w-[1.125rem]", on && "fill-current")} /></button>;
};

export default function ProductCard({ p, priority, reseller }) {
  const { add } = useCart();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const { box, on, ...shots } = useCardPhotos(p);
  const price = p.reseller_price ?? p.price, old = p.reseller_price ? p.reseller_was : p.old_price;
  const cut = off(price, old);
  const href = `/product/${p.slug}${reseller ? `?ref=${encodeURIComponent(reseller)}` : ""}`;
  const buy = async () => {
    if (p.sku_count > 1) return router.push(href);
    setBusy(true);
    await add(p.sku_id, 1, reseller);
    setBusy(false);
  };
  return (
    <article {...on} className="group relative flex h-full [touch-action:pan-y_pinch-zoom] min-w-0 flex-col overflow-hidden rounded-2xl border border-line/80 bg-white transition duration-450 hover:-translate-y-1 hover:border-brand-navy/20 hover:shadow-xl hover:shadow-brand-navy/10">
      <div ref={box} className="relative aspect-[5/4] overflow-hidden bg-slate-100">
        <CardPhotos {...shots} raised={p.stock < 1} priority={priority} sizes="(min-width: 1920px) 17vw, (min-width: 1400px) 20vw, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" />
        <div className="absolute left-2 top-2 flex flex-wrap items-center gap-1 sm:left-2.5 sm:top-2.5 sm:gap-1.5">
          {cut > 0 && <span className="rounded-full whitespace-nowrap bg-brand-orange-dark px-2 py-1 text-[0.6875rem] sm:px-2.5 font-bold leading-none text-white">-{cut}%</span>}
          {p.origin === "CHINA_DIRECT" && <span className="rounded-full whitespace-nowrap bg-white/95 px-2 py-1 text-[0.6875rem] sm:px-2.5 font-semibold leading-none text-brand-teal-dark shadow-sm">China Direct</span>}
        </div>
        {p.stock < 1 && <span className="absolute inset-x-0 bottom-0 bg-slate-900/80 py-1.5 text-center text-xs font-medium text-white">Out of stock</span>}
        <div className="absolute bottom-2 right-2 z-10 sm:bottom-auto sm:right-2.5 sm:top-2.5"><Heartish id={p.id} title={p.title} /></div>
      </div>
      <div className="flex flex-1 flex-col p-3 sm:px-3.5">
        <p className="flex items-center justify-between gap-2 text-xs leading-4 text-slate-500"><span className="truncate">{reseller ? p.brand || p.category : p.store}{p.sold > 0 && <span className="hidden sm:inline"> · {short(p.sold)} sold</span>}</span>{p.reviews > 0 && <span className="flex shrink-0 items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden /><span className="font-medium text-slate-700">{p.rating.toFixed(1)}</span>({p.reviews})</span>}</p>
        <h3 className="mt-1 line-clamp-2 text-[0.9375rem] font-semibold leading-5 text-ink"><Link href={href} className="after:absolute after:inset-0 group-hover:text-brand-orange-dark">{p.title}</Link></h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1.5">
          <p className="min-w-0 leading-tight">
            <span className="mr-1.5 text-base font-bold text-brand-navy sm:text-lg">{taka(price)}</span>
            {cut > 0 && <s className="text-xs text-slate-500">{taka(old)}</s>}
          </p>
          <button type="button" onClick={buy} disabled={busy || p.stock < 1} aria-label={p.sku_count > 1 ? `Choose options for ${p.title}` : `Add ${p.title} to cart`} className="press relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-navy text-white hover:bg-brand-orange-dark disabled:opacity-40"><ShoppingCart className="h-[1.125rem] w-[1.125rem]" /></button>
        </div>
      </div>
    </article>
  );
}

// ROW and ROWS trim a list so its last row is always full at every column count.
export const ROW = "max-md:[&>:nth-child(n+5)]:hidden md:max-lg:[&>:nth-child(n+4)]:hidden lg:max-wide:[&>:nth-child(n+5)]:hidden wide:max-3xl:[&>:nth-child(n+6)]:hidden";
export const ROWS = "max-md:[&>:nth-child(n+9)]:hidden md:max-lg:[&>:nth-child(n+10)]:hidden lg:max-wide:[&>:nth-child(n+9)]:hidden wide:max-3xl:[&>:nth-child(n+11)]:hidden";
export const Grid = ({ items, reseller, trim, className = "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 wide:grid-cols-5 3xl:grid-cols-6" }) => <ul className={cx("grid gap-3 sm:gap-4", className, trim)}>{items.map((p, i) => <li key={p.id} className="reveal min-w-0"><ProductCard p={p} priority={i < 2} reseller={reseller} /></li>)}</ul>;
