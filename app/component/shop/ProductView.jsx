"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Banknote, Check, RotateCcw, Share2, ShieldCheck, Store, Truck } from "lucide-react";
import { toast } from "sonner";
import { useCart, useSite } from "../providers";
import { Button, Img, Stars, Thumb, cx } from "../ui";
import { Heartish } from "./ProductCard";
import { Qty } from "./CartDrawer";
import { off, short, taka } from "@/app/lib/format";
import { shareUrl } from "@/app/lib/links";

const same = (a, b) => Object.keys(a).every((k) => a[k] === b[k]);

export default function ProductView({ p, from }) {
  const site = useSite();
  const router = useRouter();
  const { add, setOpen } = useCart();
  const start = p.skus.find((s) => s.id === p.sku_id) || p.skus.find((s) => s.stock > 0) || p.skus[0];
  const [pick, setPick] = useState(start?.attributes || {});
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const pics = useMemo(() => [...new Set([...(p.images || []), ...p.skus.map((s) => s.image)].filter(Boolean))], [p]);
  const [pic, setPic] = useState(start?.image || pics[0]);
  const names = [...new Set(p.skus.flatMap((s) => Object.keys(s.attributes)))];
  const sku = p.skus.find((s) => same(s.attributes, pick) && same(pick, s.attributes));
  // A reseller sets one price for every option. The API lowers it where the shop asks less, as in a flash sale.
  const own = from?.prices?.[sku?.id];
  const price = from ? own?.price ?? from.price : sku?.price ?? p.price;
  const was = from ? own?.was ?? 0 : Math.max(sku?.retail || 0, p.old_price || 0);
  const cut = off(price, was);
  const choose = (n, v) => {
    let next = { ...pick, [n]: v };
    if (!p.skus.some((s) => same(s.attributes, next))) next = p.skus.find((s) => s.attributes[n] === v)?.attributes || next;
    setPick(next); setQty(1);
    const s = p.skus.find((x) => same(x.attributes, next));
    if (s?.image) setPic(s.image);
  };
  const buy = async (now) => { setBusy(true); const ok = await add(sku.id, qty, from?.slug || ""); setBusy(false); if (ok && now) { setOpen(false); router.push("/checkout"); } };
  const share = async () => { const url = location.origin + shareUrl(`/product/${p.slug}`, { ref: from?.slug }); try { if (navigator.share) await navigator.share({ title: p.title, url }); else { await navigator.clipboard.writeText(url); toast.success("Link copied"); } } catch { /* closed */ } };
  const out = !sku || sku.stock < 1;
  const china = p.origin === "CHINA_DIRECT";
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-slate-100 lg:max-h-[max(24rem,calc(100dvh-16rem))] lg:w-full"><Img src={pic} alt={p.title} priority sizes="(max-width: 1024px) 100vw, 50vw" />{cut > 0 && <span className="absolute left-4 top-4 rounded-full bg-brand-orange-dark px-3 py-1.5 text-sm font-bold text-white">-{cut}%</span>}<Heartish id={p.id} title={p.title} className="absolute right-4 top-4 h-11 w-11" /></div>
        {pics.length > 1 && <ul className="no-scrollbar mt-3 flex gap-3 overflow-x-auto p-0.5">{pics.map((src, i) => <li key={src}><button type="button" onClick={() => setPic(src)} aria-label={`Photo ${i + 1}`} aria-pressed={src === pic} className={cx("block rounded-xl ring-2 ring-offset-1 transition", src === pic ? "ring-brand-orange" : "ring-transparent hover:ring-slate-300")}><Thumb src={src} className="h-[4.5rem] w-[4.5rem]" /></button></li>)}</ul>}
      </div>
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-3"><p className="text-sm font-medium text-brand-teal-dark">{[p.brand, china ? "China Direct" : "In stock in Bangladesh"].filter(Boolean).join(" · ")}</p><button type="button" onClick={share} aria-label="Share" className="-mt-2 grid h-10 w-10 place-items-center rounded-full text-slate-600 hover:bg-slate-100"><Share2 className="h-[1.125rem] w-[1.125rem]" /></button></div>
        <h1 className="text-2xl font-bold leading-tight tracking-tight text-brand-navy sm:text-[2rem]">{p.title}</h1>
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-600">{p.reviews > 0 ? <a href="#reviews" className="flex items-center gap-2 hover:underline"><Stars value={p.rating} size={16} />{p.rating.toFixed(1)} ({p.reviews} {p.reviews === 1 ? "review" : "reviews"})</a> : "No reviews yet"}{p.sold > 0 && <span>· {short(p.sold)} sold</span>}</p>
        <div className="mt-5 flex flex-wrap items-baseline gap-x-3"><span className="text-3xl font-bold text-brand-navy sm:text-4xl">{taka(price)}</span>{cut > 0 && <><s className="text-lg text-slate-500">{taka(was)}</s><span className="text-sm font-semibold text-emerald-700">You save {taka(was - price)}</span></>}</div>
        {p.flash_pct > 0 && (!from || cut > 0) && <p className="mt-2 text-sm font-medium text-brand-orange-dark">Flash sale price, for a limited time</p>}
        {p.short_description && <p className="mt-4 text-[0.9375rem] leading-relaxed text-slate-700">{p.short_description}</p>}
        {names.map((n) => <fieldset key={n} className="mt-6"><legend className="mb-2.5 text-sm font-semibold">{n}: <span className="font-normal text-slate-600">{pick[n]}</span></legend><div className="flex flex-wrap gap-2">{[...new Set(p.skus.map((s) => s.attributes[n]).filter(Boolean))].map((v) => { const ok = p.skus.some((s) => s.stock > 0 && same(s.attributes, { ...pick, [n]: v })); return <button key={v} type="button" aria-pressed={pick[n] === v} onClick={() => choose(n, v)} className={cx("h-11 min-w-12 rounded-xl border px-4 text-sm font-medium transition", pick[n] === v ? "border-brand-navy bg-brand-navy text-white" : "border-slate-300 hover:border-slate-500", !ok && "opacity-50 line-through")}>{v}</button>; })}</div></fieldset>)}
        <p className={cx("mt-6 flex items-center gap-1.5 text-sm font-medium", out ? "text-red-700" : sku.stock <= 5 ? "text-amber-800" : "text-emerald-700")} aria-live="polite">{out ? "Out of stock" : <><Check className="h-4 w-4" />{sku.stock <= 5 ? `Only ${sku.stock} left` : "In stock"}</>}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3"><Qty label="Quantity" value={qty} max={Math.min(sku?.stock || 1, 99)} onChange={setQty} /><Button size="lg" variant="outline" className="min-w-32 flex-1" busy={busy} disabled={out} onClick={() => buy(false)}>Add to cart</Button><Button size="lg" className="min-w-32 flex-1" disabled={out || busy} onClick={() => buy(true)}>Buy now</Button></div>
        <ul className="mt-7 divide-y divide-slate-200 rounded-2xl border border-slate-200 px-5 text-sm">
          {[[Truck, `Arrives in about ${china ? p.china_delivery_days : p.local_delivery_days} days`, `Delivery ${taka(site.shipping_inside_dhaka)} in Dhaka, ${taka(site.shipping_outside_dhaka)} elsewhere, per store`], [Banknote, p.is_cod_eligible && site.cod ? "Cash on delivery available" : "Pay before delivery", null], [RotateCcw, `${site.return_window_days}-day returns`, "If it arrives damaged, wrong or not as described"], p.warranty_info && [ShieldCheck, "Warranty", p.warranty_info]].filter(Boolean).map(([I, a, b]) => <li key={a} className="flex gap-3 py-3.5"><I className="mt-0.5 h-5 w-5 shrink-0 text-brand-teal-dark" aria-hidden /><div><p className="font-medium">{a}</p>{b && <p className="text-slate-600">{b}</p>}</div></li>)}
        </ul>
        <Link href={from ? `/reseller/store/${from.slug}` : `/store/${p.store_slug}`} className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 p-4 transition hover:border-slate-400"><Thumb src={from ? from.logo : p.store_logo} name={from ? from.name : p.store} /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{from ? from.name : p.store}</p><p className="text-xs text-slate-600">{from ? `Reseller store · Fulfilled by ${p.store}` : p.store_rating > 0 ? `${Number(p.store_rating).toFixed(1)} store rating` : "New store"}</p></div><span className="flex items-center gap-1.5 text-sm font-semibold text-brand-orange-dark"><Store className="h-4 w-4" />Visit</span></Link>
        {p.description && <section className="mt-8"><h2 className="text-lg font-bold text-brand-navy">About this product</h2><p className="mt-3 whitespace-pre-line text-[0.9375rem] leading-7 text-slate-700">{p.description}</p></section>}
      </div>
    </div>
  );
}
