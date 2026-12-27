"use client";

import Link from "next/link";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowDownRight, ArrowUpRight, Table2 } from "lucide-react";
import { Card, Empty, Thumb, cx } from "../ui";
import { num, short, taka } from "@/app/lib/format";

export const SERIES = "#FF5A1F";
const day = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

const Tip = ({ active, payload, format, name }) => active && payload?.length ? <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg"><p className="text-sm font-bold text-slate-900">{format(payload[0].value)}</p><p className="mt-0.5 flex items-center gap-1.5 text-slate-600"><span className="h-0.5 w-3 rounded" style={{ background: SERIES }} />{name}, {day(payload[0].payload.day)}</p></div> : null;

// Trend shows one measure at a time over the last 30 days, with a table view.
export function Trend({ data, measures = [["sales", "Sales", taka], ["orders", "Orders", num]], title = "Last 30 days", period = "the last 30 days" }) {
  const [at, setAt] = useState(0);
  const [table, setTable] = useState(false);
  const [key, name, format] = measures[at];
  const total = data.reduce((s, d) => s + Number(d[key]), 0);
  return (
    <Card title={title} action={<div className="flex items-center gap-2">{measures.length > 1 && <div role="group" aria-label="Measure" className="flex rounded-full bg-slate-100 p-1">{measures.map(([k, l], i) => <button key={k} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className={cx("h-7 rounded-full px-3 text-xs font-semibold", i === at ? "bg-white shadow-sm" : "text-slate-600")}>{l}</button>)}</div>}<button type="button" aria-pressed={table} aria-label="Show as table" title="Show as table" onClick={() => setTable((t) => !t)} className={cx("grid h-9 w-9 place-items-center rounded-full", table ? "bg-brand-navy text-white" : "text-slate-600 hover:bg-slate-100")}><Table2 className="h-4 w-4" /></button></div>}>
      <p className="text-3xl font-bold tracking-tight">{format(total)}</p><p className="text-xs text-slate-600">{name}, {period}</p>
      {table ? <div className="mt-4 h-64 overflow-y-auto"><table className="w-full text-sm"><thead className="sticky top-0 bg-white text-left text-xs text-slate-500"><tr><th className="py-2 font-medium">Day</th>{measures.map(([k, l]) => <th key={k} className="py-2 text-right font-medium">{l}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{[...data].reverse().map((d) => <tr key={d.day}><td className="py-2">{day(d.day)}</td>{measures.map(([k, , f]) => <td key={k} className="tnum py-2 text-right">{f(d[k])}</td>)}</tr>)}</tbody></table></div> : (
        <div className="mt-4 h-64" role="img" aria-label={`${name} by day, ${period}, ${format(total)} in total. Use the table button for exact values.`}>
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 256 }}><AreaChart data={data} margin={{ top: 8, right: 6, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#eef0f3" /><XAxis dataKey="day" tickFormatter={day} tick={{ fontSize: 11, fill: "#64748b" }} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} minTickGap={40} /><YAxis width={42} tickFormatter={short} tick={{ fontSize: 11, fill: "#64748b" }} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip content={<Tip format={format} name={name} />} cursor={{ stroke: "#94a3b8", strokeWidth: 1 }} /><Area type="linear" dataKey={key} stroke={SERIES} strokeWidth={2} fill={SERIES} fillOpacity={0.1} dot={false} activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }} isAnimationActive={false} />
          </AreaChart></ResponsiveContainer>
        </div>)}
    </Card>
  );
}

// Bars is a ranked list with direct labels.
export function Bars({ rows, format = num, empty }) {
  if (!rows.length) return <Empty title={empty || "No sales yet"} />;
  const max = Math.max(...rows.map((r) => Number(r.value)), 1);
  return <ul className="space-y-4">{rows.map((r) => <li key={r.key ?? r.label} className="flex items-center gap-3">{r.image !== undefined && <Thumb src={r.image} name={r.label} className="h-10 w-10 text-xs" />}<div className="min-w-0 flex-1"><div className="flex items-baseline justify-between gap-3 text-sm"><span className="truncate font-medium">{r.label}</span><span className="tnum shrink-0 font-semibold">{format(r.value)}</span></div><div className="mt-1.5 h-2 rounded-r bg-slate-100"><div className="h-2 rounded-r" style={{ width: `${Math.max((r.value / max) * 100, r.value > 0 ? 1.5 : 0)}%`, background: SERIES }} /></div>{r.note && <p className="mt-1 text-xs text-slate-500">{r.note}</p>}</div></li>)}</ul>;
}

export function Stat({ label, value, icon: I, now, before, note, href }) {
  const d = before > 0 ? Math.round(((now - before) / before) * 100) : null;
  const Arrow = d >= 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="relative rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.03] transition has-[a:hover]:border-slate-300 sm:p-5">
      <div className="flex items-start justify-between gap-2"><p className="text-[0.8125rem] font-medium text-slate-600">{href ? <Link href={href} className="after:absolute after:inset-0">{label}</Link> : label}</p>{I && <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange-50 text-brand-orange-dark"><I className="h-[1.125rem] w-[1.125rem]" aria-hidden /></span>}</div>
      <p className="mt-1 text-xl font-bold tracking-tight sm:text-[1.625rem] sm:leading-8">{value}</p>
      <p className="mt-1.5 min-h-4 text-xs text-slate-600">{d !== null ? <><span className={cx("inline-flex items-center font-semibold", d >= 0 ? "text-emerald-700" : "text-red-700")}><Arrow className="h-3.5 w-3.5" />{Math.abs(d)}%</span> vs the 30 days before</> : note}</p>
    </div>
  );
}

// Todo lists things waiting for someone; items with nothing waiting are hidden.
export function Todo({ items }) {
  const show = items.filter((i) => i[0] > 0);
  if (!show.length) return <p className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-medium text-emerald-900">Nothing is waiting for you right now.</p>;
  return <section aria-label="Waiting for you" className="mb-6 rounded-2xl border border-orange-200/80 bg-brand-cream p-4 sm:p-5"><h2 className="text-sm font-semibold text-brand-navy">Waiting for you</h2><ul className="mt-3 grid gap-2.5 sm:grid-cols-[repeat(auto-fit,minmax(9.375rem,1fr))]">{show.map(([n, l, h, I]) => <li key={h + l}><Link href={h} className="flex h-full items-center gap-3 rounded-xl border border-line bg-white p-3 transition hover:border-brand-orange"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-orange-50 text-brand-orange-dark"><I className="h-4 w-4" /></span><span className="min-w-0 text-[0.8125rem] leading-tight"><b className="block text-base">{n}</b>{l}</span></Link></li>)}</ul></section>;
}
