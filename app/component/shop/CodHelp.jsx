"use client";

import { useState } from "react";
import { BadgeCheck, MessageCircle, Phone, PhoneCall } from "lucide-react";
import { useSite } from "../providers";
import { Button } from "../ui";
import { dateTime, taka } from "@/app/lib/format";
import { askSupport } from "./Chat";

// Shown when an order is too large for cash on delivery. It offers a person instead of an error.
export default function CodHelp({ cod, items }) {
  const site = useSite();
  const [sent, setSent] = useState(false);
  if (cod.approved_until) return (
    <p role="status" className="mt-4 flex animate-rise items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900"><BadgeCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden /><span><b className="font-semibold">Cash on delivery is approved for this order.</b> Place it before {dateTime(cod.approved_until)}.</span></p>
  );
  if (cod.allowed) return null;
  const list = items.map((i) => `${i.title} × ${i.quantity}`).join(", ");
  const message = `Hello, I'd like to order with cash on delivery: ${list}. Total ${taka(cod.total)}. Can you help me finish it?`;
  const phone = site.support_phone?.trim();
  const intl = phone?.replace(/\D/g, "").replace(/^0/, "880");
  const blocked = cod.reason === "COD_BLOCKED";
  return (
    <section role="status" className="mt-4 animate-rise rounded-2xl border border-brand-orange/30 bg-orange-50/70 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-brand-orange-dark shadow-sm"><PhoneCall className="h-5 w-5" aria-hidden /></span>
        <div className="min-w-0"><h3 className="font-semibold text-brand-navy">{blocked ? "Talk to us to use cash on delivery" : "Let's confirm this order together"}</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">{blocked ? "Cash on delivery is off for this mobile number. Message us and we'll look into it." : `Cash on delivery is open up to ${taka(cod.limit)} on your account, and this order is ${taka(cod.total)}. We confirm larger orders with you first. Your cart is saved, so you won't have to start again.`}</p></div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button className="flex-1 whitespace-nowrap" onClick={() => { askSupport(message); setSent(true); }}><MessageCircle className="h-4 w-4" />{sent ? "Open the chat" : "Chat with us"}</Button>
        {phone && <a href={`tel:${phone}`} className={WAY}><Phone className="h-4 w-4" aria-hidden />Call {phone}</a>}
        {phone && <a href={`https://wa.me/${intl}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className={WAY}><MessageCircle className="h-4 w-4" aria-hidden />WhatsApp</a>}
      </div>
      <p className="mt-3 text-xs text-slate-600">{blocked ? "You can also use another payment method." : "Keep this page open. It updates on its own once we approve the order. You can also choose another payment method."}</p>
    </section>
  );
}
const WAY = "press inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-brand-navy hover:border-brand-orange";
