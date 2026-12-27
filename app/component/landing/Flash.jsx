"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { Img } from "../ui";
import { off, taka } from "@/app/lib/format";

function useLeft(end) {
  const [left, set] = useState(null);
  const router = useRouter();
  useEffect(() => {
    const tick = () => { const s = Math.max(0, Math.floor((new Date(end) - Date.now()) / 1000)); set(s); if (s === 0) { clearInterval(t); setTimeout(() => router.refresh(), 1500); } };
    const t = setInterval(tick, 1000);
    tick();
    return () => clearInterval(t);
  }, [end, router]);
  return left;
}

export default function Flash({ items }) {
  const strip = useRef(null);
  const end = items.reduce((m, p) => (!m || p.flash_ends_at < m ? p.flash_ends_at : m), null);
  const left = useLeft(end);
  const top = Math.max(...items.map((p) => off(p.price, p.old_price)));
  const time = left === null ? ["––", "––", "––", "––"] : [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60].map((n) => String(n).padStart(2, "0"));
  const move = (d) => strip.current.scrollBy({ left: d * strip.current.clientWidth * 0.8, behavior: "smooth" });
  if (left === 0) return null;
  return (
    <section aria-labelledby="flash" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col overflow-hidden rounded-3xl bg-brand-navy lg:flex-row">
        <div className="flex shrink-0 flex-col justify-center gap-5 border-b border-dashed border-white/25 p-6 sm:flex-row sm:items-center sm:justify-between lg:w-72 lg:flex-col lg:items-start lg:justify-center lg:border-b-0 lg:border-r lg:p-8">
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-brand-orange text-white"><Zap className="h-5 w-5 fill-current" /></span><div><h2 id="flash" className="text-xl font-bold text-white">Flash sale</h2><p className="text-sm text-slate-300">Up to {top}% off</p></div></div>
          <div role="timer" aria-label="Time left" className="flex gap-2">{time.map((v, i) => <div key={i} className="w-12 text-center"><span className="tnum block rounded-xl bg-white/10 py-2.5 text-lg font-bold text-white">{v}</span><span className="mt-1.5 block text-[11px] text-slate-300">{["Days", "Hours", "Mins", "Secs"][i]}</span></div>)}</div>
          <div className="flex items-center gap-2"><Link href="/deals" className="mr-2 text-sm font-semibold text-white underline-offset-4 hover:underline">See all deals</Link><button type="button" aria-label="Previous deals" onClick={() => move(-1)} className={B}><ChevronLeft className="h-4 w-4" /></button><button type="button" aria-label="More deals" onClick={() => move(1)} className={B}><ChevronRight className="h-4 w-4" /></button></div>
        </div>
        <ul ref={strip} className="no-scrollbar flex min-w-0 flex-1 snap-x scroll-px-4 gap-4 overflow-x-auto p-4 sm:scroll-px-6 sm:p-6">
          {items.map((p) => (
            <li key={p.id} className="group relative w-44 shrink-0 snap-start overflow-hidden rounded-2xl bg-white sm:w-52">
              <div className="relative aspect-square bg-slate-100"><Img src={p.image} sizes="210px" className="transition-transform duration-500 group-hover:scale-105" /><span className="absolute left-2.5 top-2.5 rounded-full bg-brand-orange-dark px-2.5 py-1 text-xs font-bold text-white">-{off(p.price, p.old_price)}%</span></div>
              <div className="p-3.5"><h3 className="truncate text-sm font-medium"><Link href={`/product/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link></h3><p className="mt-1.5 flex items-baseline gap-2"><span className="font-bold text-brand-navy">{taka(p.price)}</span><s className="text-xs text-slate-500">{taka(p.old_price)}</s></p><p className="mt-1.5 text-xs text-slate-600">{p.stock > 0 ? (p.stock <= 10 ? `Only ${p.stock} left` : "In stock") : "Sold out"}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
const B = "hidden h-9 w-9 place-items-center rounded-full border border-white/25 text-white transition hover:bg-white/10 lg:grid";
