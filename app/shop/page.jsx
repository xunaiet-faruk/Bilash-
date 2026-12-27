import Listing from "../component/shop/Listing";

export async function generateMetadata({ searchParams }) {
  const { q } = await searchParams;
  return q ? { title: `Search: ${String(q).slice(0, 60)}`, robots: { index: false } } : { title: "All products", alternates: { canonical: "/shop" } };
}
export default async function Shop({ searchParams }) {
  const { q } = await searchParams;
  return <Listing title={typeof q === "string" && q ? `Results for “${q.slice(0, 80)}”` : "All products"} path="/shop" searchParams={searchParams} />;
}
