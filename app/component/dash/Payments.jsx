"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, CircleCheckBig, Pencil, Plus, Trash2 } from "lucide-react";
import { useAuth } from "../providers";
import { Badge, Button, Card, Input, List, Load, Modal, PageHead, Status, Textarea, Toggle, useAction, useApi, useConfirm } from "../ui";
import { useEvery } from "./Shared";
import { dateTime, taka } from "@/app/lib/format";
import { api, del, post, put } from "@/app/lib/api";

const OWNER = ["SUPER_ADMIN", "ADMIN"], FIN = [...OWNER, "ADMIN_FINANCE", "FINANCE_MANAGER"];
const blank = { name: "", hint: "", account_number: "", account_name: "", instructions: "", is_active: true };

/* ── Methods shown at checkout ────────────────────────────────────────── */

function MethodForm({ m, onClose, onDone }) {
  const [v, setV] = useState(m);
  const [busy, run] = useAction();
  const manual = m.kind !== "BUILTIN";
  const on = (k) => ({ value: v[k], onChange: (e) => setV({ ...v, [k]: e.target.value }) });
  const save = async (e) => {
    e.preventDefault();
    if (await run(() => (m.code ? put(`/admin/payment-methods/${m.code}`, v) : post("/admin/payment-methods", v)), "Saved")) { onClose(); onDone(); }
  };
  return (
    <form className="space-y-4" onSubmit={save}>
      <Input label="Name customers see" required minLength={2} maxLength={60} placeholder="Such as bKash Send Money" {...on("name")} />
      <Input label="Short text under the name" maxLength={160} {...on("hint")} />
      {manual && <>
        <div className="grid gap-4 sm:grid-cols-2"><Input label="Send money to (number or account)" required minLength={5} maxLength={60} {...on("account_number")} /><Input label="Account name (optional)" maxLength={100} {...on("account_name")} /></div>
        <Textarea label="How to pay" rows={4} maxLength={1000} placeholder="Open bKash, choose Send Money, enter the number and the exact total, then copy the transaction ID." {...on("instructions")} />
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Check the number twice. Customers send their money straight to it.</p>
      </>}
      <Toggle label="Show at checkout" checked={v.is_active} onChange={(x) => setV({ ...v, is_active: x })} />
      <Button type="submit" busy={busy} className="w-full">Save</Button>
    </form>
  );
}

export function PaymentMethods() {
  const r = useApi("/admin/payment-methods");
  const { user } = useAuth();
  const can = OWNER.includes(user.role);
  const [edit, setEdit] = useState(null);
  const [busy, run] = useAction();
  const [dialog, ask] = useConfirm();
  const go = async (f, m) => { if (await run(f, m)) await r.reload(); };
  const move = (list, i, by) => { const c = list.map((m) => m.code); [c[i], c[i + by]] = [c[i + by], c[i]]; go(() => post("/admin/payment-methods/order", { codes: c })); };
  const remove = async (m) => { if (await ask({ title: `Remove ${m.name}?`, text: "Customers can no longer choose it. Orders already placed with it keep working.", action: "Remove", danger: true })) go(() => del(`/admin/payment-methods/${m.code}`), "Removed"); };
  return <><PageHead title="Payment methods" text="What customers can choose at checkout, in this order. Changes can take a minute to show.">{can && <Button onClick={() => setEdit(blank)}><Plus className="h-4 w-4" />Add method</Button>}</PageHead>{dialog}
    {!can && <p className="mb-5 rounded-2xl bg-slate-100 p-4 text-sm text-slate-700">Only an Admin or Super admin can change these.</p>}
    <Load of={r}>{(list) => <ul className="space-y-3">{list.map((m, i) => (
      <li key={m.code}><Card>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
          <div className="min-w-0 flex-1 basis-64">
            <p className="flex flex-wrap items-center gap-2 font-semibold">{m.name}{m.kind === "MANUAL" ? <Badge tone="blue">Checked by staff</Badge> : <Badge>Built in</Badge>}{!m.ready && <Badge tone="amber">Not connected</Badge>}</p>
            <p className="mt-0.5 text-sm text-slate-600">{m.ready ? m.hint : "Customers can't see this until SSLCommerz is connected on the server."}</p>
            {m.account_number && <p className="mt-1 text-sm">Money goes to <b>{m.account_number}</b>{m.account_name && `, ${m.account_name}`}</p>}
            {m.code === "WALLET" && !m.is_active && <p className="mt-1 text-sm text-amber-800">Refunds are paid to the wallet, so customers can&apos;t spend them while this is off.</p>}
          </div>
          {can && <div className="flex items-center gap-1">
            <Toggle checked={m.is_active} label={m.is_active ? "On" : "Off"} disabled={busy} onChange={(x) => go(() => put(`/admin/payment-methods/${m.code}`, { ...m, is_active: x }), x ? `${m.name} is on` : `${m.name} is off`)} />
            <span className="ml-3 flex">
              <Icon label={`Move ${m.name} up`} disabled={busy || i === 0} onClick={() => move(list, i, -1)}><ArrowUp className="h-4 w-4" /></Icon>
              <Icon label={`Move ${m.name} down`} disabled={busy || i === list.length - 1} onClick={() => move(list, i, 1)}><ArrowDown className="h-4 w-4" /></Icon>
              <Icon label={`Edit ${m.name}`} onClick={() => setEdit(m)}><Pencil className="h-4 w-4" /></Icon>
              {m.kind === "MANUAL" && <Icon label={`Remove ${m.name}`} disabled={busy} onClick={() => remove(m)}><Trash2 className="h-4 w-4 text-red-700" /></Icon>}
            </span>
          </div>}
        </div>
      </Card></li>
    ))}</ul>}</Load>
    <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.code ? `Edit ${edit.name}` : "Add a payment method"}>{edit && <MethodForm m={edit} onClose={() => setEdit(null)} onDone={r.reload} />}</Modal></>;
}
const Icon = ({ label, children, ...p }) => <button type="button" aria-label={label} title={label} className="grid h-9 w-9 place-items-center rounded-full text-slate-600 hover:bg-slate-100 disabled:opacity-30" {...p}>{children}</button>;

/* ── Payments customers say they sent ─────────────────────────────────── */

export function PaymentChecks() {
  const list = useRef(null);
  const { user } = useAuth();
  const can = FIN.includes(user.role);
  const [at, setAt] = useState(null);
  const [busy, run] = useAction();
  const [dialog, ask] = useConfirm();
  useEvery(15, () => { if (!at) list.current?.(); });
  const send = async (b, m) => { if (await run(() => put(`/admin/payments/${at.id}`, { reference: at.reference, ...b }), m)) setAt(null); list.current?.(); };
  const missing = async () => { const note = await ask({ title: "Payment not found?", text: "The customer is told and can send the details again.", reason: "What should they fix?", action: "Tell the customer", danger: true }); if (note) send({ received: false, note }, "The customer has been told"); };
  return <><PageHead title="Payments to check" text="Match each transaction ID with your bKash, Nagad or bank account before you confirm it." />{dialog}
    <List reloadRef={list} path="/admin/payments" search="Order, transaction or name" tabs={[["", "Waiting"], ["DONE", "Confirmed"]]} onRow={setAt} empty={{ icon: CircleCheckBig, title: "No payments to check" }} columns={[
      ["Order", (p) => <><Link href={`/admin/dashboard/orders/${p.order_id}`} className="font-semibold hover:text-brand-orange-dark">{p.order_number}</Link><span className="block text-xs text-slate-500">{p.customer}</span></>],
      ["Amount", (p) => <b>{taka(p.amount)}</b>],
      ["Transaction ID", (p) => <><span className="break-all font-mono text-[0.8125rem]">{p.reference}</span><span className="block text-xs text-slate-500">from {p.sender}</span></>],
      ["Method", (p) => <>{p.method}<span className="block text-xs text-slate-500">{dateTime(p.reviewed_at && p.status !== "PENDING" && p.status !== "CANCELLED" ? p.reviewed_at : p.submitted_at)}</span></>],
      ["", (p) => ["PENDING", "CANCELLED"].includes(p.status) ? can ? <Button size="sm" variant="navy" onClick={() => setAt(p)}>Check</Button> : <Badge tone="amber">Waiting</Badge> : <Status value={p.status} />],
    ]} />
    <Modal open={!!at} onClose={() => setAt(null)} title="Check payment">{at && <div className="text-sm"><p className="text-3xl font-bold">{taka(at.amount)}</p>
      <dl className="mt-4 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4">{[["Transaction ID", at.reference], ["Sent from", at.sender], ["Method", at.method], ["Your account", at.number], ["Order", at.order_number], ["Customer", `${at.customer}${at.phone ? `, ${at.phone}` : ""}`]].map(([a, b]) => <div key={a} className="min-w-0"><dt className="text-xs text-slate-600">{a}</dt><dd className="break-all font-semibold">{b}</dd></div>)}</dl>
      {at.order_status === "CANCELLED" && at.status === "CANCELLED" && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-amber-900">This order was cancelled before the payment was checked. If the money arrived, confirming adds it to the customer&apos;s wallet.</p>}
      {["PENDING", "CANCELLED"].includes(at.status) ? can && <><p className="mt-4 text-slate-600">Confirm only when this exact amount is in your account. The stores start packing straight away.</p><div className="mt-6 flex flex-wrap justify-between gap-2"><Button variant="ghost" className="text-red-700" disabled={busy} onClick={missing}>Not found</Button><Button busy={busy} onClick={() => send({ received: true }, "Payment confirmed")}>Money received</Button></div></> : <p className="mt-4 text-slate-600">Confirmed by {at.reviewed_by || "staff"}, {dateTime(at.reviewed_at)}</p>}
    </div>}</Modal></>;
}
