"use client";

import Link from "next/link";
import { useState } from "react";
import { DOCS, KINDS, PARTNER_TERMS, docPath } from "@/app/lib/partners";
import { date } from "@/app/lib/format";
import { Button, cx } from "../ui";
import Doc from "./Doc";

// PartnerDoc shows one of the vendor or reseller documents, in English or Bangla.
export default function PartnerDoc({ kind, doc, text }) {
  const [lang, setLang] = useState("en");
  const bn = lang === "bn";
  return (
    <div lang={lang}>
      <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 sm:pt-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold text-brand-orange-dark">{KINDS[kind][lang]}</p>
          <div role="group" aria-label="Language" className="flex rounded-full bg-slate-100 p-1">{[["en", "English"], ["bn", "বাংলা"]].map(([k, l]) => <button key={k} type="button" lang={k} aria-pressed={lang === k} onClick={() => setLang(k)} className={cx("h-9 rounded-full px-4 text-sm font-medium transition", lang === k ? "bg-white text-slate-900 shadow-sm" : "text-slate-600")}>{l}</button>)}</div>
        </div>
        <nav aria-label={`${KINDS[kind].en} documents`} className="mt-5 flex flex-wrap gap-2">{Object.entries(DOCS).map(([k, l]) => <Link key={k} href={docPath(kind, k)} aria-current={k === doc ? "page" : undefined} className={cx("rounded-full border px-4 py-2 text-sm font-medium transition", k === doc ? "border-brand-navy bg-brand-navy text-white" : "border-line text-slate-700 hover:bg-slate-50")}>{l[lang]}</Link>)}</nav>
      </div>
      <Doc {...text[lang]}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="text-sm text-slate-600">{bn ? "সংস্করণ" : "Version"}: {date(PARTNER_TERMS)}</p>
          <div className="flex flex-wrap gap-2"><Button href="/account/support" variant="outline">{bn ? "প্রশ্ন করুন" : "Ask a question"}</Button><Button href={kind === "vendor" ? "/sell" : "/reseller"}>{bn ? "আবেদন করুন" : "Apply"}</Button></div>
        </div>
      </Doc>
    </div>
  );
}
