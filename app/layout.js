import { Anek_Bangla, Fraunces, Instrument_Sans } from "next/font/google";
import "./globals.css";
import AppShell from "./component/AppShell";
import Providers from "./component/providers";
import { get, siteUrl } from "./lib/server";

const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });
const title = Fraunces({ variable: "--font-title", subsets: ["latin"] });
// The other two have no Bengali letters or ৳ sign.
const bangla = Anek_Bangla({ variable: "--font-bangla", subsets: ["bengali"] });

const FALLBACK = { site_name: "Bilash", cod: true, return_window_days: "7", shipping_inside_dhaka: "60", shipping_outside_dhaka: "120", reseller_min_margin: "10", default_commission_rate: "10", escrow_release_days: "7", min_seller_payout: "500" };

async function settings() {
  try { const d = await get("/site"); return { ...FALLBACK, ...d?.site.settings, google: d?.google, online: d?.payment_methods.some((m) => m.code === "SSLCOMMERZ"), cod: d?.payment_methods.some((m) => m.code === "COD") ?? true, pay: d?.payment_methods.map((m) => m.name) }; } catch { return FALLBACK; }
}

export async function generateMetadata() {
  const { site_name, cod } = await settings();
  const description = `Shop local stores and China Direct products${cod ? " with cash on delivery" : ""}, delivered across Bangladesh.`;
  return { metadataBase: new URL(siteUrl), title: { default: `${site_name}: online shopping in Bangladesh`, template: `%s | ${site_name}` }, description, openGraph: { type: "website", siteName: site_name, description, locale: "en_BD" }, twitter: { card: "summary_large_image" } };
}

export const viewport = { themeColor: "#12203D" };

export default async function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${body.variable} ${title.variable} ${bangla.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col"><Providers site={await settings()}><AppShell>{children}</AppShell></Providers></body>
    </html>
  );
}
