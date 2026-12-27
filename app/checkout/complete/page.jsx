import { CircleAlert, CircleCheckBig } from "lucide-react";
import { Button } from "../../component/ui";
import CartRefresh from "../../component/shop/CartRefresh";
export const metadata = { title: "Order placed", robots: { index: false } };
export default async function Complete({ searchParams }) {
  const { order, payment } = await searchParams;
  const bad = payment === "failed";
  const number = typeof order === "string" ? order.slice(0, 40) : "";
  const I = bad ? CircleAlert : CircleCheckBig;
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:py-28"><CartRefresh />
      <span className={`mx-auto grid h-20 w-20 place-items-center rounded-full ${bad ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}><I className="h-10 w-10" aria-hidden /></span>
      <h1 className="mt-7 text-3xl font-bold tracking-tight text-brand-navy">{bad ? "Your payment didn't go through" : payment === "paid" ? "Payment received, thank you" : "Your order is placed"}</h1>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-slate-600">{bad ? "Your order is saved. Open it to try paying again before it expires." : "We've told the store to start packing. You can follow every step in your orders."}</p>
      {number && <p className="mt-6 text-sm text-slate-600">Order number<span className="mt-1 block text-xl font-bold text-slate-900">{number}</span></p>}
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Button href="/account/orders">{bad ? "Pay again" : "View my orders"}</Button><Button href="/shop" variant="outline">Keep shopping</Button></div>
    </div>
  );
}
