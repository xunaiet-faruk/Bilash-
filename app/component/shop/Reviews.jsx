"use client";

import { useState } from "react";
import { BadgeCheck, Star } from "lucide-react";
import { Pager, Stars, Thumb, useApi } from "../ui";
import { date } from "@/app/lib/format";

export default function Reviews({ slug, rating, count, initial }) {
  const [page, setPage] = useState(1);
  const r = useApi(page > 1 ? `/products/${slug}/reviews?page=${page}` : null);
  const list = page > 1 ? r.data?.reviews : initial?.reviews;
  const by = initial?.breakdown?.s || {};
  return (
    <section id="reviews" className="mt-14 scroll-mt-28 border-t border-slate-200 pt-10">
      <h2 className="text-xl font-bold text-brand-navy sm:text-2xl">Customer reviews</h2>
      {!count ? <p className="mt-3 text-sm text-slate-600">No reviews yet. Customers can review this after it is delivered.</p> : (
        <div className="mt-6 grid gap-8 md:grid-cols-[15rem_1fr] md:gap-14">
          <div><p className="text-5xl font-bold text-brand-navy">{rating.toFixed(1)}</p><div className="mt-2"><Stars value={rating} size={18} /></div><p className="mt-1 text-sm text-slate-600">{count} {count === 1 ? "review" : "reviews"}</p>
            <dl className="mt-5 space-y-2">{[5, 4, 3, 2, 1].map((n) => <div key={n} className="flex items-center gap-2.5 text-xs text-slate-600"><dt className="flex w-7 items-center gap-1">{n}<Star className="h-3 w-3 fill-amber-400 text-amber-400" /></dt><dd className="flex flex-1 items-center gap-2.5"><span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-amber-400" style={{ width: `${((by[n] || 0) / count) * 100}%` }} /></span><span className="w-5 text-right">{by[n] || 0}</span></dd></div>)}</dl></div>
          <div className={r.loading && page > 1 ? "opacity-50" : ""}><ul className="divide-y divide-slate-200">{list?.items.map((v) => <li key={v.id} className="py-5 first:pt-0"><div className="flex flex-wrap items-center gap-x-3 gap-y-1"><Stars value={v.rating} /><span className="text-sm font-semibold">{v.name}</span>{v.is_verified_purchase && <span className="flex items-center gap-1 text-xs font-medium text-brand-teal-dark"><BadgeCheck className="h-3.5 w-3.5" />Verified customer</span>}<span className="ml-auto text-xs text-slate-500">{date(v.created_at)}</span></div>{v.title && <p className="mt-2 font-semibold">{v.title}</p>}<p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">{v.comment}</p>{v.images?.length > 0 && <div className="mt-3 flex gap-2">{v.images.map((s) => <Thumb key={s} src={s} className="h-16 w-16" />)}</div>}{v.seller_reply && <div className="mt-3 rounded-xl bg-slate-50 p-3.5 text-sm"><p className="font-semibold">Reply from the store</p><p className="mt-1 text-slate-700">{v.seller_reply}</p></div>}</li>)}</ul>{list && <Pager page={list.page} pages={list.pages} total={0} onPage={setPage} />}</div>
        </div>)}
    </section>
  );
}
