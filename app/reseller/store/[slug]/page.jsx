import { notFound } from "next/navigation";
import { Empty, Img, Thumb } from "../../../component/ui";
import { CouponGrid } from "../../../component/shop/CouponCard";
import { Grid } from "../../../component/shop/ProductCard";
import LinkVisit from "../../../component/shop/LinkVisit";
import { get, og } from "../../../lib/server";
const load = async (params) => get(`/reseller-stores/${encodeURIComponent((await params).slug)}`, 30);
export async function generateMetadata({ params }) { const d = await load(params); if (!d) return {}; const s = d.store, title = s.store_name, description = s.description?.slice(0, 160), url = `/reseller/store/${s.store_slug}`; return { title, description, alternates: { canonical: url }, openGraph: await og({ title, description, url, images: [s.banner_url || s.logo_url || d.products[0]?.image].filter(Boolean) }) }; }
export default async function ResellerStore({ params, searchParams }) {
  const d = await load(params);
  if (!d) notFound();
  const s = d.store;
  const coupons = (await get(`/coupons?reseller=${encodeURIComponent(s.store_slug)}`, 30)) || [];
  return (
    <div className="wrap py-8">
      <LinkVisit refSlug={s.store_slug} via={String((await searchParams).via || "")} />
      <header className="overflow-hidden rounded-3xl border border-line"><div className="relative h-32 bg-brand-teal-dark sm:h-48">{s.banner_url && <Img src={s.banner_url} sizes="100vw" priority />}</div><div className="flex items-start gap-4 px-5 pb-6 sm:px-8"><Thumb src={s.logo_url} name={s.store_name} className="relative -mt-8 h-24 w-24 border-4 border-white" /><div className="min-w-0 pt-4"><h1 className="text-2xl font-bold text-brand-navy">{s.store_name}</h1>{s.description && <p className="mt-1 max-w-2xl text-sm text-slate-600">{s.description}</p>}</div></div></header>
      {coupons.length > 0 && <section aria-label="Store coupons" className="mt-8"><CouponGrid items={coupons} /></section>}
      <div className="mt-8">{d.products.length ? <Grid items={d.products} reseller={s.store_slug} /> : <Empty title="No products yet" text="This store is still being set up." />}</div>
    </div>
  );
}
