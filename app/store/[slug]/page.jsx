import { notFound } from "next/navigation";
import { BadgeCheck, Star } from "lucide-react";
import Listing from "../../component/shop/Listing";
import { CouponGrid } from "../../component/shop/CouponCard";
import { Img, Thumb } from "../../component/ui";
import { date, short } from "../../lib/format";
import LinkVisit from "../../component/shop/LinkVisit";
import { get, og } from "../../lib/server";

const load = async (params) => get(`/stores/${encodeURIComponent((await params).slug)}`);
export async function generateMetadata({ params }) { const s = await load(params); if (!s) return {}; const title = s.store_name, description = s.description?.slice(0, 160), url = `/store/${s.store_slug}`; return { title, description, alternates: { canonical: url }, openGraph: await og({ title, description, url, images: [s.banner_url || s.logo_url].filter(Boolean) }) }; }
export default async function Store({ params, searchParams }) {
  const s = await load(params);
  if (!s) notFound();
  const coupons = (await get(`/coupons?store=${encodeURIComponent(s.store_slug)}`, 30)) || [];
  const { via } = await searchParams;
  const header = (
    <><LinkVisit store={s.store_slug} via={typeof via === "string" ? via : ""} /><div className="mb-8 overflow-hidden rounded-3xl border border-line bg-white">
      <div className="relative h-32 bg-brand-navy sm:h-52">{s.banner_url && <Img src={s.banner_url} sizes="100vw" priority />}</div>
      <div className="flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-start sm:px-8">
        <Thumb src={s.logo_url} name={s.store_name} className="relative -mt-10 h-24 w-24 border-4 border-white text-2xl sm:h-28 sm:w-28" />
        <div className="min-w-0 flex-1 sm:pt-4"><h1 className="flex items-center gap-2 text-2xl font-bold text-brand-navy">{s.store_name}<BadgeCheck className="h-5 w-5 text-brand-teal" aria-label="Approved store" /></h1>{s.description && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">{s.description}</p>}
          <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">{[["Rating", s.store_rating > 0 ? <span key="r" className="flex items-center gap-1"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{Number(s.store_rating).toFixed(1)}</span> : "New store"], ["Products", s.products], ["Items sold", short(s.sold)], ["Selling since", date(s.created_at)]].map(([a, b]) => <div key={a}><dt className="text-xs text-slate-500">{a}</dt><dd className="font-semibold text-slate-900">{b}</dd></div>)}</dl></div>
      </div>
    </div>
    {coupons.length > 0 && <section aria-label="Store coupons" className="mb-8"><CouponGrid items={coupons} /></section>}</>
  );
  return <Listing header={header} path={`/store/${s.store_slug}`} searchParams={searchParams} lock={{ store: s.store_slug }} />;
}
