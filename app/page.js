import Link from "next/link";
import { ArrowRight, BadgeCheck, Star, Store, TrendingUp } from "lucide-react";
import Hero from "./component/landing/Hero";
import Flash from "./component/landing/Flash";
import { Grid, ROW, ROWS } from "./component/shop/ProductCard";
import { Img, Thumb } from "./component/ui";
import { get, siteUrl } from "./lib/server";
import { off, short, taka } from "./lib/format";

export const revalidate = 60;
export const metadata = { alternates: { canonical: "/" } };

const W = "wrap";
const Head = ({ title, href, link = "See all" }) => <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5"><h2 className="title text-2xl leading-8 text-brand-navy sm:text-[1.875rem] sm:leading-9">{title}</h2>{href && <Link href={href} className="group flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-orange-dark">{link}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>}</div>;

export default async function Home() {
  const [d, fresh] = await Promise.all([get("/home"), get("/products?sort=newest&limit=12")]);
  const latest = fresh?.items || d.new;
  const cats = d.categories.filter((c) => !c.parent_id && c.image_url);
  const picks = (d.flash.length >= 3 ? d.flash : [...d.flash, ...d.top]).filter((p) => p.stock > 0).slice(0, 3);
  const ld = { "@context": "https://schema.org", "@type": "WebSite", url: siteUrl, potentialAction: { "@type": "SearchAction", target: `${siteUrl}/shop?q={q}`, "query-input": "required name=q" } };
  return (
    <div className="space-y-8 pb-10 sm:pb-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Hero picks={picks} />

      {cats.length > 0 && <section className={W}><Head title="Shop by category" href="/shop" link="All products" />
        <ul className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-6 sm:px-0 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
          {cats.slice(0, 8).map((c) => <li key={c.id} className="reveal w-24 shrink-0 sm:w-auto"><Link href={`/category/${c.slug}`} className="group mx-auto block max-w-40 text-center 3xl:max-w-52"><span className="block rounded-full bg-line p-[3px] transition group-hover:bg-brand-orange"><span className="relative block aspect-square overflow-hidden rounded-full border-[3px] border-white bg-slate-100"><Img src={c.image_url} sizes="(min-width: 2000px) 280px, 160px" className="transition-transform duration-500 group-hover:scale-110" /></span></span><span className="mt-2 block text-sm font-semibold text-brand-navy group-hover:text-brand-orange-dark">{c.name}</span><span className="block text-xs text-slate-500">{c.products} {c.products === 1 ? "item" : "items"}</span></Link></li>)}
        </ul></section>}

      {d.flash.length > 0 && <Flash items={d.flash} />}

      {d.top.length > 0 && <section className={W}><Head title="Top selling right now" href="/shop?sort=rating" link="Top rated" />
        <ol className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 3xl:grid-cols-4 max-3xl:[&>:nth-child(n+7)]:hidden">
          {d.top.slice(0, 8).map((p, i) => { const cut = off(p.price, p.old_price); return (
            <li key={p.id} className="reveal group relative flex h-[6.75rem] items-center overflow-hidden rounded-2xl border border-line bg-white transition hover:border-brand-navy/20 hover:shadow-lg hover:shadow-brand-navy/10">
              <span aria-hidden className="pointer-events-none title absolute bottom-1.5 right-3 select-none text-6xl leading-none text-brand-navy/[0.05]">{i + 1}</span>
              <span className="relative w-[7.25rem] shrink-0 self-stretch overflow-hidden bg-slate-100"><Img src={p.image} sizes="(min-width: 2000px) 240px, 160px" className="transition-transform duration-500 group-hover:scale-105" /></span>
              <div className="min-w-0 flex-1 px-4"><p className="flex items-center gap-1.5 text-xs font-medium text-brand-teal-dark"><TrendingUp className="h-3.5 w-3.5" />{p.category}</p><h3 className="mt-0.5 truncate text-[0.9375rem] font-semibold leading-6 text-brand-navy"><Link href={`/product/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link></h3><p className="flex items-center gap-1 text-xs text-slate-600">{p.reviews > 0 && <><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{p.rating.toFixed(1)} · </>}{short(p.sold)} sold</p><p className="mt-1 flex items-baseline gap-2"><span className="text-base font-bold text-brand-navy">{taka(p.price)}</span>{cut > 0 && <s className="text-sm text-slate-500">{taka(p.old_price)}</s>}</p></div>
            </li>); })}
        </ol></section>}

      {d.china.length > 0 && <section className="bg-[#eef6f3] py-7 sm:py-8"><div className={W}><Head title="China Direct" href="/china-direct" /><p className="-mt-2 mb-4 text-sm leading-relaxed text-slate-700">Ordered from suppliers in China and delivered to your address. The price you see is in taka.</p><Grid items={d.china.slice(0, 6)} trim={ROW} /></div></section>}

      {latest.length > 0 && <section className={W}><Head title="New arrivals" href="/shop?sort=newest" /><Grid items={latest} trim={ROWS} /></section>}

      {d.stores.length > 0 && <section className={W}><Head title="Shop by store" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 3xl:grid-cols-6">{d.stores.slice(0, 6).map((s) => <li key={s.store_slug} className="reveal group relative overflow-hidden rounded-2xl border border-line bg-white transition hover:shadow-lg hover:shadow-brand-navy/10"><div className="relative h-24 overflow-hidden bg-gradient-to-r from-brand-navy to-brand-navy-light">{s.banner_url && <Img src={s.banner_url} sizes="(min-width: 1024px) 33vw, 50vw" className="transition-transform duration-700 group-hover:scale-105" />}</div><div className="flex items-end gap-3 px-4 pb-4"><Thumb src={s.logo_url} name={s.store_name} className="relative -mt-6 h-16 w-16 border-4 border-white" /><div className="min-w-0 pt-3"><h3 className="flex items-center gap-1.5 font-semibold text-brand-navy"><Link href={`/store/${s.store_slug}`} className="truncate after:absolute after:inset-0 group-hover:text-brand-orange-dark">{s.store_name}</Link><BadgeCheck className="h-4 w-4 shrink-0 text-brand-teal" aria-label="Approved store" /></h3><p className="text-xs text-slate-600">{s.products} products{s.store_rating > 0 && ` · ${Number(s.store_rating).toFixed(1)} rating`}</p></div></div></li>)}</ul></section>}

      {d.brands.length > 0 && <section className={W}><Head title="Popular brands" /><ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{d.brands.map((b) => <li key={b.slug} className="reveal"><Link href={`/shop?brand=${b.slug}`} className="press flex h-16 items-center gap-3 rounded-2xl border border-line bg-white px-3 text-sm font-semibold text-brand-navy hover:border-brand-orange hover:text-brand-orange-dark hover:shadow-md hover:shadow-brand-navy/5"><Thumb src={b.logo_url} name={b.name} className="h-10 w-10 text-base ring-1 ring-line" /><span className="truncate">{b.name}</span></Link></li>)}</ul></section>}

      <section className={W}><div className="grid gap-4 md:grid-cols-2 md:gap-5">
        {[["Open your store", "List your products, reach customers in every district and get paid to your bank or mobile wallet.", "Sell with us", "/sell", Store, "bg-brand-navy"], ["Resell without stock", "Choose from our stores, set your own price and share the link. We deliver, you keep the difference.", "Join as a reseller", "/reseller", TrendingUp, "bg-brand-teal-dark"]].map(([t, x, c, h, I, bg]) => <div key={h} className={`${bg} rounded-3xl p-6 text-white sm:p-7`}><I className="h-8 w-8 text-white/80" aria-hidden /><h2 className="title mt-4 text-2xl">{t}</h2><p className="mt-2 max-w-sm text-[0.9375rem] leading-relaxed text-white/90">{x}</p><Link href={h} className="press group mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-brand-navy hover:bg-brand-cream">{c}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link></div>)}
      </div></section>
    </div>
  );
}
