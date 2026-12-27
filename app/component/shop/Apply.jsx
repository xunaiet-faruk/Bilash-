"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CircleCheckBig, Clock } from "lucide-react";
import { STAFF, homeFor, useAuth } from "../providers";
import { Button, Card, Input, Loading, Textarea, useAction } from "../ui";
import { post } from "@/app/lib/api";
import { PARTNER_TERMS, docPath } from "@/app/lib/partners";

const Open = ({ kind, doc, children }) => <Link href={docPath(kind, doc)} target="_blank" className="font-semibold text-brand-orange-dark underline">{children}</Link>;

// Apply is the vendor and reseller application form.
export default function Apply({ kind }) {
  const vendor = kind === "vendor";
  const { user, ready, reload } = useAuth();
  const path = usePathname();
  const [busy, run] = useAction();
  const [v, setV] = useState({ store_name: "", description: "", phone: null, address: "", trade_license: "", facebook_url: "" });
  const [accept, setAccept] = useState(false);
  const on = (k) => ({ value: v[k] ?? user?.phone ?? "", onChange: (e) => setV({ ...v, [k]: e.target.value }) });
  if (!ready) return <Card><Loading rows={4} /></Card>;
  if (!user) return <Card><h2 className="text-lg font-semibold">Start with an account</h2><p className="mt-1.5 text-sm text-slate-600">Create a free account first, then come back here to apply.</p><div className="mt-5 flex flex-wrap gap-3"><Button href={`/register?next=${path}`}>Create account</Button><Button href={`/login?next=${path}`} variant="outline">Sign in</Button></div></Card>;
  const mine = user[kind];
  if ((vendor && ["SELLER", "VENDOR"].includes(user.role)) || (!vendor && user.role === "RESELLER")) return <Card><CircleCheckBig className="h-8 w-8 text-brand-teal-dark" /><h2 className="mt-3 text-lg font-semibold">You&apos;re already in</h2><Button href={homeFor(user)} className="mt-5">Open my dashboard</Button></Card>;
  if (STAFF.includes(user.role) || user.role !== "CUSTOMER") return <Card><p className="text-sm text-slate-600">Please use a separate customer account to apply.</p></Card>;
  if (user[vendor ? "reseller" : "vendor"] && user[vendor ? "reseller" : "vendor"].status !== "REJECTED") return <Card><p className="text-sm leading-relaxed text-slate-600">This account already has a {vendor ? "reseller" : "vendor"} application. Please use a separate account to apply here.</p></Card>;
  if (mine && mine.status !== "REJECTED") return <Card><Clock className="h-8 w-8 text-amber-600" /><h2 className="mt-3 text-lg font-semibold">We&apos;re reviewing your application</h2><p className="mt-1.5 text-sm leading-relaxed text-slate-600">We&apos;ll send you a notification when it is decided. Verifying your identity now makes your first withdrawal faster.</p><div className="mt-5 flex flex-wrap gap-3"><Button href="/account/verify" variant="outline">Verify my identity</Button><Button href={docPath(kind, "guide")} variant="ghost">What happens after approval</Button></div></Card>;
  return (
    <Card title={vendor ? "Apply to sell" : "Apply to resell"}>
      {mine?.status === "REJECTED" && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">Your last application was not approved.{mine.reason && ` ${mine.reason}`} You can apply again.</p>}
      <p className="mb-4 text-sm text-slate-600">First check <Open kind={kind} doc="requirements">what you need to apply</Open>.</p>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(async () => { await post(`/${kind}/apply`, { ...v, phone: v.phone ?? user.phone ?? "", accept_terms: accept, terms_version: PARTNER_TERMS }); await reload(); window.scrollTo({ top: 0 }); }, "Application sent"); }}>
        <Input label="Store name" required minLength={3} maxLength={100} {...on("store_name")} />
        <Input label="Mobile number" type="tel" required pattern="(\+?88)?01[3-9][0-9]{8}" title="An 11-digit Bangladeshi mobile number" {...on("phone")} />
        <Textarea label={vendor ? "What will you sell?" : "How will you sell?"} rows={3} required minLength={10} maxLength={1000} {...on("description")} />
        {vendor ? <><Input label="Pickup address" required minLength={5} maxLength={500} {...on("address")} /><Input label="Trade licence number (optional)" maxLength={100} {...on("trade_license")} /></> : <Input label="Facebook page (optional)" type="url" placeholder="https://facebook.com/…" {...on("facebook_url")} />}
        <label className="flex items-start gap-3 text-sm leading-relaxed text-slate-700"><input type="checkbox" required checked={accept} onChange={(e) => setAccept(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-brand-orange-dark" /><span>I am 18 or older. I have read and accept the <Open kind={kind} doc="terms">{kind} terms</Open> and the <Open kind={kind} doc="privacy">privacy policy</Open>.</span></label>
        <Button type="submit" size="lg" busy={busy} className="w-full">Send application</Button>
      </form>
    </Card>
  );
}
