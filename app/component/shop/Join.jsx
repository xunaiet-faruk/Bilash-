import Link from "next/link";
import { ArrowRight, ClipboardCheck, FileText, Lock, Rocket } from "lucide-react";
import { docPath } from "@/app/lib/partners";
import Apply from "./Apply";

const CARDS = [["requirements", ClipboardCheck, "Requirements", "What to have ready before you apply"], ["terms", FileText, "Terms", "The rules, commission, returns and payments"], ["privacy", Lock, "Privacy", "What we keep about you and who sees it"], ["guide", Rocket, "After approval", "How everything works once you are in"]];

export default function Join({ kind, title, text, steps, faq }) {
  return (
    <div>
      <section className={kind === "vendor" ? "bg-brand-navy" : "bg-brand-teal-dark"}><div className="wrap grid gap-10 py-12 sm:py-20 lg:grid-cols-[1fr_27.5rem] lg:gap-16"><div className="self-center text-white"><h1 className="max-w-xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">{title}</h1><p className="mt-5 max-w-lg text-lg leading-relaxed text-white/90">{text}</p></div><div className="text-slate-900"><Apply kind={kind} /></div></div></section>
      <section className="wrap py-14 sm:py-20"><h2 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">How it works</h2><ol className="mt-8 grid gap-8 md:grid-cols-3">{steps.map(([a, b], i) => <li key={a} className="border-t-2 border-brand-navy pt-5"><span className="text-sm font-semibold text-brand-orange-dark">Step {i + 1}</span><h3 className="mt-1.5 text-lg font-semibold">{a}</h3><p className="mt-1.5 text-[0.9375rem] leading-relaxed text-slate-600">{b}</p></li>)}</ol>
        <h2 className="mt-16 text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">Read before you apply</h2><p className="mt-2 text-slate-600">In English and <span lang="bn">বাংলা</span>.</p><ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{CARDS.map(([d, I, a, b]) => <li key={d}><Link href={docPath(kind, d)} className="group flex h-full flex-col rounded-2xl border border-line p-5 transition hover:border-brand-orange"><I className="h-6 w-6 text-brand-orange-dark" aria-hidden /><span className="mt-4 flex items-center gap-1.5 font-semibold text-brand-navy">{a}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden /></span><span className="mt-1 text-sm leading-relaxed text-slate-600">{b}</span></Link></li>)}</ul>
        <h2 className="mt-16 text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">Common questions</h2><div className="mt-5 max-w-3xl divide-y divide-slate-200 border-y border-slate-200">{faq.map(([q, a]) => <details key={q} className="group py-4"><summary className="flex list-none items-center justify-between gap-4 font-semibold">{q}<span aria-hidden className="text-xl text-slate-500 transition group-open:rotate-45">+</span></summary><p className="mt-2 leading-relaxed text-slate-600">{a}</p></details>)}</div></section>
    </div>
  );
}
