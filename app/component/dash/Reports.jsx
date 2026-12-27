"use client";

import { useState } from "react";
import { BadgePercent, Banknote, Download, PackageX, Receipt, Share2, Users } from "lucide-react";
import { Button, Card, Input, Load, PageHead, Table, Tabs, useAction, useApi } from "../ui";
import { Bars, Stat, Trend } from "./charts";
import { date, human, num, taka } from "@/app/lib/format";
import { api } from "@/app/lib/api";
import { SOURCES } from "@/app/lib/links";

const day = (back) => new Date(Date.now() - back * 864e5).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
const month = () => `${day(0).slice(0, 8)}01`;
const RANGE = [["7", "7 days", () => [day(6), day(0)]], ["30", "30 days", () => [day(29), day(0)]], ["month", "This month", () => [month(), day(0)]], ["90", "90 days", () => [day(89), day(0)]], ["365", "12 months", () => [day(364), day(0)]]];
// A cell that starts like a formula would run when a spreadsheet opens the file.
const safe = (v) => (typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : v);

export default function Reports({ kind }) {
  const [at, setAt] = useState("30");
  const [[from, to], setRange] = useState(() => RANGE[1][2]());
  const [busy, run] = useAction();
  const [note, setNote] = useState("");
  const ok = from && to && from <= to;
  const r = useApi(ok ? `/${kind}/reports?from=${from}&to=${to}` : null);
  const earn = { admin: "Commission", vendor: "Your earnings", reseller: "Your profit" }[kind];
  const save = () => run(async () => {
    const [d, Papa] = await Promise.all([api(`/${kind}/reports/orders?from=${from}&to=${to}`), import("papaparse")]);
    setNote("");
    if (!d.rows.length) throw new Error("There are no orders in this period");
    const rows = d.rows.map((x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [human(k), safe(v)])));
    const url = URL.createObjectURL(new Blob(["\ufeff", Papa.default.unparse(rows)], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `orders-${from}-to-${to}.csv` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (d.more) setNote(`The file has the latest ${num(d.rows.length)} rows. Choose a shorter period for the rest.`);
  });
  const range = (k, v) => { setAt(""); setRange(k === "from" ? [v, to] : [from, v]); };
  const text = `${date(from)} to ${date(to)}`;
  return (
    <>
      <PageHead title="Reports" text="Sales for any period. Cancelled and returned parcels are left out of the totals."><Button variant="outline" busy={busy} disabled={!ok} onClick={save}><Download className="h-4 w-4" />Download orders (CSV)</Button></PageHead>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><Tabs value={at} onChange={(k) => { setAt(k); setRange(RANGE.find((x) => x[0] === k)[2]()); }} items={RANGE} /><div className="flex w-full items-center gap-2 text-sm text-slate-600 sm:w-auto"><Input type="date" aria-label="From" max={to || undefined} value={from} onChange={(e) => range("from", e.target.value)} className="!h-10 min-w-0 flex-1 sm:!w-40 sm:flex-none" />to<Input type="date" aria-label="To" min={from || undefined} max={day(0)} value={to} onChange={(e) => range("to", e.target.value)} className="!h-10 min-w-0 flex-1 sm:!w-40 sm:flex-none" /></div></div>
      {note && <p className="mb-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">{note}</p>}
      {!ok ? <p className="text-sm text-slate-600">Choose a start date and an end date.</p> : <Load of={r}>{(d) => { const s = d.stats; return (
        <div className={r.loading ? "space-y-6 opacity-50" : "space-y-6"}>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
            <Stat label="Sales" value={taka(s.sales)} icon={Banknote} note={`${num(s.items)} items`} />
            <Stat label="Orders" value={num(s.orders)} icon={Receipt} note={s.orders > 0 ? `${taka(Math.round(s.sales / s.orders))} on average` : ""} />
            <Stat label={earn} value={taka(s.earned)} icon={Banknote} note={`${taka(s.earned_delivered)} from delivered orders`} />
            <Stat label="Customers" value={num(s.customers)} icon={Users} note="Who bought in this period" />
            <Stat label="Coupon cost" value={taka(s.coupons)} icon={BadgePercent} note={kind === "admin" ? "Paid by the shop" : "Paid by you"} />
          </div>
          <Trend data={d.trend} title="Day by day" period={text} measures={[["sales", "Sales", taka], ["orders", "Orders", num], ["earned", kind === "admin" ? "Commission" : "Earned", taka]]} />
          {d.links && <Card title="Shared links" pad={false}>
            <Table rows={d.links.map((x) => ({ id: x.source, ...x }))} empty={{ icon: Share2, title: "No visits from shared links yet", text: kind === "admin" ? "Visits from links that vendors and resellers share appear here." : "Share a product and see here where your customers come from." }}
              columns={[["Shared on", (x) => <b className="font-semibold">{SOURCES[x.source] || human(x.source)}</b>], ["Visits", (x) => num(x.clicks), { right: true }], ["Orders", (x) => num(x.orders), { right: true }], ["Sales", (x) => taka(x.sales), { right: true }], [earn, (x) => <b className="text-emerald-700">{taka(x.earned)}</b>, { right: true }]]} />
          </Card>}
          <div className="grid items-start gap-6 xl:grid-cols-2">
            <Card title="Best sellers"><Bars rows={(d.products || []).map((p) => ({ label: p.title, image: p.image, value: p.sales, note: `${num(p.sold)} sold, ${taka(p.earned)} ${kind === "admin" ? "commission" : "earned"}` }))} format={taka} /></Card>
            <div className="space-y-6">
              {kind === "admin" && <Card title="Top stores"><Bars rows={(d.stores || []).map((p) => ({ label: p.label, image: p.image, value: p.sales, note: `${num(p.orders)} orders` }))} format={taka} /></Card>}
              <Card title="Where orders go"><Bars rows={(d.districts || []).map((p) => ({ label: p.label || "Unknown", value: p.sales, note: `${num(p.orders)} orders` }))} format={taka} /></Card>
              <Card title="Parcels that came back"><div className="flex items-center gap-4"><PackageX className="h-8 w-8 text-slate-400" aria-hidden /><p className="text-sm text-slate-700">{num(s.cancelled)} cancelled and {num(s.returned)} returned, out of {num(s.parcels)} {s.parcels === 1 ? "parcel" : "parcels"}.</p></div></Card>
            </div>
          </div>
        </div>); }}</Load>}
    </>
  );
}
