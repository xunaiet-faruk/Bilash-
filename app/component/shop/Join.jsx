import Apply from "./Apply";
export default function Join({ kind, title, text, steps, faq }) {
  return (
    <div>
      <section className={kind === "vendor" ? "bg-brand-navy" : "bg-brand-teal-dark"}><div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-[1fr_440px] lg:gap-16 lg:px-8"><div className="self-center text-white"><h1 className="max-w-xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">{title}</h1><p className="mt-5 max-w-lg text-lg leading-relaxed text-white/90">{text}</p></div><div className="text-slate-900"><Apply kind={kind} /></div></div></section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"><h2 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">How it works</h2><ol className="mt-8 grid gap-8 md:grid-cols-3">{steps.map(([a, b], i) => <li key={a} className="border-t-2 border-brand-navy pt-5"><span className="text-sm font-semibold text-brand-orange-dark">Step {i + 1}</span><h3 className="mt-1.5 text-lg font-semibold">{a}</h3><p className="mt-1.5 text-[15px] leading-relaxed text-slate-600">{b}</p></li>)}</ol>
        <h2 className="mt-16 text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">Common questions</h2><div className="mt-5 max-w-3xl divide-y divide-slate-200 border-y border-slate-200">{faq.map(([q, a]) => <details key={q} className="group py-4"><summary className="flex list-none items-center justify-between gap-4 font-semibold">{q}<span aria-hidden className="text-xl text-slate-500 transition group-open:rotate-45">+</span></summary><p className="mt-2 leading-relaxed text-slate-600">{a}</p></details>)}</div></section>
    </div>
  );
}
