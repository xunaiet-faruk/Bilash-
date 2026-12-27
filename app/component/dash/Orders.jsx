"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PackageOpen, Printer } from "lucide-react";
import { useAuth } from "../providers";
import { Badge, Button, Card, Input, List, Load, Modal, PageHead, Select, Status, Table, Textarea, Thumb, cx, useAction, useApi, useConfirm } from "../ui";
import { Item } from "./Catalog";
import { History, Progress } from "../shop/Timeline";
import { METHOD, STATUS, dateTime, options, taka } from "@/app/lib/format";
import { post, put } from "@/app/lib/api";

const NEXT = { PENDING_PAYMENT: [], PROCESSING: ["READY_TO_SHIP", "DISPATCHED"], READY_TO_SHIP: ["DISPATCHED"], DISPATCHED: ["DELIVERED", "DELIVERY_FAILED"], DELIVERY_FAILED: ["DISPATCHED", "RETURNED"], DELIVERED: ["RETURNED"] };
const DO = { READY_TO_SHIP: "Mark as packed", DISPATCHED: "Hand to courier", DELIVERED: "Mark as delivered", DELIVERY_FAILED: "Delivery failed", RETURNED: "Mark as returned", CANCELLED: "Cancel parcel" };
const TABS = [["", "All"], ["PROCESSING", "New"], ["READY_TO_SHIP", "Packed"], ["DISPATCHED", "On the way"], ["DELIVERED", "Delivered"], ["CANCELLED", "Cancelled"], ["RETURNED", "Returned"]];
const Pay = ({ o }) => <><span className="block">{o.payment_name || METHOD[o.payment_method]}</span><span className="text-xs text-slate-500">{STATUS[o.payment_status]?.[0] || o.payment_status}</span></>;

export const Address = ({ a }) => <address className="text-sm not-italic leading-relaxed text-slate-700"><b className="block text-slate-900">{a.recipient_name}</b><a href={`tel:${a.recipient_phone}`} className="hover:underline">{a.recipient_phone}</a><br />{a.address_line1}<br />{[a.upazila, a.district, a.postal_code].filter(Boolean).join(", ")}</address>;
// With cash on delivery, parcels that were cancelled or refused at the door are never paid for.
const lessCash = (o) => (o.payment_method === "COD" && o.cash_due != null ? Number(o.total) - Number(o.cash_due) : 0);
export const cashLess = (o) => lessCash(o) > 0 && ["Cancelled or refused", `-${taka(lessCash(o))}`];
export const cashTotal = (o) => (lessCash(o) > 0 ? [o.payment_status === "UNPAID" ? "To pay on delivery" : "Paid on delivery", taka(o.cash_due)] : ["Total", taka(o.total)]);
export const Totals = ({ rows, total }) => <dl className="space-y-2.5 text-sm">{rows.filter(Boolean).map(([a, b]) => <div key={a} className="flex justify-between gap-4"><dt className="text-slate-600">{a}</dt><dd className="tnum font-medium">{b}</dd></div>)}{total && <div className="flex items-baseline justify-between border-t border-slate-200 pt-3"><dt className="font-semibold">{total[0]}</dt><dd className="tnum text-xl font-bold">{total[1]}</dd></div>}</dl>;

export function OrderList({ kind }) {
  const admin = kind === "admin";
  const router = useRouter();
  const link = (o) => `/${kind}/dashboard/orders/${o.id}`;
  return <><PageHead title="Orders" text={admin ? "Every order across all stores." : "Pack and ship on time. Customers see each update."} /><List path={`/${kind}/orders`} search="Order, name or phone" tabs={admin ? [TABS[0], ["PENDING_PAYMENT", "Unpaid"], ...TABS.slice(1)] : TABS} onRow={(o) => router.push(link(o))} empty={{ icon: PackageOpen, title: "No orders yet", text: "New orders will show up here." }}
    columns={[["Order", (o) => <><Link href={link(o)} className="font-semibold hover:text-brand-orange-dark">{o.number}</Link>{o.on_hold && <span className="ml-2"><Badge tone="red">On hold</Badge></span>}<span className="block text-xs text-slate-500">{dateTime(o.created_at)}</span></>], ["Customer", (o) => <>{o.customer}<span className="block text-xs text-slate-500">{o.district}</span></>], ["Items", (o) => o.items, { right: true }], ["Payment", (o) => <Pay o={o} />], [admin ? "Total" : "You earn", (o) => <b className="font-semibold">{taka(admin ? o.total : o.payout)}</b>, { right: true }], ["Status", (o) => <Status value={o.status} />]]} /></>;
}

function MoveModal({ to, onClose, onDone, url, current }) {
  const [v, setV] = useState({ courier: current?.courier || "", tracking: current?.tracking || "", note: "" });
  const [busy, run] = useAction();
  const risky = ["CANCELLED", "RETURNED", "DELIVERED"].includes(to);
  const text = { READY_TO_SHIP: "The customer will see that the parcel is packed.", DELIVERED: "This starts the return window and moves the store's earnings to hold.", DELIVERY_FAILED: "Use this when the courier couldn't deliver. You can send it again or mark it as returned.", RETURNED: "Stock goes back, held earnings are cancelled and any payment is refunded to the customer's wallet.", CANCELLED: "Stock goes back and any payment is refunded to the customer's wallet. This can't be undone." }[to];
  return <Modal open onClose={onClose} title={DO[to]}><form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); if (await run(() => put(url, { status: to, ...v }), "Order updated")) { onClose(); onDone(); } }}>{text && <p className="text-sm leading-relaxed text-slate-600">{text}</p>}{to === "DISPATCHED" && <><Input label="Courier" required list="couriers" value={v.courier} onChange={(e) => setV({ ...v, courier: e.target.value })} /><datalist id="couriers">{["Steadfast", "Pathao", "RedX", "Paperfly", "Sundarban", "eCourier"].map((c) => <option key={c} value={c} />)}</datalist><Input label="Tracking number" value={v.tracking} onChange={(e) => setV({ ...v, tracking: e.target.value })} /></>}<Textarea label={to === "CANCELLED" ? "Reason, shown to the customer" : "Note for the customer (optional)"} required={to === "CANCELLED"} rows={2} maxLength={500} value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} /><Button type="submit" busy={busy} variant={to === "CANCELLED" || to === "RETURNED" ? "danger" : risky ? "navy" : "primary"} className="w-full">{DO[to]}</Button></form></Modal>;
}

export function VendorOrder({ id }) {
  const r = useApi(`/vendor/orders/${id}`);
  const [to, setTo] = useState(null);
  return <Load of={r}>{(o) => { const steps = (NEXT[o.status] || []).filter((s) => ["READY_TO_SHIP", "DISPATCHED"].includes(s)); return <><PageHead title={o.number} text={`Placed ${dateTime(o.created_at)}`}><Status value={o.status} /><Button variant="outline" size="sm" className="no-print" onClick={() => print()}><Printer className="h-4 w-4" />Print</Button></PageHead>
    {o.on_hold && <p role="alert" className="mb-5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">Our team is checking this order. Please don&apos;t ship it yet.</p>}
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21.25rem]"><div className="space-y-6"><Card><Progress status={o.status} />{steps.length > 0 && !o.on_hold && <div className={cx("no-print flex flex-wrap items-center gap-2.5", "mt-6 border-t border-slate-100 pt-5")}>{steps.map((s, i) => <Button key={s} variant={i ? "outline" : "primary"} onClick={() => setTo(s)}>{DO[s]}</Button>)}<Button variant="ghost" className="text-red-700" onClick={() => setTo("CANCELLED")}>Can&apos;t fulfil this order</Button></div>}{o.status === "DISPATCHED" && <p className="mt-5 text-sm text-slate-600">Delivery is confirmed by the customer or our team.</p>}{o.tracking && <p className="mt-4 text-sm">{o.courier}: <b>{o.tracking}</b></p>}{!["PROCESSING", "READY_TO_SHIP", "DISPATCHED", "DELIVERED"].includes(o.status) && <p className="text-sm text-slate-600">{STATUS[o.status]?.[0]}</p>}</Card>
      <Card title="Items to pack" pad={false}><Table rows={o.items} columns={[["Product", (i) => <Item image={i.image} title={i.title} sub={[options(i.attributes), i.code].filter(Boolean).join(" · ")} />], ["Qty", (i) => <b>{i.quantity}</b>, { right: true }], ["Price", (i) => taka(i.price), { right: true }], ["Total", (i) => taka(i.total), { right: true }]]} /></Card><Card title="Updates" className="no-print"><History items={o.history} /></Card></div>
      <div className="space-y-6"><Card title="Deliver to"><Address a={o.address} />{o.note && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{o.note}</p>}</Card><Card title="Payment"><p className={cx("mb-4 rounded-xl p-3 text-sm font-medium", o.collect > 0 ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-900")}>{o.collect > 0 ? `Courier collects ${taka(o.collect)} in cash` : "Already paid. Collect nothing."}</p><Totals rows={[["Items", taka(o.subtotal)], o.coupon_cost > 0 && [`Your coupon (${o.coupon_code})`, `-${taka(o.coupon_cost)}`], ["Commission", `-${taka(o.commission)}`], ["Delivery charged", taka(o.shipping)]]} total={["You earn", taka(o.payout)]} /></Card></div></div>
    {to && <MoveModal to={to} current={o} url={`/vendor/orders/${id}/status`} onClose={() => setTo(null)} onDone={r.reload} />}</>; }}</Load>;
}

export function AdminOrder({ id }) {
  const r = useApi(`/admin/orders/${id}`);
  const { user } = useAuth();
  const can = ["SUPER_ADMIN", "ADMIN", "ADMIN_OPS", "SUPPORT_AGENT"].includes(user.role);
  const [move, setMove] = useState(null);
  const [dialog, ask] = useConfirm();
  const [busy, run] = useAction();
  const go = async (f, m) => { if (await run(f, m)) r.reload(); };
  return <Load of={r}>{(o) => { const cancellable = o.parcels.every((p) => ["PENDING_PAYMENT", "PROCESSING", "READY_TO_SHIP"].includes(p.status)); return <><PageHead title={o.order_number} text={`Placed ${dateTime(o.created_at)}`}>{o.on_hold && <Badge tone="red">On hold</Badge>}<Status value={o.status} />{can && !["DELIVERED", "CANCELLED", "RETURNED"].includes(o.status) && <Button size="sm" variant="outline" disabled={busy} onClick={() => go(() => put(`/admin/orders/${id}/hold`, { hold: !o.on_hold }), o.on_hold ? "Order can ship again" : "Order is on hold")}>{o.on_hold ? "Remove hold" : "Put on hold"}</Button>}{can && cancellable && <Button size="sm" variant="ghost" className="text-red-700" disabled={busy} onClick={async () => { const reason = await ask({ title: "Cancel the whole order?", text: "Stock goes back and any payment is refunded to the customer's wallet. This can't be undone.", reason: "Reason, shown to the customer", action: "Cancel order", danger: true }); if (reason) go(() => post(`/admin/orders/${id}/cancel`, { reason }), "Order cancelled"); }}>Cancel order</Button>}</PageHead>{dialog}
    {o.cancel_reason && <p className="mb-5 rounded-2xl bg-red-50 p-4 text-sm text-red-700">Cancelled: {o.cancel_reason}</p>}
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21.25rem]"><div className="space-y-6">{o.parcels.map((p) => <Card key={p.id} title={<span>{p.number} <span className="font-normal text-slate-500">· {p.store}</span></span>} action={<Status value={p.status} />} pad={false}><Table rows={p.items} columns={[["Product", (i) => <Item image={i.image} title={i.title} sub={options(i.attributes)} href={`/product/${i.slug}`} />], ["Qty", (i) => i.quantity, { right: true }], ["Total", (i) => taka(i.total), { right: true }]]} /><div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 text-sm"><span className="text-slate-600">{p.courier ? <>{p.courier}{p.tracking && <>: <b className="text-slate-900">{p.tracking}</b></>}</> : "No courier yet"}{p.dispute_id && <Link className="ml-3 font-semibold text-red-700 hover:underline" href={`/admin/dashboard/disputes/${p.dispute_id}`}>View return</Link>}</span>{can && NEXT[p.status]?.length > 0 && <Select aria-label={`Change status of ${p.number}`} className="h-10 w-auto rounded-full" value="" onChange={(e) => setMove({ to: e.target.value, p })}><option value="">Change status</option>{[...NEXT[p.status], ...(["PROCESSING", "READY_TO_SHIP"].includes(p.status) ? ["CANCELLED"] : [])].map((s) => <option key={s} value={s}>{DO[s]}</option>)}</Select>}</div></Card>)}<Card title="Updates"><History items={o.history} /></Card></div>
      <div className="space-y-6"><Card title="Customer"><p className="font-semibold">{o.customer}</p><p className="break-all text-sm text-slate-600">{o.email}</p><p className="text-sm text-slate-600">{o.phone}</p><div className="mt-4 border-t border-slate-100 pt-4"><Address a={o.address} /></div>{o.note && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{o.note}</p>}</Card><Card title="Payment"><Totals rows={[["Method", o.payment_name || METHOD[o.payment_method]], ["Payment", <Status key="s" value={o.payment_status} />], ["Subtotal", taka(o.subtotal)], ["Delivery", taka(o.shipping)], o.discount > 0 && [`Discount${o.coupon_code ? ` (${o.coupon_code})` : ""}`, `-${taka(o.discount)}`], cashLess(o)]} total={cashTotal(o)} />{o.payments?.length > 0 && <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">{o.payments.map((p, i) => <li key={i} className="flex justify-between gap-3"><span className="min-w-0 break-all">{METHOD[p.gateway] || p.gateway}{p.reference && `, ${p.reference}`}</span><span className="shrink-0">{taka(p.amount)}{p.refunded > 0 && `, ${taka(p.refunded)} refunded`}</span></li>)}</ul>}</Card></div></div>
    {move && <MoveModal to={move.to} current={move.p} url={`/admin/parcels/${move.p.id}/status`} onClose={() => setMove(null)} onDone={r.reload} />}</>; }}</Load>;
}

