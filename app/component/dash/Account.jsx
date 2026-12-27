"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CreditCard, Heart, LifeBuoy, MapPin, Package, Star, TicketPercent, Truck, Wallet } from "lucide-react";
import { useAuth } from "../providers";
import { Badge, Button, Card, Empty, Field, ImageInput, Input, List, Load, Modal, PageHead, Select, Status, Textarea, Thumb, Toggle, cx, useAction, useApi, useConfirm } from "../ui";
import { Address, Totals, cashLess, cashTotal } from "./Orders";
import PayByHand from "../shop/PayByHand";
import { Grid } from "../shop/ProductCard";
import CouponCard from "../shop/CouponCard";
import AddressFields, { blankAddress } from "../shop/AddressForm";
import { Password, strong } from "../auth/AuthPage";
import { History, Progress } from "../shop/Timeline";
import { METHOD, dateTime, options, taka } from "@/app/lib/format";
import { api, del, post, put } from "@/app/lib/api";

const OrderRow = ({ o }) => <Link href={`/account/orders/${o.id}`} className="flex items-center gap-4 px-5 py-4 transition hover:bg-slate-50"><div className="flex -space-x-3">{o.preview?.slice(0, 3).map((p, i) => <Thumb key={i} src={p.image} className="h-12 w-12 border-2 border-white" />)}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{o.preview?.[0]?.title}{o.item_count > 1 && ` and ${o.item_count - 1} more`}</p><p className="text-xs text-slate-500">{o.order_number} · {dateTime(o.created_at)}</p></div><div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-4"><b className="text-sm">{taka(o.total)}</b><Status value={o.status} /></div></Link>;

export function Overview() {
  const { user } = useAuth();
  const orders = useApi("/orders?limit=5"), wallet = useApi("/wallet");
  const tiles = [["Wallet", wallet.data ? taka(wallet.data.balance.available) : "…", "/account/wallet", Wallet], ["Saved items", "View list", "/account/wishlist", Heart], ["Addresses", "Manage", "/account/addresses", MapPin], ["Support", "Get help", "/account/support", LifeBuoy]];
  return <><PageHead title={`Hello, ${user.full_name.split(" ")[0]}`} /><div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{tiles.map(([a, b, h, I]) => <Link key={h} href={h} className="rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:border-brand-orange sm:p-5"><I className="h-5 w-5 text-brand-orange-dark" /><p className="mt-3 text-xs text-slate-600">{a}</p><p className="text-base font-bold sm:text-lg">{b}</p></Link>)}</div>
    {!user.phone && <p className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">Add a mobile number so couriers can reach you. <Link href="/account/profile" className="font-semibold underline">Add it now</Link></p>}
    <Card className="mt-6" title="Latest orders" pad={false} action={<Link href="/account/orders" className="text-sm font-semibold text-brand-orange-dark hover:underline">See all</Link>}><Load of={orders} rows={3}>{(d) => d.items.length ? <div className="divide-y divide-slate-100">{d.items.map((o) => <OrderRow key={o.id} o={o} />)}</div> : <Empty icon={Package} title="No orders yet" text="Your orders will show up here."><Button href="/shop">Start shopping</Button></Empty>}</Load></Card></>;
}

export function MyOrders() {
  const [page, setPage] = useState(1);
  const r = useApi(`/orders?page=${page}`);
  return <><PageHead title="My orders" /><Card pad={false}><Load of={r}>{(d) => d.items.length ? <><div className="divide-y divide-slate-100">{d.items.map((o) => <OrderRow key={o.id} o={o} />)}</div>{d.pages > 1 && <div className="flex justify-center gap-3 border-t border-slate-100 p-4"><Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Newer</Button><Button size="sm" variant="outline" disabled={page >= d.pages} onClick={() => setPage(page + 1)}>Older</Button></div>}</> : <Empty icon={Package} title="No orders yet" text="When you buy something, you can follow it here."><Button href="/shop">Start shopping</Button></Empty>}</Load></Card></>;
}

export function MyOrder({ id }) {
  const r = useApi(`/orders/${id}`);
  const router = useRouter();
  const [busy, run] = useAction();
  const [dialog, ask] = useConfirm();
  const [rate, setRate] = useState(null);
  const [back, setBack] = useState(null);
  const go = async (f, m) => { if (await run(f, m)) r.reload(); };
  const cancel = async () => { const reason = await ask({ title: "Cancel this order?", text: "Anything you already paid goes back to your wallet.", reason: "Why are you cancelling?", action: "Cancel order", danger: true }); if (reason) go(() => post(`/orders/${id}/cancel`, { reason }), "Order cancelled"); };
  return <Load of={r}>{(o) => { const can = o.parcels.every((p) => ["PENDING_PAYMENT", "PROCESSING", "READY_TO_SHIP"].includes(p.status)); const unpaid = o.status === "PENDING_PAYMENT"; return <>{dialog}<PageHead title={o.order_number} text={`Placed ${dateTime(o.created_at)}`}><Status value={o.status} />{can && <Button size="sm" variant="outline" disabled={busy} onClick={cancel}>Cancel order</Button>}</PageHead>
    {o.manual && <PayByHand key={o.manual.reference || o.manual.pay_by} order={o} onDone={r.reload} />}
    {unpaid && !o.manual && <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-amber-50 p-5"><p className="text-sm text-amber-900"><b className="block text-base">Waiting for your payment</b>Pay now to keep the items. Unpaid orders are cancelled automatically.</p><Button busy={busy} onClick={() => run(async () => { const x = await post(`/orders/${id}/pay`); location.assign(x.redirect_url); })}><CreditCard className="h-4 w-4" />Pay {taka(o.total)}</Button></div>}
    {o.cancel_reason && <p className="mb-6 rounded-2xl bg-red-50 p-4 text-sm text-red-700">Cancelled: {o.cancel_reason}</p>}
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18.75rem]"><div className="space-y-6">{o.parcels.map((p) => <Card key={p.id} title={<Link href={`/store/${p.store_slug}`} className="hover:text-brand-orange-dark">{p.store}</Link>} action={<Status value={p.status} />}><Progress status={p.status} />{p.tracking && <p className="mt-5 flex items-center gap-2 text-sm text-slate-600"><Truck className="h-4 w-4" />{p.courier}: <b className="text-slate-900">{p.tracking}</b></p>}<ul className={cx("divide-y divide-slate-100", ["PROCESSING", "READY_TO_SHIP", "DISPATCHED", "DELIVERED"].includes(p.status) && "mt-5 border-t border-slate-100")}>{p.items.map((i) => <li key={i.id} className="flex items-center gap-4 py-4"><Thumb src={i.image} className="h-16 w-16" /><div className="min-w-0 flex-1"><Link href={`/product/${i.slug}`} className="line-clamp-2 text-sm font-medium hover:text-brand-orange-dark">{i.title}</Link><p className="text-xs text-slate-500">{[options(i.attributes), `Qty ${i.quantity}`, i.sold_by && `Sold by ${i.sold_by}, fulfilled by ${p.store}`].filter(Boolean).join(" · ")}</p></div><div className="text-right"><p className="text-sm font-semibold">{taka(i.total)}</p>{p.status === "DELIVERED" && (i.reviewed ? <p className="mt-1 text-xs text-emerald-700">Reviewed</p> : <button type="button" onClick={() => setRate(i)} className="mt-1 text-xs font-semibold text-brand-orange-dark hover:underline">Write a review</button>)}</div></li>)}</ul>
      {["DISPATCHED", "DELIVERED"].includes(p.status) && <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">{p.status === "DISPATCHED" && <Button size="sm" busy={busy} onClick={async () => { if (await ask({ title: "Did you receive this parcel?", text: "Please confirm only when it is in your hands. You can still return it within the return window.", action: "Yes, I have it" })) go(() => post(`/parcels/${p.id}/received`), "Thanks for confirming"); }}>I received it</Button>}{p.status === "DELIVERED" && (p.dispute_id ? <Button size="sm" variant="outline" href={`/account/returns/${p.dispute_id}`}>View return request</Button> : <Button size="sm" variant="outline" onClick={() => setBack(p)}>Return or report a problem</Button>)}</div>}</Card>)}<Card title="Updates"><History items={o.history} /></Card></div>
      <div className="space-y-6"><Card title="Payment"><Totals rows={[["Method", o.payment_name || METHOD[o.payment_method]], ["Payment", <Status key="s" value={o.payment_status} />], ["Subtotal", taka(o.subtotal)], ["Delivery", taka(o.shipping)], o.discount > 0 && ["Discount", `-${taka(o.discount)}`], cashLess(o)]} total={cashTotal(o)} /></Card><Card title="Delivery address"><Address a={o.address} />{o.note && <p className="mt-3 text-sm text-slate-600">Note: {o.note}</p>}</Card></div></div>
    {rate && <RateModal item={rate} onClose={() => setRate(null)} onDone={r.reload} />}{back && <ReturnModal parcel={back} onClose={() => setBack(null)} onDone={(d) => router.push(`/account/returns/${d}`)} />}</>; }}</Load>;
}

function RateModal({ item, onClose, onDone }) {
  const [v, setV] = useState({ rating: 0, title: "", comment: "", photos: [] });
  const [busy, run] = useAction();
  return <Modal open onClose={onClose} title="Write a review"><form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); if (await run(() => { if (!v.rating) throw new Error("Choose a star rating"); return post(`/products/${item.product_id}/review`, v); }, "Thanks for your review")) { onClose(); onDone(); } }}><div className="flex items-center gap-3"><Thumb src={item.image} /><p className="text-sm font-medium">{item.title}</p></div><fieldset><legend className="mb-1 text-[0.8125rem] font-medium text-slate-700">Rating</legend><div className="flex">{[1, 2, 3, 4, 5].map((n) => <label key={n} className="cursor-pointer p-1"><input type="radio" name="rating" className="peer sr-only" checked={v.rating === n} onChange={() => setV({ ...v, rating: n })} aria-label={`${n} stars`} /><Star className={cx("h-8 w-8 rounded peer-focus-visible:outline-2 peer-focus-visible:outline-brand-orange", n <= v.rating ? "fill-amber-400 text-amber-400" : "text-slate-300")} /></label>)}</div></fieldset><Input label="Headline (optional)" maxLength={200} value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} /><Textarea label="What was it like?" maxLength={3000} value={v.comment} onChange={(e) => setV({ ...v, comment: e.target.value })} />{v.photos.length > 0 && <div className="flex flex-wrap gap-2">{v.photos.map((p) => <button key={p} type="button" aria-label="Remove photo" onClick={() => setV({ ...v, photos: v.photos.filter((x) => x !== p) })}><Thumb src={p} className="h-16 w-16" /></button>)}</div>}{v.photos.length < 4 && <ImageInput label="Add a photo (optional)" value="" onChange={(u) => u && setV((x) => ({ ...x, photos: [...x.photos, u] }))} hint={`${v.photos.length} of 4 added`} />}<Button type="submit" busy={busy} className="w-full">Post review</Button></form></Modal>;
}

function ReturnModal({ parcel, onClose, onDone }) {
  const [reason, setReason] = useState("");
  const [photos, setPhotos] = useState([]);
  const [busy, run] = useAction();
  return <Modal open onClose={onClose} title="Return or report a problem"><form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const r = await run(() => post(`/parcels/${parcel.id}/dispute`, { reason, photos }), "Request sent"); if (r) onDone(r.id); }}><p className="text-sm text-slate-600">For the parcel from {parcel.store}. The store and our team will reply in a conversation.</p><Textarea label="What went wrong?" required minLength={10} maxLength={3000} value={reason} onChange={(e) => setReason(e.target.value)} />{photos.length > 0 && <div className="flex flex-wrap gap-2">{photos.map((p) => <button key={p} type="button" aria-label="Remove photo" onClick={() => setPhotos(photos.filter((x) => x !== p))}><Thumb src={p} className="h-16 w-16" /></button>)}</div>}{photos.length < 6 && <ImageInput label="Add a photo" value="" onChange={(u) => u && setPhotos([...photos, u])} hint={`${photos.length} of 6 added`} />}<Button type="submit" busy={busy} className="w-full">Send request</Button></form></Modal>;
}

export function Saved() {
  const r = useApi("/wishlist");
  return <><PageHead title="Saved items" /><Load of={r}>{(d) => d.length ? <Grid items={d} className="grid-cols-2 md:grid-cols-3 wide:grid-cols-4 3xl:grid-cols-6" /> : <Card><Empty icon={Heart} title="Nothing saved yet" text="Tap the heart on a product to keep it here."><Button href="/shop">Browse products</Button></Empty></Card>}</Load></>;
}

export function Addresses() {
  const r = useApi("/addresses");
  const [v, setV] = useState(null);
  const [busy, run] = useAction();
  const [dialog, ask] = useConfirm();
  return <><PageHead title="Addresses"><Button onClick={() => setV({ ...blankAddress, label: "Home", is_default: !r.data?.length })}>Add address</Button></PageHead>{dialog}<Load of={r}>{(d) => d.length ? <ul className="grid gap-4 md:grid-cols-2">{d.map((a) => <li key={a.id}><Card title={a.label} className="h-full" action={a.is_default && <Badge tone="green">Default</Badge>}><Address a={a} /><div className="mt-4 flex gap-2"><Button size="sm" variant="outline" onClick={() => setV(a)}>Edit</Button><Button size="sm" variant="ghost" className="text-red-700" disabled={busy} onClick={async () => { if (await ask({ title: "Remove this address?", text: a.address_line1, action: "Remove", danger: true }) && await run(() => del(`/addresses/${a.id}`), "Address removed")) r.reload(); }}>Remove</Button></div></Card></li>)}</ul> : <Card><Empty icon={MapPin} title="No addresses yet" text="Save one to check out faster." /></Card>}</Load>
    <Modal open={!!v} onClose={() => setV(null)} title={v?.id ? "Edit address" : "Add address"}>{v && <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); if (await run(() => (v.id ? put(`/addresses/${v.id}`, v) : post("/addresses", v)), "Address saved")) { setV(null); r.reload(); } }}><Select label="Label" value={v.label} onChange={(e) => setV({ ...v, label: e.target.value })}>{[...new Set(["Home", "Office", "Other", v.label])].map((l) => <option key={l}>{l}</option>)}</Select><AddressFields value={v} onChange={setV} /><label className="flex items-center gap-2.5 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand-orange-dark" checked={v.is_default} onChange={(e) => setV({ ...v, is_default: e.target.checked })} />Use as my default address</label><Button type="submit" busy={busy} className="w-full">Save address</Button></form>}</Modal></>;
}

export function MyCoupons() {
  const r = useApi("/coupons/mine");
  return <><PageHead title="Coupons" text="Everything you can use right now. Enter the code at checkout." /><Load of={r}>{(d) => d.length ? <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{d.map((c) => <li key={c.id}><CouponCard c={c} note={c.saves > 0 ? `Saves ${taka(c.saves)} on your cart` : c.why_not} /></li>)}</ul> : <Card><Empty icon={TicketPercent} title="No coupons right now" text="When we have one for you, it shows up here." /></Card>}</Load></>;
}

export function Profile() {
  const { user, reload, signOut } = useAuth();
  const router = useRouter();
  const [v, setV] = useState({ full_name: user.full_name, phone: user.phone || "", profile_picture_url: user.profile_picture_url || "" });
  const [pw, setPw] = useState({ current_password: "", new_password: "" });
  const [busy, run] = useAction();
  const s = useApi("/auth/sessions");
  const out = async () => { await signOut().catch(() => {}); router.push("/login"); };
  return <><PageHead title="Profile and security" /><div className="grid items-start gap-6 xl:grid-cols-2">
    <Card title="Your details"><form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(async () => { await put("/me", v); await reload(); }, "Profile saved"); }}><ImageInput label="Photo" value={v.profile_picture_url} onChange={(u) => setV({ ...v, profile_picture_url: u })} /><Input label="Full name" required maxLength={100} value={v.full_name} onChange={(e) => setV({ ...v, full_name: e.target.value })} /><Input label="Mobile number" type="tel" pattern="(\+?88)?01[3-9][0-9]{8}" title="An 11-digit Bangladeshi mobile number" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} /><Field label="Email"><span className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-sm"><span className="break-all">{user.email || "No email"}</span>{user.email && (user.email_verified ? <Badge tone="green">Verified</Badge> : <button type="button" disabled={busy} className="font-semibold text-brand-orange-dark hover:underline" onClick={() => run(() => post("/auth/email/resend-verification", { email: user.email }), "Check your email for the link")}>Verify email</button>)}</span></Field><Button type="submit" busy={busy}>Save</Button></form></Card>
    <div className="space-y-6">{user.email && <Card title="Emails"><Toggle label="Offers and reminders" hint="Coupons, unfinished checkouts and review requests. Emails about your orders always come." checked={user.offers !== false} disabled={busy} onChange={(offers) => run(async () => { await put("/me/offers", { offers }); await reload(); }, offers ? "You'll get offers by email" : "No more offers by email")} /></Card>}<Card title="Password"><form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); if (await run(() => { if (!strong(pw.new_password)) throw new Error("Use at least 8 characters with a capital letter, a small letter and a number"); return put("/auth/password", pw); }, "Password changed. Please sign in again.")) out(); }}><Password label="Current password" autoComplete="current-password" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} /><Password label="New password" autoComplete="new-password" value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} /><p className="text-xs text-slate-600">You&apos;ll be signed out on every device. No password yet? Use <Link href="/forgot-password" className="underline">reset password</Link>.</p><Button type="submit" variant="navy" busy={busy}>Change password</Button></form></Card>
      <Card title="Signed-in devices" action={<button type="button" className="text-sm font-semibold text-red-700 hover:underline" onClick={async () => { if (await run(() => post("/auth/logout-all"), "Signed out everywhere")) out(); }}>Sign out everywhere</button>}><Load of={s} rows={2}>{(d) => <ul className="divide-y divide-slate-100">{d.sessions.map((x) => <li key={x.id} className="flex items-center justify-between gap-3 py-3 text-sm first:pt-0 last:pb-0"><span>Signed in {dateTime(x.created_at)}</span><Button size="sm" variant="ghost" disabled={busy} onClick={async () => { if (await run(() => del(`/auth/sessions/${x.id}`), "Device signed out")) s.reload(); }}>Sign out</Button></li>)}</ul>}</Load></Card></div></div></>;
}
