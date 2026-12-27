export default function Doc({ title, intro, sections, children }) {
  return <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16"><h1 className="text-3xl font-bold tracking-tight text-brand-navy sm:text-5xl">{title}</h1>{intro && <p className="mt-4 text-lg leading-relaxed text-slate-600">{intro}</p>}<div className="mt-10 space-y-8">{sections?.map(([h, ...p]) => <section key={h}><h2 className="text-xl font-semibold text-brand-navy">{h}</h2>{p.map((t, i) => <p key={i} className="mt-2.5 text-[16px] leading-7 text-slate-700">{t}</p>)}</section>)}{children}</div></article>;
}
