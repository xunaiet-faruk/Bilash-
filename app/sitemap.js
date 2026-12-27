import { DOCS, KINDS, docPath } from "./lib/partners";
import { get, siteUrl } from "./lib/server";
export const revalidate = 3600;
export default async function sitemap() {
  const out = ["", "/shop", "/deals", "/coupons", "/china-direct", "/sell", "/reseller", "/track", "/returns", "/delivery", "/contact", "/terms", "/privacy", ...Object.keys(KINDS).flatMap((k) => Object.keys(DOCS).map((d) => docPath(k, d)))].map((p) => ({ url: siteUrl + p }));
  try {
    for (const c of (await get("/categories", 3600)) || []) out.push({ url: `${siteUrl}/category/${c.slug}` });
    for (let page = 1; page <= 100; page++) {
      const d = await get(`/products?sort=newest&limit=60&page=${page}`, 3600);
      for (const p of d?.items || []) out.push({ url: `${siteUrl}/product/${p.slug}` });
      if (!d || page >= d.pages) break;
    }
  } catch { /* the fixed pages are still listed */ }
  return out;
}
