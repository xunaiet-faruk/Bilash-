"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "../providers";
import { Button, Empty, Loading, Thumb, cx } from "../ui";
import { options, taka } from "@/app/lib/format";

// The number can be typed. It is saved on Enter, on leaving the box, or after a short pause.
export function Qty({ value, max, onChange, busy, label }) {
  const [draft, setDraft] = useState(null);
  const [note, setNote] = useState("");
  const typed = useRef(0);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const save = async (text) => {
    clearTimeout(timer.current);
    const n = parseInt(text, 10);
    if (!n) return setDraft(null);
    const next = Math.max(1, Math.min(n, max));
    setNote(n > max ? (max === 99 ? "Up to 99 per order" : `Only ${max} in stock`) : "");
    if (next === value) return setDraft(null);
    setDraft(String(next));
    const turn = typed.current;
    await onChange(next);
    if (turn === typed.current) setDraft(null);
  };
  const type = (e) => {
    const text = e.target.value.replace(/\D/g, "").slice(0, 3);
    typed.current++;
    setDraft(text);
    clearTimeout(timer.current);
    if (text) timer.current = setTimeout(() => save(text), 1000);
  };
  const b = "grid h-9 w-9 press place-items-center rounded-full text-slate-700 hover:bg-slate-100 disabled:opacity-35";
  return <div className="relative"><div className="inline-flex items-center rounded-full border border-slate-300 focus-within:border-brand-orange" role="group" aria-label={label}><button type="button" aria-label="One less" className={b} disabled={busy || value <= 1} onClick={() => { setNote(""); onChange(value - 1); }}><Minus className="h-4 w-4" /></button><input type="text" inputMode="numeric" autoComplete="off" aria-label={label} className="tnum h-9 w-10 rounded-lg bg-transparent text-center font-semibold outline-none transition focus:bg-orange-50 focus:text-brand-orange-dark" value={draft ?? value} onClick={(e) => e.target.select()} onFocus={(e) => e.target.select()} onChange={type} onBlur={() => draft !== null && save(draft)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.target.blur(); } }} /><button type="button" aria-label="One more" className={b} disabled={busy || value >= max} onClick={() => onChange(value + 1)}><Plus className="h-4 w-4" /></button></div>{note && <p role="status" className="mt-1 animate-fade text-xs font-medium text-amber-800">{note}</p>}</div>;
}

export function CartLine({ i }) {
  const { setQty, remove } = useCart();
  const [busy, setBusy] = useState(false);
  const run = async (f) => { setBusy(true); await f(); setBusy(false); };
  const gone = !i.available || i.stock < 1;
  const href = `/product/${i.slug}${i.sold_by ? `?ref=${i.reseller}` : ""}`;
  return (
    <li className={cx("flex gap-4 py-4", busy && "opacity-60")}>
      <Link href={href} tabIndex={-1} aria-hidden><Thumb src={i.image} className="h-20 w-20" /></Link>
      <div className="min-w-0 flex-1">
        <div className="flex gap-2"><Link href={href} className="line-clamp-2 flex-1 text-sm font-medium hover:text-brand-orange-dark">{i.title}</Link><button type="button" disabled={busy} onClick={() => run(() => remove(i.sku_id))} aria-label={`Remove ${i.title}`} className="-mr-2 -mt-1.5 grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button></div>
        {options(i.attributes) && <p className="mt-0.5 text-xs text-slate-500">{options(i.attributes)}</p>}
        {i.sold_by && <p className="mt-0.5 truncate text-xs text-slate-500">Sold by {i.sold_by}</p>}
        {gone ? <p className="mt-2 text-xs font-medium text-red-700">No longer available. Please remove it.</p> : <>
          <div className="mt-2 flex items-center justify-between gap-2"><Qty label={`Quantity of ${i.title}`} value={i.quantity} max={Math.min(i.stock, 99)} busy={busy} onChange={(q) => run(() => setQty(i.sku_id, q))} /><span className="text-sm font-bold text-brand-navy">{taka(i.price * i.quantity)}</span></div>
          {i.stock < i.quantity ? <p className="mt-1.5 text-xs font-medium text-red-700">Only {i.stock} left. Please lower the quantity.</p> : i.stock <= 5 && <p className="mt-1.5 text-xs text-amber-800">Only {i.stock} left in stock</p>}
        </>}
      </div>
    </li>
  );
}

export default function CartDrawer() {
  const { items, open, setOpen, subtotal, count, ready } = useCart();
  const ref = useRef(null);
  const path = usePathname();
  useEffect(() => { setOpen(false); }, [path, setOpen]);
  useEffect(() => { const d = ref.current; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} aria-label="Shopping cart" onClose={() => setOpen(false)} onMouseDown={(e) => e.target === ref.current && setOpen(false)} className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-white p-0 shadow-2xl transition-[translate,display,overlay] transition-discrete duration-450 ease-glide translate-x-full open:translate-x-0 starting:open:translate-x-full backdrop:bg-slate-950/50 backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-300 open:backdrop:opacity-100 starting:open:backdrop:opacity-0">
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><h2 className="title text-xl text-brand-navy">Your cart {count > 0 && <span className="text-sm font-medium text-slate-500">({count})</span>}</h2><button type="button" onClick={() => setOpen(false)} aria-label="Close cart" className="grid h-10 w-10 place-items-center rounded-full hover:bg-slate-100"><X className="h-5 w-5" /></button></header>
        <div className="flex-1 overflow-y-auto px-5">
          {!ready ? <Loading rows={3} /> : !items.length ? <Empty icon={ShoppingBag} title="Your cart is empty" text="Add something you like and it will show up here."><Button href="/shop" onClick={() => setOpen(false)}>Browse products</Button></Empty> : <ul className="divide-y divide-slate-100">{items.map((i) => <CartLine key={i.sku_id} i={i} />)}</ul>}
        </div>
        {items.length > 0 && <footer className="border-t border-slate-200 p-5"><div className="flex items-center justify-between"><span className="text-sm text-slate-600">Subtotal</span><span className="text-xl font-bold text-brand-navy">{taka(subtotal)}</span></div><p className="mt-1 text-xs text-slate-500">Delivery is added at checkout.</p><Button href="/checkout" size="lg" className="mt-4 w-full" onClick={() => setOpen(false)}>Go to checkout</Button></footer>}
      </div>
    </dialog>
  );
}
