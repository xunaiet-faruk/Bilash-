"use client";

import { useRef, useState } from "react";
import { Clock, Mail, MailWarning, RotateCcw, Trash2, Users } from "lucide-react";
import { Button, Card, Input, List, Load, PageHead, Status, Tabs, Textarea, useAction, useApi, useConfirm } from "../ui";
import { Act } from "./Catalog";
import { Stat } from "./charts";
import { dateTime, human, num } from "@/app/lib/format";
import { post } from "@/app/lib/api";
import { useSite } from "../providers";

const blank = { subject: "", body: "", button: "", link: "" };

export default function Emails() {
  const site = useSite();
  const s = useApi("/admin/emails/summary");
  const list = useRef(null);
  const [tab, setTab] = useState("write");
  const [v, setV] = useState(blank);
  const [busy, run] = useAction();
  const [dialog, ask] = useConfirm();
  const on = (k) => ({ value: v[k], onChange: (e) => setV({ ...v, [k]: e.target.value }) });
  return (
    <Load of={s}>{(d) => { const ready = d.ready, st = d.stats; return (
      <>
        <PageHead title="Emails" text="Order emails go out on their own. Write a newsletter here, and see what was sent." />{dialog}
        {!ready && <p role="alert" className="mb-6 rounded-2xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-900"><b className="font-semibold">Email is not set up, so nothing is being sent.</b> Add EMAIL_SMTP_HOST, EMAIL_SMTP_PORT, EMAIL_USERNAME, EMAIL_PASSWORD and EMAIL_FROM to the server settings, then restart it.</p>}
        <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4"><Stat label="Newsletter readers" value={num(st.subscribers)} icon={Users} /><Stat label="Sent in 30 days" value={num(st.sent)} icon={Mail} /><Stat label="Waiting to go" value={num(st.queued)} icon={Clock} /><Stat label="Not sent" value={num(st.failed)} icon={MailWarning} /></div>
        <div className="mb-4"><Tabs value={tab} onChange={setTab} items={[["write", "Write a newsletter"], ["log", "Sent emails"], ["readers", "Readers"]]} /></div>
        {tab === "write" && <div className="grid items-start gap-6 lg:grid-cols-2">
          <Card title="New newsletter"><form className="space-y-4" onSubmit={async (e) => {
            e.preventDefault();
            if (!(await ask({ title: `Send to ${num(st.subscribers)} ${st.subscribers === 1 ? "reader" : "readers"}?`, text: `"${v.subject}". This can't be taken back.`, action: "Send" }))) return;
            const r = await run(() => post("/admin/newsletter", v));
            if (r) { setV(blank); s.reload(); await run(async () => {}, `On its way to ${num(r.sent)} ${r.sent === 1 ? "reader" : "readers"}`); }
          }}><Input label="Subject" required maxLength={150} {...on("subject")} /><Textarea label="Message" required rows={8} maxLength={5000} hint="Leave an empty line to start a new paragraph" {...on("body")} /><div className="grid gap-4 sm:grid-cols-2"><Input label="Button text (optional)" maxLength={40} placeholder="See the offers" required={!!v.link} {...on("button")} /><Input label="Button link" placeholder="/deals" required={!!v.button} {...on("link")} /></div>
            <div className="flex flex-wrap gap-2"><Button type="submit" busy={busy} disabled={!ready || !st.subscribers}>Send newsletter</Button><Button variant="outline" disabled={!ready || busy || !v.subject || !v.body} onClick={() => run(() => post("/admin/newsletter", { ...v, test: true }), "Test sent to your own email")}>Send me a test</Button></div><p className="text-xs text-slate-600">Goes only to people who signed up in the footer. Every newsletter has an unsubscribe link.</p></form></Card>
          <Card title="Preview"><div className="rounded-xl bg-[#f5f6f8] p-4 sm:p-6"><div className="rounded-2xl bg-white p-6"><p className="text-lg font-bold text-brand-orange-dark">{site.site_name}</p><h2 className="mt-4 break-words text-xl font-bold">{v.subject || "Your subject"}</h2><p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-slate-600">{v.body || "Your message appears here."}</p>{v.button && <span className="mt-5 inline-block rounded-full bg-brand-orange-dark px-6 py-3 text-sm font-bold text-white">{v.button}</span>}</div></div></Card>
        </div>}
        {tab === "log" && <List key="log" reloadRef={list} path="/admin/emails" search="Email or subject" tabs={[["", "All"], ["SENT", "Sent"], ["QUEUED", "Waiting"], ["FAILED", "Not sent"]]} empty={{ icon: Mail, title: "No emails yet" }} columns={[["To", (e) => <span className="break-all">{e.email}</span>], ["Subject", (e) => <>{e.subject}<span className="block text-xs text-slate-500">{human(e.kind)}</span></>], ["Status", (e) => <><Status value={e.status} />{e.error && <span className="mt-1 block max-w-72 break-words text-xs text-slate-600">{e.error}</span>}</>], ["Time", (e) => dateTime(e.sent_at || e.created_at), { nowrap: true }], ["", (e) => e.status === "FAILED" && e.error !== "Unsubscribed" && <Act icon={RotateCcw} label={`Send again to ${e.email}`} disabled={busy} onClick={async () => { if (await run(() => post(`/admin/emails/${e.id}/retry`), "It will be sent again")) list.current(); }} />]]} />}
        {tab === "readers" && <List key="readers" reloadRef={list} path="/admin/subscribers" search="Email" empty={{ icon: Users, title: "Nobody has signed up yet", text: "The sign-up box is in the shop's footer." }} columns={[["Email", (e) => <span className="break-all">{e.email}</span>], ["Joined", (e) => dateTime(e.created_at)], ["", (e) => <div className="flex justify-end"><Act icon={Trash2} danger label={`Remove ${e.email}`} disabled={busy} onClick={async () => { if (await ask({ title: `Remove ${e.email}?`, text: "They won't get newsletters unless they sign up again.", action: "Remove", danger: true }) && await run(() => post("/admin/subscribers/remove", { email: e.email }), "Removed")) { list.current(); s.reload(); } }} /></div>]]} />}
      </>); }}</Load>
  );
}
