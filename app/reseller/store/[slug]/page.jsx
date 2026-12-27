import { notFound } from "next/navigation";
import { Empty, Img, Thumb } from "../../../component/ui";
import { Grid } from "../../../component/shop/ProductCard";
import { get } from "../../../lib/server";
const load = async (params) => get(`/reseller-stores/${encodeURIComponent((await params).slug)}`, 30);
export async function generateMetadata({ params }) { const d = await load(params); return d ? { title: d.store.store_name, description: d.store.description?.slice(0, 160) } : {}; }
export default async function ResellerStore({ params }) {
  const d = await load(params);
  if (!d) notFound();
  const s = d.store;
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="overflow-hidden rounded-3xl border border-line"><div className="relative h-32 bg-brand-teal-dark sm:h-48">{s.banner_url && <Img src={s.banner_url} sizes="1216px" priority />}</div><div className="flex items-start gap-4 px-5 pb-6 sm:px-8"><Thumb src={s.logo_url} name={s.store_name} className="-mt-8 h-24 w-24 border-4 border-white" /><div className="min-w-0 pt-4"><h1 className="text-2xl font-bold text-brand-navy">{s.store_name}</h1>{s.description && <p className="mt-1 max-w-2xl text-sm text-slate-600">{s.description}</p>}</div></div></header>
      <div className="mt-8">{d.products.length ? <Grid items={d.products} reseller={s.store_slug} /> : <Empty title="No products yet" text="This store is still being set up." />}</div>
    </div>
  );
}
