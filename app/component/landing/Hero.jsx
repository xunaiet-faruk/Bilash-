"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Pause, Play, Star } from "lucide-react";
import { Button, Img, cx } from "../ui";
import { useCart } from "../providers";
import { off, taka } from "@/app/lib/format";

const u = (id) => `https://images.unsplash.com/photo-${id}?w=2400&q=80&auto=format&fit=crop`;
const SLIDES = [
  { tag: "China Direct", title: "Factory prices,\nno middleman.", text: "Order straight from trusted suppliers and pay in taka.", cta: "Shop China Direct", href: "/china-direct", color: "18,32,61", image: u("1590658268037-6bf12165a8df") },
  { tag: "Local stores", title: "Dhaka to your\ndoor.", text: "In stock in Bangladesh and on its way fast.", cta: "Shop local stock", href: "/shop?origin=local", color: "10,96,80", image: u("1523275335684-37898b6baf30") },
  { tag: "Reseller program", title: "Sell with zero\ninventory.", text: "Pick products, set your price and keep the difference.", cta: "Start reselling", href: "/reseller", color: "168,48,10", image: u("1607082348824-0a96f2a4b9da") },
];

export default function Hero({ picks }) {
  const [at, setAt] = useState(0);
  const [play, setPlay] = useState(true);
  const [hover, setHover] = useState(false);
  const { add } = useCart();
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlay(false); }, []); // eslint-disable-line react-hooks/set-state-in-effect
  useEffect(() => { if (!play || hover) return; const t = setTimeout(() => setAt((i) => (i + 1) % SLIDES.length), 6000); return () => clearTimeout(t); }, [at, play, hover]);
  const p = picks[at % Math.max(picks.length, 1)];
  const cut = p ? off(p.price, p.old_price) : 0;
  return (
    <section aria-label="Highlights" className="wrap pt-4 sm:pt-5" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="grid gap-4 lg:grid-cols-4 lg:gap-5">
        <div className="relative h-[18.75rem] overflow-hidden rounded-3xl bg-brand-navy sm:h-[21.25rem] lg:col-span-3 lg:h-[23.75rem]">
          {SLIDES.map((s, i) => (
            <div key={s.tag} inert={i !== at} aria-hidden={i !== at} className={cx("absolute inset-0 transition-opacity duration-700", i === at ? "opacity-100" : "opacity-0")}>
              <Img src={s.image} priority={i === 0} sizes="(max-width: 1024px) 100vw, 75vw" className={i === at ? "animate-hero" : ""} />
              <div className="absolute inset-0" style={{ background: `linear-gradient(100deg, rgba(${s.color},.96) 0%, rgba(${s.color},.82) 38%, rgba(${s.color},.12) 78%)` }} />
              <div className="absolute inset-0 flex max-w-lg flex-col items-start justify-center px-6 pb-8 sm:px-12">
                <span className={cx(i === at && "animate-up", "rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm")}>{s.tag}</span>
                {i === 0 ? <h1 className={cx(H, i === at && "animate-up [animation-delay:80ms]")}>{s.title}</h1> : <h2 className={cx(H, i === at && "animate-up [animation-delay:80ms]")}>{s.title}</h2>}
                <p className={cx("mt-2.5 text-[0.9375rem] leading-relaxed text-white/90 sm:text-base", i === at && "animate-up [animation-delay:160ms]")}>{s.text}</p>
                <span className={cx("mt-5", i === at && "animate-up [animation-delay:240ms]")}><Link href={s.href} className="press group inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-brand-navy hover:bg-brand-cream">{s.cta}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link></span>
              </div>
            </div>
          ))}
          <div className="absolute bottom-4 left-6 flex items-center gap-1 sm:left-12">
            {SLIDES.map((s, i) => <button key={s.tag} type="button" onClick={() => setAt(i)} aria-label={`Show ${s.tag}`} aria-current={i === at} className="grid h-8 place-items-center px-1"><span className={cx("block h-1.5 rounded-full transition-all", i === at ? "w-9 bg-white" : "w-4 bg-white/50")} /></button>)}
            <button type="button" onClick={() => setPlay((x) => !x)} aria-label={play ? "Pause slides" : "Play slides"} className="grid h-8 w-8 place-items-center text-white">{play ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}</button>
          </div>
        </div>
        {p && (
          <article key={p.id} className="relative flex animate-fade overflow-hidden rounded-3xl border border-line bg-white shadow-sm lg:h-[23.75rem] lg:flex-col">
            <div className="relative w-2/5 shrink-0 bg-slate-100 lg:h-[11.5rem] lg:w-full"><Img src={p.image} sizes="(max-width: 1024px) 40vw, 25vw" priority />{cut > 0 && <span className="absolute right-3 top-3 rounded-full bg-brand-orange-dark px-2.5 py-1 text-xs font-bold text-white">{cut}% off</span>}</div>
            <div className="flex min-w-0 flex-1 flex-col p-4">
              <p className="text-xs font-semibold text-brand-teal-dark">{p.flash_pct ? "In the flash sale" : "Popular right now"}</p>
              <h2 className="mt-1 line-clamp-2 text-base font-semibold leading-snug text-brand-navy lg:text-[1.0625rem]"><Link href={`/product/${p.slug}`} className="hover:text-brand-orange-dark">{p.title}</Link></h2>
              {p.reviews > 0 && <p className="mt-1 flex items-center gap-1 text-xs text-slate-600"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{p.rating.toFixed(1)} ({p.reviews})</p>}
              <p className="mt-2 flex flex-wrap items-baseline gap-x-2"><span className="text-xl font-bold text-brand-navy">{taka(p.price)}</span>{cut > 0 && <s className="text-sm text-slate-500">{taka(p.old_price)}</s>}</p>
              <div className="mt-auto pt-3">{p.sku_count > 1 ? <Button variant="navy" className="w-full" href={`/product/${p.slug}`}>Choose options</Button> : <Button variant="navy" className="w-full" onClick={() => add(p.sku_id)}>Add to cart</Button>}</div>
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
const H = "title mt-3 whitespace-pre-line text-[2rem] leading-[1.08] text-white sm:text-[2.75rem]";
