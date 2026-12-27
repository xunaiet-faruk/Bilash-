"use client";

import { useState } from "react";
import { useSite } from "../providers";
import { Card, PageHead, Tabs } from "../ui";
import { DOCS, partnerDoc } from "@/app/lib/partners";

// PartnerDocs is the same guide and rules as the public pages, inside the dashboard.
export default function PartnerDocs({ kind }) {
  const site = useSite();
  const [doc, setDoc] = useState("guide");
  const [lang, setLang] = useState("en");
  const text = partnerDoc(kind, doc, site)[lang];
  return <><PageHead title="Guide and rules" text="How your account works, and what you agreed to."><Tabs value={lang} onChange={setLang} items={[["en", "English"], ["bn", "বাংলা"]]} /></PageHead>
    <div className="mb-4"><Tabs value={doc} onChange={setDoc} items={["guide", "requirements", "terms", "privacy"].map((d) => [d, DOCS[d][lang]])} /></div>
    <Card><article lang={lang} className="max-w-3xl"><h2 className="text-xl font-bold text-brand-navy">{text.title}</h2><p className="mt-2 leading-relaxed text-slate-600">{text.intro}</p>{text.sections.map(([h, ...p]) => <section key={h} className="mt-7"><h3 className="font-semibold text-brand-navy">{h}</h3>{p.map((t, i) => (Array.isArray(t) ? <ul key={i} className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-700 marker:text-brand-orange">{t.map((x) => <li key={x}>{x}</li>)}</ul> : <p key={i} className="mt-2 text-sm leading-relaxed text-slate-700">{t}</p>))}</section>)}</article></Card></>;
}
