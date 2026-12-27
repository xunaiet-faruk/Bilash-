import { Check, X } from "lucide-react";
import { STATUS, dateTime, human } from "@/app/lib/format";
import { cx } from "../ui";

const STEPS = ["PROCESSING", "READY_TO_SHIP", "DISPATCHED", "DELIVERED"];
export function Progress({ status }) {
  const at = STEPS.indexOf(status);
  if (at < 0) return null;
  return <ol className="flex" aria-label={`Progress: ${STATUS[status][0]}`}>{STEPS.map((s, i) => <li key={s} className="relative isolate flex-1 text-center" style={{ zIndex: STEPS.length - i }}>{i > 0 && <span className={cx("absolute right-1/2 top-3 h-0.5 w-full", i <= at ? "bg-brand-teal" : "bg-slate-200")} />}<span className={cx("relative z-10 mx-auto grid h-6 w-6 place-items-center rounded-full ring-4 ring-white", i <= at ? "bg-brand-teal-dark text-white" : "bg-slate-200")}>{i <= at && <Check className="h-3.5 w-3.5" />}</span><span className={cx("mt-2 block text-xs", i <= at ? "font-semibold text-slate-900" : "text-slate-500")}>{["Confirmed", "Packed", "On the way", "Delivered"][i]}</span></li>)}</ol>;
}
export const History = ({ items }) => <ol className="space-y-4">{[...(items || [])].reverse().map((h, i) => { const bad = ["CANCELLED", "DELIVERY_FAILED", "RETURNED"].includes(h.status); return <li key={i} className="flex gap-3 text-sm"><span className={cx("mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full", bad ? "bg-red-100 text-red-700" : i === 0 ? "bg-brand-teal-dark text-white" : "bg-slate-200 text-slate-600")}>{bad ? <X className="h-2.5 w-2.5" /> : <Check className="h-2.5 w-2.5" />}</span><div><p className="font-medium text-slate-900">{h.text || STATUS[h.status]?.[0] || human(h.status)}</p><p className="text-xs text-slate-500">{dateTime(h.at)}</p></div></li>; })}</ol>;
