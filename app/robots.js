import { siteUrl } from "./lib/server";
export default function robots() { return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/vendor/", "/reseller/dashboard", "/account", "/checkout", "/api/"] }, sitemap: `${siteUrl}/sitemap.xml` }; }
