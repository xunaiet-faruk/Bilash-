"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BadgeCheck, BadgePercent, Banknote, Bell, BookOpen, Boxes, ChartColumn, ClipboardList, CreditCard, FileClock, Heart, House, LayoutGrid, LifeBuoy, LogOut, Mail, MapPin, Megaphone, Menu, MessageSquareWarning, Package, PhoneOff, Receipt, Settings, ShieldCheck, ShoppingBag, ShoppingCart, Star, Store, Tag, TicketPercent, Truck, User, Users, Wallet, X, Zap } from "lucide-react";
import Guard from "../Guard";
import PartnerNotice from "./PartnerNotice";
import { STAFF, homeFor, useAuth, useSite } from "../providers";
import { Thumb, cx } from "../ui";
import { human, initials } from "@/app/lib/format";

const OPS = ["SUPER_ADMIN", "ADMIN", "ADMIN_OPS"], FIN = ["SUPER_ADMIN", "ADMIN", "ADMIN_FINANCE", "FINANCE_MANAGER"], CARE = [...OPS, "SUPPORT_AGENT"];
const NAV = {
  admin: { base: "/admin/dashboard", roles: STAFF, name: "Admin", groups: [
    ["Overview", [["Dashboard", "", House], ["Orders", "/orders", Receipt], ["Reports", "/reports", ChartColumn]]],
    ["Catalog", [["Products", "/products", Package, OPS], ["Inventory", "/inventory", Boxes, OPS], ["Categories and brands", "/categories", Tag, OPS]]],
    ["Promotions", [["Coupons", "/coupons", BadgePercent, OPS], ["Flash sales", "/flash-sales", Zap, OPS], ["Announcements", "/announcements", Megaphone, OPS], ["Emails", "/emails", Mail, OPS]]],
    ["People", [["Vendors", "/sellers", Store], ["Resellers", "/resellers", ShoppingBag], ["Users", "/customers", Users], ["Identity checks", "/kyc", ShieldCheck, OPS]]],
    ["Money", [["Payments to check", "/payments", BadgeCheck], ["Finance", "/finance", CreditCard, FIN], ["Withdrawals", "/payouts", Wallet, FIN], ["Held earnings", "/escrow", FileClock, FIN]]],
    ["Customer care", [["Unfinished checkouts", "/checkouts", ShoppingCart, CARE], ["Returns", "/disputes", MessageSquareWarning, CARE], ["Support", "/support", LifeBuoy, CARE], ["Reviews", "/reviews", Star, CARE]]],
    ["System", [["Blocked phones", "/security", PhoneOff, CARE], ["Activity log", "/audit", ClipboardList, OPS], ["Payment methods", "/payment-methods", Banknote], ["Settings", "/settings", Settings, OPS]]],
  ] },
  vendor: { base: "/vendor/dashboard", roles: ["SELLER", "VENDOR"], name: "Vendor", store: "vendor", groups: [
    ["Overview", [["Dashboard", "", House], ["Orders", "/orders", Receipt], ["Reports", "/reports", ChartColumn]]],
    ["Catalog", [["Products", "/products", Package], ["Inventory", "/inventory", Boxes], ["Coupons", "/coupons", BadgePercent], ["Reviews", "/reviews", Star]]],
    ["Money", [["Earnings", "/wallet", Wallet], ["Returns", "/disputes", MessageSquareWarning]]],
    ["Store", [["Store profile", "/store", Store], ["Identity check", "/verify", ShieldCheck], ["Notifications", "/notifications", Bell], ["Support", "/support", LifeBuoy], ["Guide and rules", "/guide", BookOpen]]],
  ] },
  reseller: { base: "/reseller/dashboard", roles: ["RESELLER"], name: "Reseller", store: "reseller", groups: [
    ["Overview", [["Dashboard", "", House], ["Orders", "/orders", Receipt], ["Reports", "/reports", ChartColumn]]],
    ["Selling", [["Find products", "/marketplace", LayoutGrid], ["My catalog", "/catalog", Package], ["Coupons", "/coupons", BadgePercent]]],
    ["Money", [["Earnings", "/wallet", Wallet]]],
    ["Store", [["Store profile", "/store", Store], ["Identity check", "/verify", ShieldCheck], ["Notifications", "/notifications", Bell], ["Support", "/support", LifeBuoy], ["Guide and rules", "/guide", BookOpen]]],
  ] },
};

function Side({ nav, role, close }) {
  const path = usePathname();
  const router = useRouter();
  const site = useSite();
  const { user, signOut } = useAuth();
  const shop = nav.store && user[nav.store];
  const list = useRef(null);
  useEffect(() => { list.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" }); }, [path]);
  const here = path.replace(/\/$/, "");
  return (
    <div className="relative flex h-full w-[16.5rem] flex-col overflow-hidden bg-[#0b0f17]">
      <div className="pointer-events-none absolute -left-20 -top-32 h-64 w-64 rounded-full bg-orange-500/20 blur-[6.25rem]" />
      <div className="relative flex items-center gap-3 px-5 pb-5 pt-6">
        {shop?.logo_url ? <Thumb src={shop.logo_url} className="h-10 w-10" /> : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-base font-black text-white">{(shop?.store_name || site.site_name)[0]}</span>}
        <div className="min-w-0 flex-1"><p className="truncate text-[0.9375rem] font-bold text-white">{shop?.store_name || site.site_name}</p><p className="text-xs text-slate-400">{nav.name} dashboard</p></div>
        {close && <button type="button" onClick={close} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-full text-white hover:bg-white/10"><X className="h-5 w-5" /></button>}
      </div>
      <nav ref={list} aria-label="Dashboard" className="relative flex-1 overflow-y-auto px-3 pb-4 [scrollbar-color:rgba(255,255,255,0.15)_transparent] [scrollbar-width:thin]">
        {nav.groups.map(([g, items]) => { const show = items.filter(([, , , r]) => !r || r.includes(role)); return show.length > 0 && <div key={g} className="mb-4"><p className="mb-1 px-3 text-[0.6875rem] font-medium text-slate-500">{g}</p><ul className="space-y-0.5">{show.map(([l, h, I]) => { const full = nav.base + h; const on = h === "" ? here === nav.base : here === full || here.startsWith(full + "/"); return <li key={h}><Link href={full} aria-current={on ? "page" : undefined} className={cx("relative flex h-10 items-center gap-3 rounded-xl px-3 text-[0.84375rem] font-medium transition", on ? "bg-gradient-to-r from-orange-500/20 to-orange-500/[0.04] text-white" : "text-slate-400 hover:bg-white/[0.05] hover:text-white")}>{on && <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-orange-400" />}<I className={cx("h-[1.0625rem] w-[1.0625rem] shrink-0", on && "text-orange-400")} aria-hidden /><span className="truncate">{l}</span>{h === "/notifications" && user.unread > 0 && <span className="ml-auto rounded-full bg-brand-orange-dark px-2 text-[0.6875rem] font-bold leading-5 text-white">{user.unread}</span>}</Link></li>; })}</ul></div>; })}
      </nav>
      <div className="relative border-t border-white/10 p-3"><div className="flex items-center gap-3 rounded-xl bg-white/[0.05] p-2.5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-teal-dark text-xs font-bold text-white">{initials(user.full_name)}</span><div className="min-w-0 flex-1"><p className="truncate text-[0.8125rem] font-semibold text-white">{user.full_name}</p><p className="truncate text-xs text-slate-400">{nav.store ? nav.name : human(user.role)}</p></div><button type="button" aria-label="Sign out" title="Sign out" onClick={async () => { await signOut().catch(() => {}); router.push("/login"); }} className="grid h-9 w-9 place-items-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white"><LogOut className="h-4 w-4" /></button></div></div>
    </div>
  );
}

function Frame({ kind, children }) {
  const nav = NAV[kind];
  const { user } = useAuth();
  const path = usePathname();
  const ref = useRef(null);
  const main = useRef(null);
  useEffect(() => { ref.current?.close(); main.current?.scrollTo(0, 0); }, [path]);
  const slug = nav.store && user[nav.store]?.store_slug;
  return (
    <div className="flex h-dvh overflow-hidden bg-[#f5f6f8] text-slate-900 print:h-auto print:overflow-visible">
      <aside className="no-print hidden shrink-0 lg:block"><Side nav={nav} role={user.role} /></aside>
      <dialog ref={ref} aria-label="Menu" onMouseDown={(e) => e.target === ref.current && ref.current.close()} className="m-0 h-dvh max-h-none bg-transparent p-0 backdrop:bg-slate-950/60"><Side nav={nav} role={user.role} close={() => ref.current.close()} /></dialog>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print flex h-16 shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <button type="button" onClick={() => ref.current.showModal()} aria-label="Open menu" className="-ml-2 grid h-11 w-11 place-items-center rounded-full hover:bg-slate-100 lg:hidden"><Menu className="h-5 w-5" /></button>
          <div className="ml-auto flex items-center gap-1.5"><Link href={slug ? (kind === "reseller" ? `/reseller/store/${slug}` : `/store/${slug}`) : "/"} className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-300 px-4 text-[0.8125rem] font-semibold hover:bg-slate-50"><Store className="h-4 w-4" />{slug ? "View my store" : "View shop"}</Link>
            <Link href={kind === "admin" ? "/account/notifications" : `${nav.base}/notifications`} aria-label={`Notifications, ${user.unread} unread`} className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-slate-100"><Bell className="h-5 w-5" />{user.unread > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-brand-orange ring-2 ring-white" />}</Link></div>
        </header>
        <main id="main" ref={main} className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8 lg:py-8 print:overflow-visible"><div className="mx-auto max-w-[110rem]">{nav.store ? <PartnerNotice kind={nav.store}>{children}</PartnerNotice> : children}</div></main>
      </div>
    </div>
  );
}

export default function Shell({ kind, children }) { return <Guard roles={NAV[kind].roles}><Frame kind={kind}>{children}</Frame></Guard>; }

const ACCOUNT = [["Overview", "", House], ["Orders", "/orders", Package], ["Coupons", "/coupons", TicketPercent], ["Saved items", "/wishlist", Heart], ["Addresses", "/addresses", MapPin], ["Returns", "/returns", Truck], ["Wallet", "/wallet", Wallet], ["Notifications", "/notifications", Bell], ["Support", "/support", LifeBuoy], ["Identity check", "/verify", ShieldCheck], ["Profile and security", "/profile", User]];
export function AccountShell({ children }) {
  const path = usePathname();
  const { user, ready } = useAuth();
  const strip = useRef(null);
  useEffect(() => { strip.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" }); }, [path, ready]);
  return <Guard>{user && <div className="bg-[#f5f6f8]"><div className="wrap py-6 sm:py-10 lg:grid lg:grid-cols-[15.25rem_minmax(0,1fr)] lg:gap-8">
    <aside className="lg:sticky lg:top-28 lg:self-start"><div className="mb-4 flex items-center gap-3 lg:px-2">{user.profile_picture_url ? <Thumb src={user.profile_picture_url} className="h-11 w-11 rounded-full" /> : <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-navy text-sm font-bold text-white">{initials(user.full_name)}</span>}<div className="min-w-0"><p className="truncate font-semibold">{user.full_name}</p>{homeFor(user) !== "/account" ? <Link href={homeFor(user)} className="text-xs font-semibold text-brand-orange-dark hover:underline">Open dashboard</Link> : <p className="truncate text-xs text-slate-600">{user.email || user.phone}</p>}</div></div>
      <nav ref={strip} aria-label="Account" className="no-scrollbar -mx-4 mb-6 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:mb-0 lg:grid lg:rounded-2xl lg:border lg:border-slate-200/80 lg:bg-white lg:p-2">{ACCOUNT.map(([l, h, I]) => { const full = "/account" + h; const on = h ? path.startsWith(full) : path === full; return <Link key={h} href={full} aria-current={on ? "page" : undefined} className={cx("flex h-10 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full px-4 text-sm font-medium transition lg:h-11 lg:rounded-xl lg:px-3", on ? "bg-brand-navy text-white" : "bg-white text-slate-700 hover:bg-slate-100")}><I className="h-4 w-4 shrink-0" aria-hidden />{l}{h === "/notifications" && user.unread > 0 && <span className="ml-auto rounded-full bg-brand-orange-dark px-2 text-[0.6875rem] font-bold leading-5 text-white">{user.unread}</span>}</Link>; })}</nav></aside>
    <div className="min-w-0">{children}</div></div></div>}</Guard>;
}
