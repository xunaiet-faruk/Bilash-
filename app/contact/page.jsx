import { Headset, Mail, Phone } from "lucide-react";
import Doc from "../component/shop/Doc";
import { Button } from "../component/ui";
import { get } from "../lib/server";
export const metadata = { title: "Contact us", alternates: { canonical: "/contact" } };
export default async function Page() {
  const s = (await get("/site"))?.site.settings || {};
  const box = "flex items-center gap-4 rounded-2xl border border-line p-5";
  return <Doc title="Contact us" intro="For anything about an order, sending a request from your account is fastest because we can see the details."><div className="grid gap-4 sm:grid-cols-2">{s.support_phone && <a href={`tel:${s.support_phone}`} className={box}><Phone className="h-6 w-6 text-brand-orange-dark" /><span><span className="block text-sm text-slate-600">Call</span><b>{s.support_phone}</b></span></a>}{s.support_email && <a href={`mailto:${s.support_email}`} className={box}><Mail className="h-6 w-6 text-brand-orange-dark" /><span className="min-w-0"><span className="block text-sm text-slate-600">Email</span><b className="break-all">{s.support_email}</b></span></a>}</div><Button href="/account/support" size="lg"><Headset className="h-5 w-5" />Send a request</Button></Doc>;
}
