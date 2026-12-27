import { notFound } from "next/navigation";
import Listing from "../../component/shop/Listing";
import { get } from "../../lib/server";

const find = async (params) => { const { slug } = await params; return (await get("/categories"))?.find((c) => c.slug === slug); };
export async function generateMetadata({ params }) { const c = await find(params); return c ? { title: c.name, description: `Shop ${c.name.toLowerCase()} from stores across Bangladesh.`, alternates: { canonical: `/category/${c.slug}` } } : {}; }
export default async function Category({ params, searchParams }) {
  const c = await find(params);
  if (!c) notFound();
  return <Listing title={c.name} text={c.name_bn} path={`/category/${c.slug}`} searchParams={searchParams} lock={{ category: c.slug }} />;
}
