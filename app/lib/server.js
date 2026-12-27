import "server-only";

const base = (process.env.BACKEND_URL || "http://127.0.0.1:8080").replace(/\/$/, "");

// get reads public shop data on the server. It returns null for "not found".
export async function get(path, revalidate = 60) {
  const res = await fetch(`${base}/api/v1${path}`, { headers: process.env.PROXY_SECRET ? { "X-Proxy-Secret": process.env.PROXY_SECRET } : {}, next: { revalidate }, signal: AbortSignal.timeout(8000) });
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`API ${res.status} for ${path.split("?")[0]}`);
  return (await res.json()).data;
}

// og fills in what a page's own preview details would otherwise drop from the site-wide ones.
export async function og(details) {
  const d = await get("/site").catch(() => null);
  return { type: "website", locale: "en_BD", siteName: d?.site.settings.site_name || "Bilash", ...details };
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
