"use client";

import { useState } from "react";
import { Check, Clock, Copy } from "lucide-react";
import { Button, Input, useAction } from "../ui";
import { dateTime, taka } from "@/app/lib/format";
import { post } from "@/app/lib/api";

function CopyButton({ value, label }) {
  const [done, setDone] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* the number can still be selected */ } };
  return <button type="button" onClick={copy} aria-label={`Copy ${label}`} className="press inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 text-xs font-semibold text-brand-navy hover:border-brand-orange">{done ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}{done ? "Copied" : "Copy"}</button>;
}

// Shows where to send the money for an order and collects the transaction ID.
export default function PayByHand({ order: o, onDone }) {
  const m = o.manual;
  const [v, setV] = useState({ reference: "", sender: "" });
  const [busy, run] = useAction();
  const late = o.status === "CANCELLED";
  if (!["PENDING", "CANCELLED"].includes(m.status)) return null;
  if (m.reference) return (
    <section role="status" className="mb-6 flex items-start gap-3 rounded-2xl bg-blue-50 p-5 text-sm text-blue-950"><Clock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden /><div className="min-w-0"><h2 className="text-base font-semibold">We&apos;re checking your payment</h2><p className="mt-1">Transaction <b className="break-all">{m.reference}</b>, sent {dateTime(m.submitted_at)}. {late ? "If the money arrived, we'll add it to your wallet." : "We'll tell you as soon as it's confirmed, and the store starts packing."}</p></div></section>
  );
  const submit = async (e) => { e.preventDefault(); if (await run(() => post(`/orders/${o.id}/payment`, v), "Thank you. We'll check it now.")) onDone(); };
  const form = (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <Input label="Transaction ID" required minLength={6} maxLength={40} autoComplete="off" placeholder="Such as BGH7K2L9QP" value={v.reference} onChange={(e) => setV({ ...v, reference: e.target.value })} />
      <Input label="Number you sent it from" required minLength={4} maxLength={40} placeholder="01XXXXXXXXX" value={v.sender} onChange={(e) => setV({ ...v, sender: e.target.value })} />
      <Button type="submit" busy={busy} className="sm:col-span-2">I&apos;ve sent the money</Button>
    </form>
  );
  if (late) return <details className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 text-sm"><summary className="cursor-pointer font-semibold">Did you already send money for this order?</summary><p className="mb-4 mt-2 text-slate-600">Tell us the transaction ID. Once we find it, we&apos;ll add the money to your wallet. Please don&apos;t send anything new.</p>{form}</details>;
  return (
    <section className="mb-6 rounded-2xl border border-brand-orange/30 bg-orange-50/70 p-5 sm:p-6">
      <h2 className="text-lg font-semibold text-brand-navy">Pay {taka(o.total)} with {m.name}</h2>
      <p className="mt-1 text-sm text-slate-700">Your items are held until {dateTime(m.pay_by)}.</p>
      {m.note && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">We couldn&apos;t find your last payment: {m.note}</p>}
      <ol className="mt-5 space-y-5 text-sm">
        <li><b className="font-semibold">1. Send the exact amount</b>
          <dl className="mt-2 grid gap-3 rounded-xl bg-white p-4 sm:grid-cols-2">{[["Send to", m.number, m.number], ["Amount", taka(o.total), String(o.total)], m.account_name && ["Account name", m.account_name]].filter(Boolean).map(([a, b, c]) => <div key={a}><dt className="text-xs text-slate-600">{a}</dt><dd className="mt-0.5 flex flex-wrap items-center gap-2 text-lg font-bold text-brand-navy"><span className="break-all">{b}</span>{c && <CopyButton value={c} label={a.toLowerCase()} />}</dd></div>)}</dl>
          {m.instructions && <p className="mt-3 whitespace-pre-wrap leading-relaxed text-slate-700">{m.instructions}</p>}</li>
        <li><b className="mb-2 block font-semibold">2. Enter the transaction ID from your payment message</b>{form}</li>
      </ol>
    </section>
  );
}
