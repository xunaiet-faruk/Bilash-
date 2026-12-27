"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Mail, Phone, RotateCcw, ShieldCheck, Truck, Wallet } from "lucide-react";
import pay from "@/public/images/payfooter.png";
import { useSite } from "../providers";
import { useAction } from "../ui";
import { post } from "@/app/lib/api";

const COLUMNS = [
  ["Shop", [["All products", "/shop"], ["Today's deals", "/deals"], ["China Direct", "/china-direct"], ["Coupons", "/coupons"], ["New arrivals", "/shop?sort=newest"]]],
  ["Earn with us", [["Sell with us", "/sell"], ["Vendor rules and guide", "/partners/vendor/requirements"], ["Vendor dashboard", "/vendor/dashboard"], ["Become a reseller", "/reseller"], ["Reseller rules and guide", "/partners/reseller/requirements"], ["Reseller dashboard", "/reseller/dashboard"]]],
  ["Help", [["Track an order", "/track"], ["Returns and refunds", "/returns"], ["Payments and delivery", "/delivery"], ["Contact us", "/contact"]]],
];

export default function Footer() {
  const site = useSite();
  const [busy, run] = useAction();
  const [email, setEmail] = useState("");
  const perks = [[Truck, "Delivery across Bangladesh", "All 64 districts"], [ShieldCheck, "Protected payments", "Sellers are paid after delivery"], [RotateCcw, `${site.return_window_days}-day returns`, "If something isn't right"], [Wallet, "Pay your way", site.pay?.slice(0, 2).join(", ") || "Choose at checkout"]];
  return (
    <footer className="no-print mt-auto">
      <div className="border-y border-line bg-brand-cream"><ul className="wrap grid grid-cols-2 gap-5 py-8 lg:grid-cols-4">{perks.map(([I, a, b]) => <li key={a} className="flex items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-brand-orange-dark shadow-sm"><I className="h-5 w-5" aria-hidden /></span><span className="min-w-0"><span className="block text-sm font-semibold text-brand-navy">{a}</span><span className="block text-xs text-slate-600">{b}</span></span></li>)}</ul></div>
      <div className="bg-brand-navy text-slate-300">
        <div className="wrap py-12">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-3 lg:pr-12">
              <p className="text-2xl font-bold tracking-tight text-white">{site.site_name}</p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed">Products from local stores and direct from China, in one marketplace built for Bangladesh.</p>
              <form className="mt-6 flex max-w-sm gap-2" onSubmit={async (e) => { e.preventDefault(); if (await run(() => post("/newsletter", { email }), "You're on the list")) setEmail(""); }}>
                <input type="email" required aria-label="Email for offers" placeholder="Email for offers" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-4 text-white outline-none placeholder:text-slate-300 focus:border-brand-orange" />
                <button disabled={busy} className="h-11 rounded-full bg-brand-orange-dark px-5 text-sm font-semibold text-white hover:bg-[#b9380b] disabled:opacity-50">Join</button>
              </form>
              <div className="mt-6 space-y-2 text-sm">
                {site.support_phone && <a href={`tel:${site.support_phone}`} className="flex w-fit items-center gap-2 hover:text-white"><Phone className="h-4 w-4" />{site.support_phone}</a>}
                {site.support_email && <a href={`mailto:${site.support_email}`} className="flex w-fit items-center gap-2 hover:text-white"><Mail className="h-4 w-4" />{site.support_email}</a>}
              </div>
            </div>
            {COLUMNS.map(([t, l]) => <nav key={t} aria-label={t}><h2 className="text-sm font-semibold text-white">{t}</h2><ul className="mt-4 space-y-1">{l.map(([a, h]) => <li key={h}><Link href={h} className="inline-block py-1 text-sm transition hover:text-white hover:underline">{a}</Link></li>)}</ul></nav>)}
          </div>
          {site.online && <Image src={pay} alt="Payment methods we accept" sizes="100vw" className="mt-10 h-auto w-full rounded-2xl bg-white p-3 sm:p-5" />}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs"><p>© {new Date().getFullYear()} {site.site_name}. All rights reserved.</p><p className="flex gap-4"><Link href="/terms" className="hover:text-white">Terms</Link><Link href="/privacy" className="hover:text-white">Privacy</Link></p></div>
        </div>
      </div>
    </footer>
  );
}
