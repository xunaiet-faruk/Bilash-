"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Boxes, ClipboardCheck, Copy, CreditCard, LifeBuoy, MessageSquareWarning, Package, PackageCheck, Percent, Receipt, ShieldCheck, ShoppingBag, Store, TrendingUp, Truck, Users, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../providers";
import { Button, Card, Input, List, Load, Modal, PageHead, Select, Skeleton, Status, Table, useAction, useApi, useConfirm } from "../ui";
import { Bars, Stat, Todo, Trend } from "./charts";
import { Act, Item } from "./Catalog";
import { STATUS, date, dateTime, num, taka } from "@/app/lib/format";
import { del, put } from "@/app/lib/api";
import { Trash2 } from "lucide-react";

function Hello({ children }) {
  const { user } = useAuth();
  const h = Number(new Date().toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: "Asia/Dhaka" }).slice(0, 2));
  return <PageHead title={`Good ${h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"}, ${user.full_name.split(" ")[0]}`} text={new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Dhaka" })}>{children}</PageHead>;
}
const Wait = () => <div className="space-y-6" role="status" aria-label="Loading"><Skeleton className="h-28" /><div className="grid grid-cols-2 gap-4 xl:grid-cols-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32" />)}</div><Skeleton className="h-96" /></div>;
const S4 = "grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4";
const Recent = ({ rows, kind, total }) => <Card title="Latest orders" pad={false} action={<Link href={`/${kind}/dashboard/orders`} className="text-sm font-semibold text-brand-orange-dark hover:underline">See all</Link>}><Table rows={rows} empty={{ title: "No orders yet" }} columns={[["Order", (o) => <><Link href={`/${kind}/dashboard/orders/${o.id}`} className="font-semibold hover:text-brand-orange-dark">{o.number}</Link><span className="block text-xs text-slate-500">{dateTime(o.created_at)}</span></>], ["Customer", (o) => o.customer], ["Amount", (o) => taka(o[total]), { right: true }], ["Status", (o) => <Status value={o.status} />]]} /></Card>;

export function AdminHome() {
  const r = useApi("/admin/dashboard");
  const { user } = useAuth();
  const ops = ["SUPER_ADMIN", "ADMIN", "ADMIN_OPS"].includes(user.role), fin = ["SUPER_ADMIN", "ADMIN", "ADMIN_FINANCE", "FINANCE_MANAGER"].includes(user.role), care = ops || user.role === "SUPPORT_AGENT";
  const B = "/admin/dashboard";
  return <><Hello>{ops && <Button href={`${B}/products/new`}>Add product</Button>}</Hello>{!r.data && !r.error ? <Wait /> : <Load of={r}>{({ stats: s, ...d }) => <>
    <Todo items={[ops && [s.products_to_review, "products to review", `${B}/products`, Package], ops && [s.vendors_to_review, "vendor applications", `${B}/sellers`, Store], ops && [s.resellers_to_review, "reseller applications", `${B}/resellers`, ShoppingBag], ops && [s.kyc_to_review, "identity checks", `${B}/kyc`, ShieldCheck], fin && [s.payouts_to_send, "withdrawals to send", `${B}/payouts`, Wallet], care && [s.open_disputes, "open returns", `${B}/disputes`, MessageSquareWarning], care && [s.open_tickets, "support requests", `${B}/support`, LifeBuoy], ops && [s.low_stock, "items running low", `${B}/inventory`, Boxes]].filter(Boolean)} />
    <div className="space-y-6"><div className={S4}><Stat label="Sales, 30 days" value={taka(s.sales)} icon={TrendingUp} now={s.sales} before={s.sales_before} note="No earlier sales to compare" /><Stat label="Orders, 30 days" value={num(s.orders)} icon={Receipt} now={s.orders} before={s.orders_before} note="No earlier orders to compare" href={`${B}/orders`} /><Stat label="Commission, 30 days" value={taka(s.commission)} icon={Percent} now={s.commission} before={s.commission_before} note="From delivered orders" /><Stat label="New customers, 30 days" value={num(s.customers)} icon={Users} now={s.customers} before={s.customers_before} note="No earlier sign-ups to compare" href={`${B}/customers`} /></div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"><Trend data={d.trend} /><Card title="Orders by status"><Bars rows={d.status.map((x) => ({ label: STATUS[x.status]?.[0] || x.status, value: x.n }))} empty="No orders yet" /></Card></div>
      <div className="grid gap-6 xl:grid-cols-2"><Card title="Best-selling products"><Bars format={taka} rows={d.top.map((t) => ({ key: t.title, label: t.title, value: t.sales, image: t.image, note: `${t.sold} sold` }))} /></Card><Card title="Best-selling stores"><Bars format={taka} rows={d.stores.map((t) => ({ key: t.store, label: t.store, value: t.sales, image: t.logo_url, note: `${t.orders} ${t.orders === 1 ? "order" : "orders"}` }))} /></Card></div>
      <Recent rows={d.recent} kind="admin" total="total" /></div></>}</Load>}</>;
}

export function VendorHome() {
  const r = useApi("/vendor/dashboard");
  const { user } = useAuth();
  const B = "/vendor/dashboard";
  return <><Hello><Button href={`${B}/products/new`}>Add product</Button></Hello>{!r.data && !r.error ? <Wait /> : <Load of={r}>{({ stats: s, ...d }) => <>
    <Todo items={[[s.to_ship, "orders to pack or ship", `${B}/orders`, Truck], [s.disputes, "open returns", `${B}/disputes`, MessageSquareWarning], [s.low_stock, "items running low", `${B}/inventory`, Boxes], [s.pending_products, "products in review", `${B}/products`, ClipboardCheck], [user.kyc_status === "VERIFIED" || user.kyc_status === "PENDING" ? 0 : 1, "identity check to finish", `${B}/verify`, ShieldCheck]]} />
    <div className="space-y-6"><div className={S4}><Stat label="Sales, 30 days" value={taka(s.sales)} icon={TrendingUp} note="Before commission" /><Stat label="Orders, 30 days" value={num(s.orders)} icon={Receipt} href={`${B}/orders`} /><Stat label="Ready to withdraw" value={taka(s.available)} icon={Wallet} note={`${taka(s.pending)} on hold`} href={`${B}/wallet`} /><Stat label="Live products" value={num(s.products)} icon={PackageCheck} href={`${B}/products`} /></div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"><Trend data={d.trend} /><Card title="Best sellers"><Bars format={taka} rows={d.top.map((t) => ({ key: t.title, label: t.title, value: t.sales, image: t.image, note: `${t.sold} sold` }))} /></Card></div><Recent rows={d.recent} kind="vendor" total="subtotal" /></div></>}</Load>}</>;
}

const copy = async (path) => { try { await navigator.clipboard.writeText(location.origin + path); toast.success("Link copied"); } catch { toast.error("Your browser blocked copying"); } };
export function ResellerHome() {
  const r = useApi("/reseller/dashboard");
  const B = "/reseller/dashboard";
  return <><Hello>{r.data && <Button variant="outline" onClick={() => copy(`/reseller/store/${r.data.stats.store_slug}`)}><Copy className="h-4 w-4" />Copy store link</Button>}<Button href={`${B}/marketplace`}>Find products</Button></Hello>{!r.data && !r.error ? <Wait /> : <Load of={r}>{({ stats: s, ...d }) => <div className="space-y-6"><div className={S4}><Stat label="Profit, 30 days" value={taka(s.profit)} icon={TrendingUp} note="What you keep" /><Stat label="Sales, 30 days" value={taka(s.sales)} icon={CreditCard} note={`${s.orders} ${s.orders === 1 ? "order" : "orders"}`} href={`${B}/orders`} /><Stat label="Ready to withdraw" value={taka(s.available)} icon={Wallet} note={`${taka(s.pending)} on hold`} href={`${B}/wallet`} /><Stat label="Products in my store" value={num(s.products)} icon={Package} href={`${B}/catalog`} /></div><div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"><Trend data={d.trend} measures={[["sales", "Profit", taka], ["orders", "Orders", num]]} /><Card title="Most profitable"><Bars format={taka} rows={d.top.map((t) => ({ key: t.title, label: t.title, value: t.sales, image: t.image, note: `${t.sold} sold` }))} /></Card></div></div>}</Load>}</>;
}

/* ── Reseller screens ─────────────────────────────────────────────────── */

function PriceModal({ row, onClose, onDone }) {
  const start = row.my_price || Math.ceil((Number(row.wholesale) * 1.2) / 10) * 10;
  const [price, setPrice] = useState(start);
  const [busy, run] = useAction();
  const retail = Number(row.retail ?? row.price), profit = Number(price || 0) - Number(row.wholesale);
  return <Modal open onClose={onClose} title="Set your price"><form onSubmit={async (e) => { e.preventDefault(); if (await run(() => put(`/reseller/catalog/${row.id}`, { price: Number(price) }), "Saved to your store")) { onClose(); onDone(); } }}><Item image={row.image} title={row.title} sub={`Shop price ${taka(retail)}`} /><Input wrap="mt-5" label="Your selling price (৳)" type="number" required autoFocus min={row.wholesale} max={retail * 3} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} /><dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm"><div><dt className="text-xs text-slate-600">You pay wholesale</dt><dd className="mt-0.5 text-lg font-bold">{taka(row.wholesale)}</dd></div><div><dt className="text-xs text-slate-600">Your profit per item</dt><dd className={`mt-0.5 text-lg font-bold ${profit > 0 ? "text-emerald-700" : "text-red-700"}`}>{taka(profit)}{price > 0 && <span className="ml-1 text-xs font-medium">({Math.round((profit / price) * 100)}%)</span>}</dd></div></dl>{price > retail && <p className="mt-3 text-sm text-amber-800">This is above the shop price of {taka(retail)}. Customers may find it cheaper here.</p>}<Button type="submit" busy={busy} className="mt-5 w-full">Save price</Button></form></Modal>;
}

export function Marketplace() {
  const list = useRef(null);
  const cats = useApi("/categories");
  const [cat, setCat] = useState("");
  const [row, setRow] = useState(null);
  return <><PageHead title="Find products" text="Pick what to sell. You keep everything above the wholesale price." /><List key={cat} reloadRef={list} path={`/reseller/marketplace${cat ? `?category=${cat}` : ""}`} search="Search products" extra={<Select aria-label="Category" className="h-10 w-auto rounded-full" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{cats.data?.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</Select>} empty={{ icon: Package, title: "Nothing to resell yet", text: "Vendors haven't opened products to resellers." }} columns={[["Product", (p) => <Item image={p.image} title={p.title} sub={p.store} href={`/product/${p.slug}`} />], ["Wholesale", (p) => taka(p.wholesale), { right: true }], ["Shop price", (p) => taka(p.price), { right: true }], ["Stock", (p) => p.stock, { right: true }], ["My price", (p) => (p.my_price ? <b>{taka(p.my_price)}</b> : "–"), { right: true }], ["", (p) => <Button size="sm" variant={p.my_price ? "outline" : "navy"} onClick={() => setRow(p)}>{p.my_price ? "Change price" : "Add to my store"}</Button>]]} />{row && <PriceModal row={row} onClose={() => setRow(null)} onDone={() => list.current()} />}</>;
}

export function MyCatalog() {
  const list = useRef(null);
  const { user } = useAuth();
  const [row, setRow] = useState(null);
  const [dialog, ask] = useConfirm();
  const [, run] = useAction();
  const slug = user.reseller?.store_slug;
  return <><PageHead title="My catalog" text="Share a product link anywhere. Orders from it earn you the profit shown."><Button variant="outline" onClick={() => copy(`/reseller/store/${slug}`)}><Copy className="h-4 w-4" />Copy store link</Button><Button href="/reseller/dashboard/marketplace">Add products</Button></PageHead>{dialog}<List reloadRef={list} path="/reseller/catalog" empty={{ icon: Package, title: "Your store is empty", text: "Add products from the marketplace to start selling." }} columns={[["Product", (p) => <Item image={p.image} title={p.title} sub={p.available ? `${p.stock} in stock` : "Not available right now"} />], ["Wholesale", (p) => taka(p.wholesale), { right: true }], ["My price", (p) => <b>{taka(p.my_price)}</b>, { right: true }], ["Profit", (p) => <span className="font-semibold text-emerald-700">{taka(p.my_price - p.wholesale)}</span>, { right: true }], ["", (p) => <div className="flex justify-end gap-1"><Button size="sm" variant="navy" onClick={() => copy(`/product/${p.slug}?ref=${slug}`)}><Copy className="h-3.5 w-3.5" />Copy link</Button><Button size="sm" variant="ghost" onClick={() => setRow(p)}>Price</Button><Act icon={Trash2} danger label={`Remove ${p.title}`} onClick={async () => { if (await ask({ title: "Remove from your store?", text: `Links you shared for ${p.title} will show the normal shop price.`, action: "Remove", danger: true }) && await run(() => del(`/reseller/catalog/${p.id}`), "Removed")) list.current(); }} /></div>]]} />{row && <PriceModal row={row} onClose={() => setRow(null)} onDone={() => list.current()} />}</>;
}

export const ResellerOrders = () => <><PageHead title="Orders" text="Orders placed through your links. The vendor packs and ships them." /><List path="/reseller/orders" tabs={[["", "All"], ["PROCESSING", "New"], ["DISPATCHED", "On the way"], ["DELIVERED", "Delivered"], ["CANCELLED", "Cancelled"], ["RETURNED", "Returned"]]} empty={{ icon: Receipt, title: "No orders yet", text: "Share your product links to get your first order." }} columns={[["Product", (o) => <Item image={o.image} title={o.title} sub={o.number} />], ["Customer", (o) => <>{o.customer}<span className="block text-xs text-slate-500">{o.district}</span></>], ["Qty", (o) => o.quantity, { right: true }], ["Sold for", (o) => taka(o.price * o.quantity), { right: true }], ["Your profit", (o) => <><b className="text-emerald-700">{taka(o.profit)}</b>{o.payout_status && <span className="block text-xs text-slate-500">{STATUS[o.payout_status]?.[0]}</span>}</>, { right: true }], ["Date", (o) => date(o.created_at), { nowrap: true }], ["Status", (o) => <Status value={o.status} />]]} /></>;
