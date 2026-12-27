import Link from "next/link";
import { notFound } from "next/navigation";
import ProductView from "../../component/shop/ProductView";
import Reviews from "../../component/shop/Reviews";
import { Grid } from "../../component/shop/ProductCard";
import { get, siteUrl } from "../../lib/server";

const load = async (params) => get(`/products/${encodeURIComponent((await params).slug)}`, 30);

export async function generateMetadata({ params }) {
  const p = (await load(params))?.product;
  if (!p) return {};
  const description = (p.meta_description || p.short_description || p.description || "").slice(0, 160);
  return { title: p.meta_title || p.title, description, alternates: { canonical: `/product/${p.slug}` }, openGraph: { title: p.title, description, images: p.images?.slice(0, 1) } };
}

export default async function Product({ params, searchParams }) {
  const d = await load(params);
  if (!d) notFound();
  const p = d.product;
  const { ref } = await searchParams;
  // A shared reseller link carries that reseller's own price.
  let from = null;
  if (typeof ref === "string" && /^[a-z0-9-]{1,100}$/.test(ref)) {
    const s = await get(`/reseller-stores/${ref}`, 30);
    const hit = s?.products.find((x) => x.id === p.id);
    if (hit) from = { slug: ref, name: s.store.store_name, price: hit.reseller_price };
  }
  const reviews = await get(`/products/${p.slug}/reviews`, 30);
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.title, image: p.images, description: p.short_description || p.description, brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined, offers: { "@type": "Offer", url: `${siteUrl}/product/${p.slug}`, priceCurrency: "BDT", price: p.price, availability: `https://schema.org/${p.stock > 0 ? "InStock" : "OutOfStock"}` }, aggregateRating: p.reviews > 0 ? { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviews } : undefined };
  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 overflow-hidden whitespace-nowrap text-sm text-slate-600"><Link href="/shop" className="hover:text-brand-orange-dark">Shop</Link><span aria-hidden>/</span>{p.category_slug && <><Link href={`/category/${p.category_slug}`} className="hover:text-brand-orange-dark">{p.category}</Link><span aria-hidden>/</span></>}<span aria-current="page" className="truncate text-slate-900">{p.title}</span></nav>
      <ProductView key={p.id} p={p} from={from} />
      <Reviews slug={p.slug} rating={p.rating} count={p.reviews} initial={reviews} />
      {d.related.length > 0 && <section className="mt-14"><h2 className="mb-6 text-xl font-bold text-brand-navy sm:text-2xl">You may also like</h2><Grid items={d.related.slice(0, 4)} /></section>}
    </div>
  );
}
