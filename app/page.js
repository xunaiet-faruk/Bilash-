import Link from "next/link";
import { ArrowRight, BadgeCheck, Star, Store, TrendingUp } from "lucide-react";
import Hero from "./component/landing/Hero";
import Flash from "./component/landing/Flash";
import { Grid } from "./component/shop/ProductCard";
import { Img, Thumb } from "./component/ui";
import { get, siteUrl } from "./lib/server";
import { off, short, taka } from "./lib/format";

export const revalidate = 60;
export const metadata = { alternates: { canonical: "/" } };

const W = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const Head = ({ title, href, link = "See all" }) => <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6"><h2 className="text-xl font-bold tracking-tight text-brand-navy sm:text-[28px] sm:leading-8">{title}</h2>{href && <Link href={href} className="group flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-orange-dark">{link}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></Link>}</div>;

export default async function Home() {
  const d = await get("/home");
  const cats = d.categories.filter((c) => !c.parent_id && c.image_url);
  const picks = (d.flash.length >= 3 ? d.flash : [...d.flash, ...d.top]).filter((p) => p.stock > 0).slice(0, 3);
  const ld = { "@context": "https://schema.org", "@type": "WebSite", url: siteUrl, potentialAction: { "@type": "SearchAction", target: `${siteUrl}/shop?q={q}`, "query-input": "required name=q" } };
  return (
    <div className="space-y-12 pb-16 sm:space-y-16 sm:pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Hero picks={picks} />

      {cats.length > 0 && <section className={W}><Head title="Shop by category" href="/shop" link="All products" />
        <ul className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-6 sm:px-0 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
          {cats.slice(0, 8).map((c) => <li key={c.id} className="w-24 shrink-0 sm:w-auto"><Link href={`/category/${c.slug}`} className="group block text-center"><span className="block rounded-full bg-line p-[3px] transition group-hover:bg-brand-orange"><span className="relative block aspect-square overflow-hidden rounded-full border-[3px] border-white bg-slate-100"><Img src={c.image_url} sizes="140px" className="transition-transform duration-500 group-hover:scale-110" /></span></span><span className="mt-3 block text-sm font-semibold text-brand-navy group-hover:text-brand-orange-dark">{c.name}</span><span className="block text-xs text-slate-500">{c.products} {c.products === 1 ? "item" : "items"}</span></Link></li>)}
        </ul></section>}

      {d.flash.length > 0 && <Flash items={d.flash} />}

      {d.top.length > 0 && <section className={W}><Head title="Top selling right now" href="/shop?sort=rating" link="Top rated" />
        <ol className="grid gap-3 sm:gap-4 md:grid-cols-2">
          {d.top.slice(0, 6).map((p, i) => { const cut = off(p.price, p.old_price); return (
            <li key={p.id} className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-line bg-white p-3 transition hover:border-brand-navy/20 hover:shadow-lg hover:shadow-brand-navy/10 sm:gap-5 sm:p-4">
              <span aria-hidden className="pointer-events-none absolute bottom-2 right-4 select-none text-7xl font-bold leading-none text-brand-navy/[0.05]">{i + 1}</span>
              <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-28 sm:w-28"><Img src={p.image} sizes="112px" className="transition-transform duration-500 group-hover:scale-105" /></span>
              <div className="min-w-0 flex-1"><p className="flex items-center gap-1.5 text-xs font-medium text-brand-teal-dark"><TrendingUp className="h-3.5 w-3.5" />{p.category}</p><h3 className="mt-1 line-clamp-2 font-semibold leading-snug text-brand-navy sm:text-lg"><Link href={`/product/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link></h3><p className="mt-1 flex items-center gap-1 text-xs text-slate-600">{p.reviews > 0 && <><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{p.rating.toFixed(1)} · </>}{short(p.sold)} sold</p><p className="mt-1.5 flex items-baseline gap-2"><span className="text-lg font-bold text-brand-navy">{taka(p.price)}</span>{cut > 0 && <s className="text-sm text-slate-500">{taka(p.old_price)}</s>}</p></div>
            </li>); })}
        </ol></section>}

      {d.china.length > 0 && <section className="bg-[#eef6f3] py-12 sm:py-16"><div className={W}><Head title="China Direct" href="/china-direct" /><p className="-mt-3 mb-6 max-w-xl text-sm leading-relaxed text-slate-700">Ordered from suppliers in China and delivered to your address. The price you see is in taka.</p><Grid items={d.china.slice(0, 4)} /></div></section>}

      {d.new.length > 0 && <section className={W}><Head title="New arrivals" href="/shop?sort=newest" /><Grid items={d.new.slice(0, 8)} /></section>}

      {d.stores.length > 0 && <section className={W}><Head title="Shop by store" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{d.stores.slice(0, 6).map((s) => <li key={s.store_slug} className="group relative overflow-hidden rounded-2xl border border-line bg-white transition hover:shadow-lg hover:shadow-brand-navy/10"><div className="relative h-20 bg-gradient-to-r from-brand-navy to-brand-navy-light">{s.banner_url && <Img src={s.banner_url} sizes="400px" className="opacity-80" />}</div><div className="flex items-end gap-3 px-4 pb-4"><Thumb src={s.logo_url} name={s.store_name} className="-mt-6 h-16 w-16 border-4 border-white" /><div className="min-w-0 pt-3"><h3 className="flex items-center gap-1.5 font-semibold text-brand-navy"><Link href={`/store/${s.store_slug}`} className="truncate after:absolute after:inset-0 group-hover:text-brand-orange-dark">{s.store_name}</Link><BadgeCheck className="h-4 w-4 shrink-0 text-brand-teal" aria-label="Approved store" /></h3><p className="text-xs text-slate-600">{s.products} products{s.store_rating > 0 && ` · ${Number(s.store_rating).toFixed(1)} rating`}</p></div></div></li>)}</ul></section>}

      {d.brands.length > 0 && <section className={W}><Head title="Popular brands" /><ul className="flex flex-wrap gap-2.5">{d.brands.map((b) => <li key={b.slug}><Link href={`/shop?brand=${b.slug}`} className="flex h-12 items-center gap-2.5 rounded-full border border-line bg-white px-5 text-sm font-semibold text-brand-navy transition hover:border-brand-orange hover:text-brand-orange-dark">{b.logo_url && <Thumb src={b.logo_url} className="h-6 w-6" />}{b.name}</Link></li>)}</ul></section>}

      <section className={W}><div className="grid gap-4 md:grid-cols-2 md:gap-5">
        {[["Open your store", "List your products, reach buyers in every district and get paid to your bank or mobile wallet.", "Sell with us", "/sell", Store, "bg-brand-navy"], ["Resell without stock", "Choose from our stores, set your own price and share the link. We deliver, you keep the difference.", "Join as a reseller", "/reseller", TrendingUp, "bg-brand-teal-dark"]].map(([t, x, c, h, I, bg]) => <div key={h} className={`${bg} rounded-3xl p-7 text-white sm:p-9`}><I className="h-8 w-8 text-white/80" aria-hidden /><h2 className="mt-5 text-2xl font-bold tracking-tight">{t}</h2><p className="mt-2 max-w-sm text-[15px] leading-relaxed text-white/90">{x}</p><Link href={h} className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-brand-navy transition hover:bg-brand-cream">{c}<ArrowRight className="h-4 w-4" /></Link></div>)}
      </div></section>
    </div>
  );
}
