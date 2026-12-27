"use client";
import { useState } from "react";
import { Button, Card, Input, Status, useAction } from "../ui";
import { History, Progress } from "./Timeline";
import { api } from "@/app/lib/api";
import { date } from "@/app/lib/format";

export default function Track() {
  const [v, setV] = useState({ order: "", phone: "" });
  const [r, setR] = useState(null);
  const [busy, run] = useAction();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl">Track an order</h1><p className="mt-2 text-slate-600">Enter the order number and the mobile number used for delivery.</p>
      <Card className="mt-7"><form className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); setR(null); run(async () => { try { setR(await api(`/track?${new URLSearchParams(v)}`)); } catch (x) { throw x.status === 404 ? new Error("No order matches that number and phone") : x; } }); }}><Input label="Order number" required value={v.order} onChange={(e) => setV({ ...v, order: e.target.value })} /><Input label="Mobile number" type="tel" required value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} /><Button type="submit" busy={busy}>Track</Button></form></Card>
      {r && <div className="mt-6 space-y-6" aria-live="polite"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">{r.order_number}</h2><p className="text-sm text-slate-600">Placed {date(r.created_at)}</p></div><Status value={r.status} /></div>
        {r.parcels?.map((p) => <Card key={p.number} title={`Parcel ${p.number}`} action={<Status value={p.status} />}><Progress status={p.status} />{p.tracking && <p className="mt-5 text-sm text-slate-600">{p.courier}: <b className="text-slate-900">{p.tracking}</b></p>}</Card>)}
        <Card title="Updates"><History items={r.history} /></Card></div>}
    </div>
  );
}
