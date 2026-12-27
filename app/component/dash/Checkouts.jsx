"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { BadgeCheck, MessageCircle, Phone, ShoppingCart } from "lucide-react";
import { Badge, Button, Input, List, Modal, PageHead, Select, Textarea, Thumb, useAction } from "../ui";
import { useEvery } from "./Shared";
import { dateTime, options, taka } from "@/app/lib/format";
import { post, put } from "@/app/lib/api";

const WHY = { COD_LIMIT: ["Above COD limit", "red"], COD_BLOCKED: ["Blocked number", "red"], LEFT: ["Left checkout", "amber"], PAYMENT: ["Payment not completed", "red"] };
const STATE = { NEW: ["New", "amber"], CONTACTED: ["Contacted", "blue"], ORDERED: ["Ordered", "green"], LOST: ["Not buying", "slate"] };
const phoneOf = (a) => a.address.recipient_phone || a.phone;
const place = (a) => [a.address.address_line1, a.address.upazila, a.address.district].filter(Boolean).join(", ");

function Detail({ a, done }) {
  const open = ["NEW", "CONTACTED"].includes(a.status);
  const [status, setStatus] = useState(a.status);
  const [note, setNote] = useState(a.note || "");
  const [amount, setAmount] = useState(Math.ceil(a.total));
  const [busy, run] = useAction();
  const phone = phoneOf(a);
  const save = async () => { if (await run(() => put(`/admin/checkouts/${a.id}`, { status, note }), "Saved")) done(); };
  const approve = async () => { if (await run(() => post(`/admin/checkouts/${a.id}/approve`, { amount: Number(amount), note }), "Approved. The customer can place the order now.")) done(); };
  return (
    <div className="space-y-5 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0"><p className="text-base font-semibold">{a.address.recipient_name || a.customer}</p><p className="text-slate-600">{phone || a.email}</p><p className="mt-1 text-slate-600">{place(a) || "No address entered yet"}</p>
          <p className="mt-1 text-xs text-slate-500">{a.delivered} delivered, {a.cancelled} cancelled or returned before</p></div>
        <div className="flex flex-wrap gap-2">{phone && <Button size="sm" variant="outline" href={`tel:${phone}`}><Phone className="h-4 w-4" />Call</Button>}{a.chat_id && <Button size="sm" variant="outline" href={`/admin/dashboard/support/${a.chat_id}`}><MessageCircle className="h-4 w-4" />Open chat</Button>}</div>
      </div>
      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-3">{a.items.map((i, n) => <li key={n} className="flex items-center gap-3 py-2.5"><Thumb src={i.image} className="h-11 w-11" /><div className="min-w-0 flex-1"><p className="truncate font-medium">{i.title}</p><p className="text-xs text-slate-500">{[options(i.attributes), `${i.quantity} × ${taka(i.price)}`].filter(Boolean).join(" · ")}</p></div><b>{taka(i.price * i.quantity)}</b></li>)}<li className="flex justify-between py-3"><span>Total with delivery</span><b className="text-base">{taka(a.total)}</b></li></ul>
      {a.order_id && <p>{a.status === "ORDERED" ? "Finished as" : "Order"} <Link href={`/admin/dashboard/orders/${a.order_id}`} className="font-semibold text-brand-orange-dark hover:underline">{a.order_number}</Link></p>}
      {open && a.reason === "PAYMENT" && <p className="rounded-xl bg-amber-50 p-3 text-amber-900">{a.order_status === "PENDING_PAYMENT" ? "This order is placed but not paid for. The customer can pay from the order page in their account until it is cancelled automatically." : "This order was cancelled because the payment didn't arrive in time. If the customer still wants it, they need to order again."}</p>}
      {a.approved_until && <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-emerald-900"><BadgeCheck className="h-5 w-5 shrink-0" />Cash on delivery approved up to {taka(a.approved_total)} until {dateTime(a.approved_until)}</p>}
      {open ? <>
        <Textarea label="Note for your team" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What did the customer say?" />
        <div className="flex items-end gap-3"><Select wrap="flex-1" label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="NEW">New</option><option value="CONTACTED">Contacted</option><option value="LOST">Not buying</option></Select><Button variant="outline" busy={busy} onClick={save}>Save</Button></div>
        {a.reason === "COD_LIMIT" && !a.approved_until && <form className="rounded-2xl bg-orange-50 p-4" onSubmit={(e) => { e.preventDefault(); approve(); }}><h3 className="font-semibold text-brand-navy">Approve cash on delivery</h3><p className="mt-1 text-slate-700">Do this after you have confirmed the order with the customer. It covers one order for this customer only, for 48 hours. They still press Place order themselves.</p><div className="mt-3 flex items-end gap-3"><Input wrap="flex-1" label="Up to (৳)" type="number" required min={Math.ceil(a.total)} value={amount} onChange={(e) => setAmount(e.target.value)} /><Button type="submit" busy={busy}>Approve COD</Button></div></form>}
      </> : a.note && <p className="rounded-xl bg-slate-50 p-3">{a.note}</p>}
      {a.handled_by && <p className="text-xs text-slate-500">Last handled by {a.handled_by}</p>}
    </div>
  );
}

export default function Checkouts() {
  const list = useRef(null);
  const [at, setAt] = useState(null);
  useEvery(15, () => { if (!at) list.current?.(); });
  return <><PageHead title="Unfinished checkouts" text="Customers who reached checkout but didn't order, or ordered but didn't pay. Call or message them to help. Details are deleted after 90 days." />
    <List reloadRef={list} path="/admin/checkouts" search="Name, phone or email" onRow={setAt} tabs={[["", "To follow up"], ["ORDERED", "Ordered"], ["LOST", "Not buying"]]} columns={[
      ["Customer", (a) => <><button type="button" onClick={(e) => { e.stopPropagation(); setAt(a); }} className="font-semibold hover:text-brand-orange-dark">{a.address.recipient_name || a.customer}</button><span className="block text-xs text-slate-500">{phoneOf(a) || a.email}</span></>],
      ["Products", (a) => <span className="flex items-center gap-2"><Thumb src={a.items[0]?.image} className="h-10 w-10" /><span className="min-w-0"><span className="block max-w-[14rem] truncate">{a.items[0]?.title}</span>{a.items.length > 1 && <span className="text-xs text-slate-500">and {a.items.length - 1} more</span>}</span></span>],
      ["Total", (a) => <b>{taka(a.total)}</b>],
      ["Where they stopped", (a) => <>{a.approved_until ? <Badge tone="green">COD approved</Badge> : <Badge tone={WHY[a.reason][1]}>{WHY[a.reason][0]}</Badge>}<span className="mt-1 block whitespace-nowrap text-xs text-slate-500">{dateTime(a.updated_at)}</span></>],
      ["Status", (a) => <Badge tone={STATE[a.status][1]}>{STATE[a.status][0]}</Badge>],
    ]} empty={{ icon: ShoppingCart, title: "No one is stuck at checkout" }} />
    <Modal open={!!at} onClose={() => setAt(null)} title="Unfinished checkout">{at && <Detail key={at.id} a={at} done={() => { setAt(null); list.current?.(); }} />}</Modal></>;
}
