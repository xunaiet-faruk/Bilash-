"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Package, Search, ShoppingBag, User, X } from "lucide-react";
import { STAFF, homeFor, useAuth, useCart, useSite } from "../providers";
import { Thumb, cx } from "../ui";
import { initials, taka } from "@/app/lib/format";
import { api } from "@/app/lib/api";

function SearchBox({ onDone, autoFocus }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState([]);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);
  const box = useRef(null);
  useEffect(() => {
    const t = q.trim();
    const c = new AbortController();
    const timer = setTimeout(() => { if (t.length < 2) return setHits([]); api(`/search/suggestions?q=${encodeURIComponent(t)}`, { signal: c.signal }).then((h) => { setHits(h || []); setAt(-1); }, () => {}); }, t.length < 2 ? 0 : 200);
    return () => { clearTimeout(timer); c.abort(); };
  }, [q]);
  useEffect(() => { const f = (e) => { if (!box.current?.contains(e.target)) setOpen(false); }; document.addEventListener("pointerdown", f); return () => document.removeEventListener("pointerdown", f); }, []);
  const go = (href) => { setOpen(false); onDone?.(); router.push(href); };
  return (
    <form ref={box} role="search" className="relative w-full" onSubmit={(e) => { e.preventDefault(); if (open && hits[at]) go(`/product/${hits[at].slug}`); else if (q.trim()) go(`/shop?q=${encodeURIComponent(q.trim())}`); }}>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-[1.125rem] w-[1.125rem] -translate-y-1/2 text-slate-500" aria-hidden />
      <input type="search" role="combobox" aria-expanded={open && hits.length > 0} aria-controls="search-hits" aria-activedescendant={at >= 0 ? `hit-${at}` : undefined} aria-label="Search products" autoFocus={autoFocus} autoComplete="off" value={q} placeholder="Search products, brands or stores"
        onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setAt((a) => Math.min(a + 1, hits.length - 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setAt((a) => Math.max(a - 1, -1)); } if (e.key === "Escape") setOpen(false); }}
        className="h-11 w-full rounded-full border border-slate-200 bg-slate-50 pl-11 pr-24 text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-brand-orange focus:bg-white focus:ring-2 focus:ring-brand-orange/20 [&::-webkit-search-cancel-button]:hidden" />
      <button className="absolute right-1 top-1 h-9 rounded-full bg-brand-navy px-4 text-[0.8125rem] font-semibold text-white hover:bg-brand-navy-light">Search</button>
      {open && hits.length > 0 && (
        <ul id="search-hits" role="listbox" aria-label="Suggestions" className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
          {hits.map((h, i) => <li key={h.slug} id={`hit-${i}`} role="option" aria-selected={i === at} onMouseEnter={() => setAt(i)} onClick={() => go(`/product/${h.slug}`)} className={cx("flex cursor-pointer items-center gap-3 rounded-xl p-2 text-sm", i === at && "bg-slate-100")}><Thumb src={h.image} className="h-10 w-10" /><span className="min-w-0 flex-1 truncate">{h.title}</span><span className="font-semibold text-brand-navy">{taka(h.price)}</span></li>)}
        </ul>
      )}
    </form>
  );
}

function Account() {
  const { user, ready, signOut } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => { const f = (e) => { if (e.key === "Escape" || (e.type === "pointerdown" && !box.current?.contains(e.target))) setOpen(false); }; document.addEventListener("pointerdown", f); document.addEventListener("keydown", f); return () => { document.removeEventListener("pointerdown", f); document.removeEventListener("keydown", f); }; }, []);
  if (!ready) return <span className="h-10 w-10 animate-pulse rounded-full bg-slate-100" />;
  if (!user) return <Link href={path === "/" ? "/login" : `/login?next=${encodeURIComponent(path)}`} className="ml-1 inline-flex h-10 items-center rounded-full bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-700 sm:px-5">Sign in</Link>;
  const dash = homeFor(user);
  const links = [dash !== "/account" && ["Dashboard", dash, LayoutDashboard], ["My account", "/account", User], ["My orders", "/account/orders", Package], ["Saved items", "/account/wishlist", Heart], ["Notifications", "/account/notifications", Bell]].filter(Boolean);
  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={`Account menu for ${user.full_name}`} className="flex h-11 items-center gap-1.5 rounded-full pl-1 pr-2 transition hover:bg-slate-100">
        <span className="relative grid h-9 w-9 place-items-center rounded-full bg-brand-navy text-xs font-bold text-white">{initials(user.full_name)}{user.unread > 0 && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-brand-orange ring-2 ring-white"><span className="sr-only">{user.unread} unread notifications</span></span>}</span>
        <ChevronDown className="h-4 w-4 text-slate-500" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 animate-fade rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl" onClick={() => setOpen(false)}>
          <div className="border-b border-slate-100 px-3 py-2.5"><p className="truncate text-sm font-semibold">{user.full_name}</p><p className="truncate text-xs text-slate-500">{user.email || user.phone}</p></div>
          {links.map(([l, h, I]) => <Link key={h} href={h} className="mt-0.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-100"><I className="h-4 w-4 text-slate-500" />{l}{l === "Notifications" && user.unread > 0 && <span className="ml-auto rounded-full bg-brand-orange-dark px-2 text-xs font-semibold text-white">{user.unread}</span>}</Link>)}
          <button type="button" onClick={async () => { await signOut().catch(() => {}); router.push("/"); }} className="mt-0.5 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-700 hover:bg-red-50"><LogOut className="h-4 w-4" />Sign out</button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const path = usePathname();
  const { user } = useAuth();
  const { count, setOpen } = useCart();
  const site = useSite();
  const [menu, setMenu] = useState(false);
  const [seen, setSeen] = useState(path);
  if (seen !== path) { setSeen(path); setMenu(false); }
  const role = user?.role;
  const links = [["Shop", "/shop"], ["Deals", "/deals"], ["China Direct", "/china-direct"], ...(role === "RESELLER" || STAFF.includes(role) ? [] : [["Become a reseller", "/reseller"]]), ...(["SELLER", "VENDOR"].includes(role) || STAFF.includes(role) ? [] : [["Sell with us", "/sell"]])];
  const on = (h) => path === h || path.startsWith(h + "/");
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-brand-navy focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <div className="wrap flex h-16 items-center gap-3 lg:h-20 lg:gap-6">
        <Link href="/" className="shrink-0" aria-label={`${site.site_name} home`}><Image src="/images/logo-trim.png" alt="" width={317} height={185} priority className="h-10 w-auto lg:h-12" /></Link>
        <div className="hidden max-w-md flex-1 wide:max-w-xl md:block"><SearchBox /></div>
        <nav aria-label="Main" className="ml-auto hidden items-center xl:flex">{links.map(([l, h]) => <Link key={h} href={h} aria-current={on(h) ? "page" : undefined} className={cx("relative px-3 py-2 text-sm font-medium transition after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand-orange after:transition-transform", on(h) ? "text-brand-orange-dark" : "text-slate-700 after:scale-x-0 hover:text-brand-orange-dark")}>{l}</Link>)}</nav>
        <div className="ml-auto flex items-center gap-1 xl:ml-0">
          <button type="button" onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`} className="relative grid h-11 w-11 place-items-center rounded-full text-slate-800 transition hover:bg-slate-100"><ShoppingBag className="h-[1.375rem] w-[1.375rem]" />{count > 0 && <span key={count} className="animate-bump absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-orange-dark px-1 text-[0.6875rem] font-bold text-white">{count > 99 ? "99+" : count}</span>}</button>
          <Account />
          <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Menu" className="grid h-11 w-11 place-items-center rounded-full hover:bg-slate-100 xl:hidden">{menu ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}</button>
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden"><SearchBox /></div>
      {menu && <nav aria-label="Mobile" className="absolute inset-x-0 top-full grid animate-fade gap-1 border-t border-slate-200 bg-white p-4 shadow-xl xl:hidden">{links.concat([["Track an order", "/track"]]).map(([l, h]) => <Link key={h} href={h} className={cx("rounded-xl px-4 py-3 text-[0.9375rem] font-medium", on(h) ? "bg-orange-50 text-brand-orange-dark" : "text-slate-800 hover:bg-slate-50")}>{l}</Link>)}</nav>}
    </header>
  );
}
