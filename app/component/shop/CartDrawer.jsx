"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "../providers";
import { Button, Empty, Loading, Thumb, cx } from "../ui";
import { options, taka } from "@/app/lib/format";

export function Qty({ value, max, onChange, busy, label }) {
  const b = "grid h-9 w-9 place-items-center rounded-full text-slate-700 hover:bg-slate-100 disabled:opacity-35";
  return <div className="inline-flex items-center rounded-full border border-slate-300" role="group" aria-label={label}><button type="button" aria-label="One less" className={b} disabled={busy || value <= 1} onClick={() => onChange(value - 1)}><Minus className="h-4 w-4" /></button><span className="tnum min-w-7 text-center text-sm font-semibold" aria-live="polite">{value}</span><button type="button" aria-label="One more" className={b} disabled={busy || value >= max} onClick={() => onChange(value + 1)}><Plus className="h-4 w-4" /></button></div>;
}

export function CartLine({ i }) {
  const { setQty, remove } = useCart();
  const [busy, setBusy] = useState(false);
  const run = async (f) => { setBusy(true); await f(); setBusy(false); };
  const gone = !i.available || i.stock < 1;
  return (
    <li className={cx("flex gap-4 py-4", busy && "opacity-60")}>
      <Link href={`/product/${i.slug}`} tabIndex={-1} aria-hidden><Thumb src={i.image} className="h-20 w-20" /></Link>
      <div className="min-w-0 flex-1">
        <div className="flex gap-2"><Link href={`/product/${i.slug}`} className="line-clamp-2 flex-1 text-sm font-medium hover:text-brand-orange-dark">{i.title}</Link><button type="button" disabled={busy} onClick={() => run(() => remove(i.sku_id))} aria-label={`Remove ${i.title}`} className="-mr-2 -mt-1.5 grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button></div>
        {options(i.attributes) && <p className="mt-0.5 text-xs text-slate-500">{options(i.attributes)}</p>}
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
    <dialog ref={ref} aria-label="Shopping cart" onClose={() => setOpen(false)} onMouseDown={(e) => e.target === ref.current && setOpen(false)} className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-white p-0 shadow-2xl backdrop:bg-slate-950/50 open:animate-slide">
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><h2 className="text-lg font-bold text-brand-navy">Your cart {count > 0 && <span className="text-sm font-medium text-slate-500">({count})</span>}</h2><button type="button" onClick={() => setOpen(false)} aria-label="Close cart" className="grid h-10 w-10 place-items-center rounded-full hover:bg-slate-100"><X className="h-5 w-5" /></button></header>
        <div className="flex-1 overflow-y-auto px-5">
          {!ready ? <Loading rows={3} /> : !items.length ? <Empty icon={ShoppingBag} title="Your cart is empty" text="Add something you like and it will show up here."><Button href="/shop" onClick={() => setOpen(false)}>Browse products</Button></Empty> : <ul className="divide-y divide-slate-100">{items.map((i) => <CartLine key={i.sku_id} i={i} />)}</ul>}
        </div>
        {items.length > 0 && <footer className="border-t border-slate-200 p-5"><div className="flex items-center justify-between"><span className="text-sm text-slate-600">Subtotal</span><span className="text-xl font-bold text-brand-navy">{taka(subtotal)}</span></div><p className="mt-1 text-xs text-slate-500">Delivery is added at checkout.</p><Button href="/checkout" size="lg" className="mt-4 w-full" onClick={() => setOpen(false)}>Go to checkout</Button></footer>}
      </div>
    </dialog>
  );
}
