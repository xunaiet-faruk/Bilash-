/* eslint-disable @next/next/no-img-element -- private previews are blob: URLs, which next/image can't load */
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Bell, LifeBuoy, MessageSquareWarning, Send, ShieldCheck, Upload, Wallet as WalletIcon } from "lucide-react";
import { useAuth } from "../providers";
import { Button, Card, Empty, Field, ImageInput, Input, List, Load, Modal, PageHead, Pager, Select, Status, Table, Textarea, Thumb, cx, useAction, useApi, useConfirm } from "../ui";
import { Stat } from "./charts";
import { METHOD, date, dateTime, human, taka } from "@/app/lib/format";
import { api, post, privateImage, put, uploadImage } from "@/app/lib/api";

/* ── Wallet ───────────────────────────────────────────────────────────── */

export function Wallet({ title = "Wallet", text = "Refunds and credit you can spend here or withdraw.", seller }) {
  const [page, setPage] = useState(1);
  const w = useApi(`/wallet?page=${page}`);
  const { user } = useAuth();
  const checked = !seller || user.kyc_status === "VERIFIED";
  const [open, setOpen] = useState(false);
  const [busy, run] = useAction();
  const [v, setV] = useState({ amount: "", method: "BKASH", number: "", account_name: "", bank_name: "", branch: "" });
  const on = (k) => ({ value: v[k], onChange: (e) => setV({ ...v, [k]: e.target.value }) });
  return (
    <><PageHead title={title} text={text}><Button disabled={!checked || !w.data || w.data.balance.available < w.data.minimum} onClick={() => setOpen(true)}>Withdraw</Button></PageHead>
      {!checked && <p className="mb-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">{user.kyc_status === "PENDING" ? "We're checking your identity. You can withdraw once it's done." : <>Finish the identity check before your first withdrawal. <Link href="verify" className="font-semibold underline">Start now</Link></>}</p>}
      <Load of={w}>{(d) => <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"><Stat label="Available" value={taka(d.balance.available)} note={`Smallest withdrawal ${taka(d.minimum)}`} />{seller && <Stat label="On hold" value={taka(d.balance.pending)} note="Released after the return window" />}{seller && <Stat label="Earned so far" value={taka(d.balance.earned)} />}<Stat label="Withdrawn" value={taka(d.balance.withdrawn)} /></div>
        {d.payouts.length > 0 && <Card title="Withdrawals" pad={false}><Table rows={d.payouts} columns={[["Amount", (p) => <b>{taka(p.amount)}</b>], ["Sent to", (p) => `${METHOD[p.method]} ${p.account || ""}`], ["Requested", (p) => date(p.created_at)], ["Status", (p) => <><Status value={p.status} />{(p.bank_reference || p.admin_note) && <span className="mt-1 block text-xs text-slate-600">{p.status === "REJECTED" ? p.admin_note : `Ref ${p.bank_reference}`}</span>}</>]]} /></Card>}
        <Card title="Transactions" pad={false}>{d.transactions.items.length ? <ul className="divide-y divide-slate-100">{d.transactions.items.map((t) => { const plus = t.type === "CREDIT" || (t.type !== "DEBIT" && t.amount > 0); const I = plus ? ArrowDownLeft : ArrowUpRight; return <li key={t.id} className="flex items-center gap-4 px-5 py-3.5"><span className={cx("grid h-9 w-9 shrink-0 place-items-center rounded-full", plus ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600")}><I className="h-4 w-4" /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{t.description || human(t.category)}</p><p className="text-xs text-slate-500">{dateTime(t.created_at)}</p></div><div className="tnum text-right"><p className={cx("text-sm font-semibold", plus && "text-emerald-700")}>{plus ? "+" : "-"}{taka(Math.abs(t.amount))}</p><p className="text-xs text-slate-500">{taka(t.balance_after)}</p></div></li>; })}</ul> : <Empty icon={WalletIcon} title="No transactions yet" text={seller ? "Your earnings show up here after orders are delivered." : "Refunds and withdrawals show up here."} />}<Pager {...d.transactions} onPage={setPage} /></Card>
        <Modal open={open} onClose={() => setOpen(false)} title="Withdraw money"><form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); if (await run(() => post("/wallet/withdraw", { ...v, amount: Number(v.amount) }), "Withdrawal requested")) { setOpen(false); setV({ ...v, amount: "" }); w.reload(); } }}>
          <Input label="Amount (৳)" type="number" required min={d.minimum} max={d.balance.available} step="0.01" hint={`You can withdraw up to ${taka(d.balance.available)}`} {...on("amount")} />
          <Select label="Send to" {...on("method")}><option value="BKASH">bKash</option><option value="NAGAD">Nagad</option><option value="BANK">Bank account</option></Select>
          {v.method === "BANK" && <div className="grid gap-4 sm:grid-cols-2"><Input label="Account name" required {...on("account_name")} /><Input label="Bank" required {...on("bank_name")} /><Input label="Branch" {...on("branch")} /></div>}
          <Input label={v.method === "BANK" ? "Account number" : "Mobile wallet number"} required inputMode="numeric" {...on("number")} />
          <p className="text-xs text-slate-600">The amount leaves your balance now. If we can&apos;t send it, it comes back with a reason.</p><Button type="submit" busy={busy} className="w-full">Request withdrawal</Button></form></Modal>
      </div>}</Load></>
  );
}

/* ── Notifications ────────────────────────────────────────────────────── */

export function Notifications() {
  const { reload: me } = useAuth();
  const [page, setPage] = useState(1);
  const n = useApi(`/notifications?page=${page}`);
  const [busy, run] = useAction();
  return (
    <><PageHead title="Notifications">{n.data?.unread > 0 && <Button variant="outline" size="sm" busy={busy} onClick={async () => { if (await run(() => put("/notifications/read"))) { n.reload(); me(); } }}>Mark all as read</Button>}</PageHead>
      <Card pad={false}><Load of={n}>{(d) => d.list.items.length ? <><ul className="divide-y divide-slate-100">{d.list.items.map((x) => <li key={x.id} className={cx("flex gap-4 px-5 py-4", !x.is_read && "bg-orange-50/50")}><span className={cx("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", x.is_read ? "bg-slate-200" : "bg-brand-orange")}><span className="sr-only">{x.is_read ? "Read" : "New"}</span></span><div className="min-w-0"><p className="text-sm font-semibold">{x.title}</p><p className="mt-0.5 whitespace-pre-line text-sm text-slate-600">{x.body}</p><p className="mt-1 text-xs text-slate-500">{dateTime(x.created_at)}</p></div></li>)}</ul><Pager {...d.list} onPage={setPage} /></> : <Empty icon={Bell} title="No notifications yet" text="Order updates and messages will show up here." />}</Load></Card></>
  );
}

/* ── Conversations ────────────────────────────────────────────────────── */

export function Thread({ messages, send, closed, who }) {
  const [text, setText] = useState("");
  const [busy, run] = useAction();
  const end = useRef(null);
  useEffect(() => { end.current?.scrollTo(0, end.current.scrollHeight); }, [messages.length]);
  return (
    <Card title="Conversation" pad={false}><div ref={end} className="max-h-[28.75rem] space-y-4 overflow-y-auto p-5" aria-live="polite">{messages.length ? messages.map((m, i) => <div key={i} className={cx("flex", m.mine && "justify-end")}><div className={cx("max-w-[85%] rounded-2xl px-4 py-2.5 text-sm", m.mine ? "rounded-br-md bg-brand-navy text-white" : "rounded-bl-md bg-slate-100")}><p className={cx("text-xs font-semibold", m.mine ? "text-slate-300" : "text-slate-600")}>{m.mine ? "You" : who(m)}</p><p className="mt-0.5 whitespace-pre-wrap break-words leading-relaxed">{m.body}</p><p className={cx("mt-1 text-[0.6875rem]", m.mine ? "text-slate-300" : "text-slate-500")}>{dateTime(m.at)}</p></div></div>) : <p className="py-6 text-center text-sm text-slate-600">No messages yet.</p>}</div>
      {closed ? <p className="border-t border-slate-100 px-5 py-4 text-sm text-slate-600">{closed}</p> : <form className="flex items-end gap-2 border-t border-slate-100 p-4" onSubmit={async (e) => { e.preventDefault(); if (text.trim() && await run(() => send(text))) setText(""); }}><Textarea aria-label="Message" rows={2} required maxLength={5000} placeholder="Write a message" value={text} onChange={(e) => setText(e.target.value)} wrap="flex-1" /><Button type="submit" size="icon" busy={busy} aria-label="Send" className="h-11 w-11">{!busy && <Send className="h-4 w-4" />}</Button></form>}</Card>
  );
}

export function Tickets({ base }) {
  const [open, setOpen] = useState(false);
  const [busy, run] = useAction();
  const [v, setV] = useState({ subject: "", category: "ORDER", message: "" });
  const list = useRef(null);
  const on = (k) => ({ value: v[k], onChange: (e) => setV({ ...v, [k]: e.target.value }) });
  return (
    <><PageHead title="Support" text="Ask us anything. We reply here and send you a notification."><Button onClick={() => setOpen(true)}>New request</Button></PageHead>
      <List reloadRef={list} path="/tickets" empty={{ icon: LifeBuoy, title: "No requests yet", text: "Start one and our team will get back to you." }} columns={[["Subject", (t) => <Link href={`${base}/support/${t.id}`} className="font-semibold hover:text-brand-orange-dark">{t.subject}</Link>], ["Topic", (t) => human(t.category)], ["Updated", (t) => dateTime(t.updated_at || t.created_at)], ["Status", (t) => <Status value={t.status} />]]} />
      <Modal open={open} onClose={() => setOpen(false)} title="New support request"><form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); if (await run(() => post("/tickets", v), "Request sent")) { setOpen(false); setV({ subject: "", category: "ORDER", message: "" }); list.current?.(); } }}><Select label="Topic" {...on("category")}>{["ORDER", "PAYMENT", "RETURN", "ACCOUNT", "GENERAL"].map((c) => <option key={c} value={c}>{human(c)}</option>)}</Select><Input label="Subject" required maxLength={200} {...on("subject")} /><Textarea label="How can we help?" hint="Add the order number if it is about an order." required maxLength={5000} rows={5} {...on("message")} /><Button type="submit" busy={busy} className="w-full">Send request</Button></form></Modal></>
  );
}

// Every few seconds, while the page is visible, so a conversation stays live.
export function useEvery(seconds, fn) {
  const latest = useRef(fn);
  useEffect(() => { latest.current = fn; });
  useEffect(() => { if (!seconds) return; const t = setInterval(() => { if (!document.hidden) latest.current?.(); }, seconds * 1000); return () => clearInterval(t); }, [seconds]);
}

export function Ticket({ id, staff }) {
  const t = useApi(`/tickets/${id}`);
  useEvery(5, () => { if (t.data) api(`/tickets/${id}`).then(t.setData, () => {}); });
  const [busy, run] = useAction();
  return <Load of={t}>{(d) => <><PageHead title={d.subject} text={`${human(d.category)}, opened ${dateTime(d.created_at)}`}><Status value={d.status} />{staff && d.status !== "CLOSED" && <Button size="sm" variant="outline" busy={busy} onClick={async () => { if (await run(() => put(`/admin/tickets/${id}/close`), "Request closed")) t.reload(); }}>Close request</Button>}</PageHead>
    <div className={staff ? "grid gap-6 lg:grid-cols-[minmax(0,1fr)_17.5rem]" : ""}><Thread messages={d.messages || []} who={(m) => (m.staff ? "Support" : d.customer)} send={async (message) => t.setData(await post(`/tickets/${id}/messages`, { message }))} />{staff && <Card title="Customer" className="self-start"><p className="font-semibold">{d.customer}</p><p className="mt-1 break-all text-sm text-slate-600">{d.email}</p><p className="text-sm text-slate-600">{d.phone}</p></Card>}</div></>}</Load>;
}

const OPEN = ["OPEN", "UNDER_REVIEW", "ESCALATED"];
export function Disputes({ base, path = "/disputes", title = "Returns", text, staff }) {
  return <><PageHead title={title} text={text} /><List path={path} tabs={staff && [["OPEN", "Open"], ["UNDER_REVIEW", "Under review"], ["RESOLVED_CUSTOMER", "Refunded"], ["RESOLVED_SELLER", "Closed for seller"], ["", "All"]]} empty={{ icon: MessageSquareWarning, title: "No return requests" }} columns={[["Order", (d) => <Link href={`${base}/${d.id}`} className="font-semibold hover:text-brand-orange-dark">{d.sub_order_number || d.order_number}</Link>], ["Reason", (d) => <span className="line-clamp-2 max-w-xs">{d.reason}</span>], ["Customer", (d) => d.customer], ["Store", (d) => d.store || "–"], ["Amount", (d) => taka(d.subtotal), { right: true }], ["Opened", (d) => date(d.created_at), { nowrap: true }], ["Status", (d) => <Status value={d.status} />]]} /></>;
}

export function Dispute({ id, staff }) {
  const r = useApi(`/disputes/${id}`);
  const [dialog, ask] = useConfirm();
  const [busy, run] = useAction();
  const settle = async (status, o) => { const resolution = o ? await ask(o) : ""; if (resolution === null) return; if (await run(() => put(`/admin/disputes/${id}`, { status, resolution }), "Return request updated")) r.reload(); };
  return <Load of={r}>{(d) => { const open = OPEN.includes(d.status); return <><PageHead title={`Return for ${d.sub_order_number || d.order_number}`} text={`Opened ${dateTime(d.created_at)}`}><Status value={d.status} /></PageHead>{dialog}
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21.25rem]"><div className="space-y-6"><Card title="What went wrong"><p className="whitespace-pre-line text-sm leading-relaxed">{d.reason}</p>{d.photos?.length > 0 && <div className="mt-4 flex flex-wrap gap-3">{d.photos.map((p) => <a key={p} href={p} target="_blank" rel="noopener noreferrer" aria-label="Open photo"><Thumb src={p} className="h-24 w-24" /></a>)}</div>}</Card>
      <Thread messages={d.messages} who={(m) => ({ CUSTOMER: d.customer, SELLER: d.store, ADMIN: "Our team" })[m.from] || "Our team"} closed={!open && "This request is settled."} send={async (message) => r.setData(await post(`/disputes/${id}/messages`, { message }))} /></div>
      <div className="space-y-6">{d.resolution && <Card title="Decision"><p className="whitespace-pre-line text-sm leading-relaxed">{d.resolution}</p></Card>}
        {staff && open && <Card title="Decide"><p className="text-sm leading-relaxed text-slate-600">Refunding returns {taka(d.subtotal)} worth of items, less any coupon discount, restocks them and cancels the store&apos;s held earnings.</p><div className="mt-4 grid gap-2">{d.status === "OPEN" && <Button variant="outline" busy={busy} onClick={() => settle("UNDER_REVIEW")}>Mark as under review</Button>}<Button busy={busy} onClick={() => settle("RESOLVED_CUSTOMER", { title: "Refund the customer?", text: "The refund goes to the customer's wallet straight away. This can't be undone.", reason: "Explain the decision to both sides", action: "Refund" })}>Refund the customer</Button><Button variant="outline" busy={busy} onClick={() => settle("RESOLVED_SELLER", { title: "Close without a refund?", text: "The store keeps its earnings.", reason: "Explain the decision to both sides", action: "Close request" })}>Close without refund</Button></div></Card>}
        <Card title="Items"><ul className="space-y-3">{(d.items || []).map((i, n) => <li key={n} className="flex items-center gap-3 text-sm"><Thumb src={i.image} /><span className="min-w-0 flex-1"><span className="line-clamp-2 font-medium">{i.title}</span><span className="text-xs text-slate-500">Qty {i.quantity}</span></span><b className="font-semibold">{taka(i.total)}</b></li>)}</ul><p className="mt-4 border-t border-slate-100 pt-3 text-sm text-slate-600">{d.customer} · {d.store}</p></Card></div></div></>; }}</Load>;
}

/* ── Identity check ───────────────────────────────────────────────────── */

function PrivateShot({ label, value, onChange }) {
  const [busy, run] = useAction();
  const [src, setSrc] = useState(null);
  return <Field label={label}><span className="relative grid aspect-[8/5] cursor-pointer place-items-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-600 hover:border-brand-orange">{src && value ? <img src={src} alt="" className="h-full w-full object-cover" /> : <span className="flex flex-col items-center gap-2"><Upload className="h-5 w-5" />{busy ? "Uploading" : "Choose photo"}</span>}<input type="file" accept="image/jpeg,image/png,image/webp" className="absolute inset-0 cursor-pointer opacity-0" aria-label={label} disabled={busy} onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const r = await run(() => uploadImage(f, "/kyc/files")); if (r) { setSrc(URL.createObjectURL(f)); onChange(r.id); } }} /></span></Field>;
}

export function Verify() {
  const { user, reload } = useAuth();
  const k = useApi("/kyc");
  const [busy, run] = useAction();
  const [v, setV] = useState({ document_number: "", front: "", back: "", selfie: "" });
  const state = user.kyc_status;
  if (state === "VERIFIED" || state === "PENDING") return <><PageHead title="Identity check" /><Card><div className="flex items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-700"><ShieldCheck className="h-6 w-6" /></span><div><h2 className="font-semibold">{state === "VERIFIED" ? "You're verified" : "We're checking your documents"}</h2><p className="mt-1 text-sm text-slate-600">{state === "VERIFIED" ? "Thank you. There is nothing more to do." : "You'll get a notification when the check is done."}</p></div></div></Card></>;
  return <><PageHead title="Identity check" text="Verify with your National ID. Only the staff who review documents can see these photos." />
    {k.data?.rejection_reason && <p role="alert" className="mb-5 rounded-2xl bg-red-50 p-4 text-sm text-red-700">Please send your documents again. {k.data.rejection_reason}</p>}
    <Card><form className="space-y-5" onSubmit={async (e) => { e.preventDefault(); if (await run(async () => { if (!v.front || !v.back || !v.selfie) throw new Error("Add the front, the back and a selfie"); await post("/kyc", v); }, "Documents sent")) reload(); }}><Input label="NID number" required inputMode="numeric" pattern="\d{10,17}" title="10 to 17 digits" wrap="max-w-sm" value={v.document_number} onChange={(e) => setV({ ...v, document_number: e.target.value })} /><div className="grid gap-4 sm:grid-cols-3">{[["front", "Front of the card"], ["back", "Back of the card"], ["selfie", "Selfie holding the card"]].map(([n, l]) => <PrivateShot key={n} label={l} value={v[n]} onChange={(id) => setV((x) => ({ ...x, [n]: id }))} />)}</div><p className="text-xs text-slate-600">JPG, PNG or WebP, up to 4 MB each. All four corners and the text should be readable.</p><Button type="submit" busy={busy}>Send for review</Button></form></Card></>;
}

export function PrivateImage({ id, label }) {
  const [s, set] = useState({});
  useEffect(() => { let url; let live = true; privateImage(id).then((u) => { url = u; if (live) set({ src: u }); else URL.revokeObjectURL(u); }, (e) => live && set({ error: e.message })); return () => { live = false; if (url) URL.revokeObjectURL(url); }; }, [id]);
  return <figure><figcaption className="mb-1.5 text-xs font-medium text-slate-600">{label}</figcaption>{s.src ? <a href={s.src} target="_blank" rel="noreferrer"><img src={s.src} alt={label} className="aspect-[8/5] w-full rounded-xl border bg-slate-50 object-contain" /></a> : <div className="grid aspect-[8/5] place-items-center rounded-xl bg-slate-100 text-xs text-slate-600">{s.error || "Loading"}</div>}</figure>;
}

/* ── Store profile ────────────────────────────────────────────────────── */

export function StoreForm({ kind }) {
  const s = useApi(`/${kind}/store`);
  const { reload } = useAuth();
  const [busy, run] = useAction();
  const [edit, setEdit] = useState({});
  return <><PageHead title="Store profile" text="This is what customers see on your store page." /><Load of={s}>{(d) => { const v = { ...d, ...edit }; const on = (k) => ({ value: v[k] || "", onChange: (e) => setEdit({ ...edit, [k]: e.target.value }) }); const set = (k) => (x) => setEdit((o) => ({ ...o, [k]: x }));
    return <form className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]" onSubmit={async (e) => { e.preventDefault(); if (await run(() => put(`/${kind}/store`, Object.fromEntries(["store_name", "description", "logo_url", "banner_url", "support_phone", "support_email", "store_address"].map((k) => [k, v[k] || ""]))), "Store saved")) { await s.reload(); reload(); } }}>
      <Card title="Details"><div className="grid gap-5"><Input label="Store name" required minLength={3} maxLength={100} {...on("store_name")} /><Textarea label="About your store" maxLength={2000} {...on("description")} /><div className="grid gap-5 sm:grid-cols-2"><ImageInput label="Logo" value={v.logo_url} onChange={set("logo_url")} hint="Square works best" /><ImageInput label="Banner" wide value={v.banner_url} onChange={set("banner_url")} hint="Wide photo, about 1600 × 400" /></div><div className="grid gap-5 sm:grid-cols-2"><Input label="Support phone" type="tel" {...on("support_phone")} /><Input label="Support email" type="email" {...on("support_email")} /></div>{kind === "vendor" && <Input label="Pickup address" {...on("store_address")} />}<div><Button type="submit" busy={busy}>Save changes</Button></div></div></Card>
      <Card title="Status"><dl className="space-y-3.5 text-sm"><div className="flex justify-between"><dt className="text-slate-600">Account</dt><dd><Status value={d.verification_status || d.status} /></dd></div>{d.commission_rate != null && <div className="flex justify-between"><dt className="text-slate-600">Commission</dt><dd className="font-semibold">{Number(d.commission_rate)}%</dd></div>}<div><dt className="text-slate-600">Store link</dt><dd className="mt-1 break-all"><Link className="font-medium text-brand-orange-dark hover:underline" href={kind === "vendor" ? `/store/${d.store_slug}` : `/reseller/store/${d.store_slug}`}>{kind === "vendor" ? "/store/" : "/reseller/store/"}{d.store_slug}</Link></dd></div></dl></Card></form>; }}</Load></>;
}

export function StaffTickets() {
  const list = useRef(null);
  useEvery(10, () => list.current?.());
  return <><PageHead title="Support" text="Questions from customers, vendors and resellers." /><List reloadRef={list} path="/admin/tickets" tabs={[["OPEN", "Waiting"], ["ANSWERED", "Answered"], ["CLOSED", "Closed"], ["", "All"]]} empty={{ icon: LifeBuoy, title: "No support requests" }} columns={[["Subject", (t) => <Link href={`/admin/dashboard/support/${t.id}`} className="font-semibold hover:text-brand-orange-dark">{t.subject}</Link>], ["From", (t) => <>{t.customer}<span className="block text-xs text-slate-500">{t.role === "SELLER" ? "Vendor" : human(t.role)}</span></>], ["Topic", (t) => human(t.category)], ["Updated", (t) => dateTime(t.updated_at)], ["Status", (t) => <Status value={t.status} />]]} /></>;
}
