import { Geist, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import AppShell from "./component/AppShell";
import Providers from "./component/providers";
import { get, siteUrl } from "./lib/server";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
// Geist has no Bengali letters or ৳ sign.
const bangla = Hind_Siliguri({ variable: "--font-bangla", subsets: ["bengali"], weight: ["400", "500", "600", "700"] });

const FALLBACK = { site_name: "Bilash", return_window_days: "7", shipping_inside_dhaka: "60", shipping_outside_dhaka: "120" };

async function settings() {
  try { const d = await get("/site"); return { ...FALLBACK, ...d?.site.settings, google: d?.google, online: d?.payment_methods.some((m) => m.code === "SSLCOMMERZ") }; } catch { return FALLBACK; }
}

export async function generateMetadata() {
  const { site_name } = await settings();
  const description = "Shop local stores and China Direct products with cash on delivery across Bangladesh.";
  return { metadataBase: new URL(siteUrl), title: { default: `${site_name}: online shopping in Bangladesh`, template: `%s | ${site_name}` }, description, openGraph: { type: "website", siteName: site_name, description, locale: "en_BD" }, twitter: { card: "summary_large_image" } };
}

export const viewport = { themeColor: "#12203D" };

export default async function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${geist.variable} ${bangla.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col"><Providers site={await settings()}><AppShell>{children}</AppShell></Providers></body>
    </html>
  );
}
