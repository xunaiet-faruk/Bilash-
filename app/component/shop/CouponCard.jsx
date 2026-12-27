"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, TicketPercent } from "lucide-react";
import { toast } from "sonner";
import { Button, Empty } from "../ui";
import { date, taka } from "@/app/lib/format";

export const couponOffer = (c) => (c.type === "PERCENTAGE" ? `${Number(c.value)}% off${c.cap > 0 ? `, up to ${taka(c.cap)}` : ""}` : c.type === "FLAT" ? `${taka(c.value)} off` : `Free delivery${c.cap > 0 ? `, up to ${taka(c.cap)}` : ""}`);
export const couponTerms = (c) => {
  const t = c.targets || [];
  return [c.min_order > 0 && `Spend ${taka(c.min_order)} or more`, c.applies_to !== "ALL" ? `On ${t.slice(0, 2).join(", ")}${t.length > 2 ? ` and ${t.length - 2} more` : ""}` : c.store && `On items from ${c.store}`, c.audience === "NEW" && "First order only", c.audience === "RULE" && !c.personal && "For returning customers", c.expires_at && `Until ${date(c.expires_at)}`].filter(Boolean);
};

export default function CouponCard({ c, note }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(c.code); setDone(true); toast.success(`${c.code} copied. Enter it at checkout.`); setTimeout(() => setDone(false), 2000); } catch { toast.error("Select the code and copy it"); }
  };
  const store = c.store_slug && (c.store_kind === "RESELLER" ? `/reseller/store/${c.store_slug}` : `/store/${c.store_slug}`);
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-5">
      <div className="flex items-start gap-3.5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-orange-50 text-brand-orange-dark"><TicketPercent className="h-5 w-5" aria-hidden /></span><div className="min-w-0"><h3 className="text-lg font-bold leading-snug text-brand-navy">{couponOffer(c)}</h3><p className="text-sm text-slate-600">{c.name}{store && <>, <Link href={store} className="font-medium underline hover:text-brand-navy">{c.store}</Link></>}</p></div></div>
      <ul className="mt-3 flex-1 space-y-0.5 text-xs text-slate-600">{couponTerms(c).map((t) => <li key={t}>{t}</li>)}</ul>
      {note && <p className="mt-3 text-xs font-medium text-slate-700">{note}</p>}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-dashed border-brand-orange bg-brand-cream py-1.5 pl-4 pr-1.5"><span className="min-w-0 break-all font-mono text-sm font-bold">{c.code}</span><button type="button" onClick={copy} aria-label={`Copy ${c.code}`} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-brand-navy hover:bg-orange-50">{done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{done ? "Copied" : "Copy"}</button></div>
    </article>
  );
}

export function CouponGrid({ items }) {
  if (!items.length) return <Empty icon={TicketPercent} title="No open coupons right now" text="Check today's deals, or look in your account for coupons made for you."><Button href="/account/coupons">My coupons</Button></Empty>;
  return <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((c) => <li key={c.id}><CouponCard c={c} /></li>)}</ul>;
}
