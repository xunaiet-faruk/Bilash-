"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { CircleCheckBig, Clock } from "lucide-react";
import { STAFF, homeFor, useAuth } from "../providers";
import { Button, Card, Input, Loading, Textarea, useAction } from "../ui";
import { post } from "@/app/lib/api";

// Apply is the vendor and reseller application form.
export default function Apply({ kind }) {
  const vendor = kind === "vendor";
  const { user, ready, reload } = useAuth();
  const path = usePathname();
  const [busy, run] = useAction();
  const [v, setV] = useState({ store_name: "", description: "", phone: null, address: "", facebook_url: "" });
  const on = (k) => ({ value: v[k] ?? user?.phone ?? "", onChange: (e) => setV({ ...v, [k]: e.target.value }) });
  if (!ready) return <Card><Loading rows={4} /></Card>;
  if (!user) return <Card><h2 className="text-lg font-semibold">Start with an account</h2><p className="mt-1.5 text-sm text-slate-600">Create a free account first, then come back here to apply.</p><div className="mt-5 flex flex-wrap gap-3"><Button href={`/register?next=${path}`}>Create account</Button><Button href={`/login?next=${path}`} variant="outline">Sign in</Button></div></Card>;
  const mine = user[kind];
  if ((vendor && ["SELLER", "VENDOR"].includes(user.role)) || (!vendor && user.role === "RESELLER")) return <Card><CircleCheckBig className="h-8 w-8 text-brand-teal-dark" /><h2 className="mt-3 text-lg font-semibold">You&apos;re already in</h2><Button href={homeFor(user)} className="mt-5">Open my dashboard</Button></Card>;
  if (STAFF.includes(user.role) || user.role !== "CUSTOMER") return <Card><p className="text-sm text-slate-600">Please use a separate customer account to apply.</p></Card>;
  if (mine && mine.status !== "REJECTED") return <Card><Clock className="h-8 w-8 text-amber-600" /><h2 className="mt-3 text-lg font-semibold">We&apos;re reviewing your application</h2><p className="mt-1.5 text-sm leading-relaxed text-slate-600">We&apos;ll send you a notification when it is decided. Verifying your identity now makes your first withdrawal faster.</p><Button href="/account/verify" variant="outline" className="mt-5">Verify my identity</Button></Card>;
  return (
    <Card title={vendor ? "Apply to sell" : "Apply to resell"}>
      {mine?.status === "REJECTED" && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">Your last application was not approved.{mine.reason && ` ${mine.reason}`} You can apply again.</p>}
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(async () => { await post(`/${kind}/apply`, { ...v, phone: v.phone ?? user.phone ?? "" }); await reload(); }, "Application sent"); }}>
        <Input label="Store name" required minLength={3} maxLength={100} {...on("store_name")} />
        <Input label="Mobile number" type="tel" required pattern="(\+?88)?01[3-9][0-9]{8}" title="An 11-digit Bangladeshi mobile number" {...on("phone")} />
        <Textarea label={vendor ? "What will you sell?" : "How will you sell?"} rows={3} maxLength={1000} {...on("description")} />
        {vendor ? <Input label="Pickup address" required {...on("address")} /> : <Input label="Facebook page (optional)" type="url" placeholder="https://facebook.com/…" {...on("facebook_url")} />}
        <Button type="submit" size="lg" busy={busy} className="w-full">Send application</Button>
      </form>
    </Card>
  );
}
