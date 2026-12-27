"use client";

import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { useCart } from "../providers";
import { cx } from "../ui";
import { taka } from "@/app/lib/format";

// Phones get a pill at the bottom left, clear of the product buttons. Wider screens get
// a tab on the right edge: empty, it rests half hidden; with items it slides out.
export default function FloatCart() {
  const { count, subtotal, ready, setOpen } = useCart();
  const path = usePathname();
  if (!ready || path.startsWith("/checkout")) return null;
  const items = `${count} ${count === 1 ? "item" : "items"}`;
  const props = { type: "button", onClick: () => setOpen(true), "aria-label": `Open cart, ${items}, ${taka(subtotal)}` };
  return (
    <>
      {count > 0 && (
        <button {...props} className="no-print press fixed bottom-4 left-4 z-30 flex h-14 animate-up items-center gap-3 rounded-full bg-brand-navy pl-4 pr-5 text-left text-white shadow-xl shadow-brand-navy/30 sm:hidden">
          <ShoppingBag key={count} className="h-5 w-5 animate-bump" aria-hidden />
          <span className="leading-tight"><span className="tnum block text-xs text-slate-300">{items}</span><span key={subtotal} className="tnum block animate-roll text-sm font-bold">{taka(subtotal)}</span></span>
        </button>
      )}
      <button {...props} className={cx("no-print fixed right-0 top-1/2 z-30 hidden w-16 -translate-y-1/2 overflow-hidden rounded-l-2xl text-center shadow-xl shadow-brand-navy/20 transition-[translate] duration-500 ease-glide sm:block", !count && "translate-x-1/2 hover:translate-x-0 focus-visible:translate-x-0")}>
        <span className="block bg-brand-navy px-2 pb-1.5 pt-2.5 text-white"><ShoppingBag key={count} className={cx("mx-auto h-5 w-5", count > 0 && "animate-bump")} aria-hidden /><span key={`n${count}`} className="tnum mt-1 block animate-roll text-xs font-medium">{items}</span></span>
        <span className="block overflow-hidden rounded-bl-2xl border border-r-0 border-t-0 border-line bg-white px-0.5 py-1.5"><span key={subtotal} className="tnum block animate-roll text-xs font-bold text-brand-navy">{taka(subtotal)}</span></span>
      </button>
    </>
  );
}
