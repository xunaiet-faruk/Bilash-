"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Banknote, CreditCard, Lock, ShoppingBag, Smartphone, Tag, Wallet } from "lucide-react";
import { useAuth, useCart, useSite } from "../providers";
import { Button, Card, Empty, Input, Loading, Textarea, cx, useAction, useApi } from "../ui";
import AddressFields, { blankAddress } from "./AddressForm";
import { CartLine } from "./CartDrawer";
import CodHelp from "./CodHelp";
import { couponOffer } from "./CouponCard";
import { taka } from "@/app/lib/format";
import { api, post } from "@/app/lib/api";

const ICON = { COD: Banknote, SSLCOMMERZ: CreditCard, WALLET: Wallet };

export default function Checkout() {
  const router = useRouter();
  const site = useSite();
  const { user } = useAuth();
  const { items, ready, reload } = useCart();
  const saved = useApi("/addresses");
  const wallet = useApi("/wallet");
  const shop = useApi("/site");
  const [address, setAddress] = useState({ ...blankAddress, recipient_name: user.full_name || "", recipient_phone: user.phone || "" });
  const [picked, setMethod] = useState("");
  const methods = shop.data?.payment_methods || [];
  const method = methods.some((m) => m.code === picked) ? picked : methods.find((m) => m.code !== "WALLET")?.code || methods[0]?.code || "";
  const manual = !!methods.find((m) => m.code === method)?.manual;
  const [note, setNote] = useState("");
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState("");
  const [quote, setQuote] = useState(null);
  const [failed, setFailed] = useState("");
  const [busy, run] = useAction();
  const key = useRef("");
  const [done, setDone] = useState(false);
  const [cod, setCod] = useState(null); // whether this total can be paid on delivery

  useEffect(() => { const a = saved.data?.find((x) => x.is_default) || saved.data?.[0]; if (a) setAddress(Object.fromEntries(Object.keys(blankAddress).map((k) => [k, a[k] || ""]))); }, [saved.data]); // eslint-disable-line react-hooks/set-state-in-effect
  const sum = items.map((i) => `${i.sku_id}:${i.quantity}`).join();
  useEffect(() => {
    if (!sum) return;
    const c = new AbortController();
    api(`/cart?${new URLSearchParams({ district: address.district, coupon })}`, { signal: c.signal }).then((q) => { setQuote(q); setFailed(""); }, (e) => { if (e.name !== "AbortError") setFailed(e.message); });
    return () => c.abort();
  }, [sum, address.district, coupon]);
  const offers = useApi(sum ? `/coupons/mine?${new URLSearchParams({ district: address.district, cart: sum })}` : null);
  const usable = (offers.data || []).filter((c) => c.saves > 0 && c.code !== quote?.coupon);
  // Save what is on the page, so support can help if the shopper gets stuck, and learn whether
  // cash on delivery is open for this total. While it isn't, keep checking for an approval.
  const restored = useRef(false);
  const draft = JSON.stringify({ address, coupon });
  const stuck = method === "COD" && !!cod && !cod.allowed;
  useEffect(() => {
    if (!sum || done) return;
    const c = new AbortController();
    const save = () => api("/checkout/draft", { method: "PUT", body: JSON.parse(draft), signal: c.signal }).then((r) => {
      setCod(r.cod);
      // Coming back to an unfinished checkout fills in what was typed last time.
      if (!restored.current && r.address?.address_line1) setAddress((v) => (v.address_line1 || v.district ? v : { ...v, ...r.address }));
      restored.current = true;
    }, () => {});
    const first = setTimeout(save, 700);
    const again = stuck && setInterval(() => { if (!document.hidden) save(); }, 8000);
    return () => { clearTimeout(first); clearInterval(again); c.abort(); };
  }, [sum, draft, done, stuck]);
  // One key per version of the order, so a double click or a retry can't order twice.
  useEffect(() => { key.current = crypto.randomUUID(); }, [sum, coupon, method, address.district]);

  if (done || !ready) return <Loading />;
  if (!items.length) return <Empty icon={ShoppingBag} title="Your cart is empty" text="Add a product before checking out."><Button href="/shop">Browse products</Button></Empty>;

  const total = quote?.total ?? 0;
  const problem = items.some((i) => !i.available || i.stock < i.quantity);
  const noCod = quote?.items.some((i) => !i.cod);
  const available = Number(wallet.data?.balance.available || 0);
  const why = { COD: noCod ? "Something in your cart can't be paid on delivery" : "", WALLET: available < total ? `Your balance is ${taka(available)}` : "" };
  const place = (e) => {
    e.preventDefault();
    if (why[method] || stuck) return;
    run(async () => {
      try {
        const r = await post("/checkout", { address, payment_method: method, coupon_code: quote.coupon || "", note, idempotency_key: key.current, expected_total: total });
        setDone(true);
        if (r.redirect_url) { location.assign(r.redirect_url); return; }
        if (manual) { router.replace(`/account/orders/${r.order.order_id}`); reload(); return; }
        const q = new URLSearchParams({ order: r.order.order_number });
        if (r.payment_error) q.set("payment", "failed");
        router.replace(`/checkout/complete?${q}`);
        reload();
      } catch (err) {
        if (err.status === 409) { reload(); setQuote(await api(`/cart?${new URLSearchParams({ district: address.district, coupon })}`)); }
        throw err;
      }
    });
  };
  return (
    <form onSubmit={place} className="wrap py-8 sm:py-10">
      <h1 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-4xl">Checkout</h1>
      {site.maintenance_mode === "true" && <p role="alert" className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">{site.maintenance_message || "Checkout is paused for a short time."}</p>}
      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-8">
        <div className="space-y-6">
          <Card title="Delivery address">
            {saved.data?.length > 0 && <div className="mb-5 flex flex-wrap gap-2">{saved.data.map((a) => { const on = a.address_line1 === address.address_line1 && a.district === address.district && a.recipient_phone === address.recipient_phone; return <button type="button" key={a.id} aria-pressed={on} onClick={() => setAddress(Object.fromEntries(Object.keys(blankAddress).map((k) => [k, a[k] || ""])))} className={cx("max-w-full rounded-xl border px-4 py-2.5 text-left text-sm", on ? "border-brand-orange bg-orange-50/60" : "border-slate-300 hover:border-slate-400")}><b className="font-semibold">{a.label}</b><span className="block truncate text-xs text-slate-600">{a.address_line1}, {a.district}</span></button>; })}</div>}
            <AddressFields value={address} onChange={setAddress} />
            <Textarea wrap="mt-4" label="Note for the rider (optional)" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </Card>
          <Card title="Payment">
            <div className="grid gap-3">{methods.map((m) => { const I = ICON[m.code] || (m.manual ? Smartphone : CreditCard); const w = why[m.code]; return <label key={m.code} className={cx("flex items-center gap-4 rounded-2xl border p-4 transition", w ? "opacity-60" : "cursor-pointer", method === m.code ? "border-brand-orange bg-orange-50/60 ring-1 ring-brand-orange" : "border-slate-300 hover:border-slate-400")}><input type="radio" name="pay" checked={method === m.code} disabled={!!w} onChange={() => setMethod(m.code)} className="h-4 w-4 accent-brand-orange-dark" /><I className="h-6 w-6 text-brand-navy" aria-hidden /><span className="min-w-0"><span className="block text-sm font-semibold">{m.name}</span><span className="block text-xs text-slate-600">{w || m.hint}</span></span></label>; })}{!shop.data && <Loading rows={2} />}</div>
          </Card>
        </div>
        <Card title="Your order" className={cx("lg:self-start", !stuck && "lg:sticky lg:top-28")}>
          <ul className="-my-4 max-h-80 divide-y divide-slate-100 overflow-y-auto overflow-x-hidden">{items.map((i) => <CartLine key={i.sku_id} i={i} />)}</ul>
          <div className="mt-6 border-t border-slate-100 pt-5"><div className="flex gap-2"><Input aria-label="Coupon code" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); setCoupon(code.trim()); } }} /><Button variant="outline" onClick={() => setCoupon(code.trim())}>Apply</Button></div>
            {quote?.coupon && <p className="mt-2 flex items-center gap-1.5 text-sm text-emerald-700"><Tag className="h-4 w-4" />{quote.coupon} applied <button type="button" className="ml-auto text-slate-600 underline" onClick={() => { setCoupon(""); setCode(""); }}>Remove</button></p>}{coupon && quote?.coupon_error && <p role="alert" className="mt-2 text-sm text-red-700">{quote.coupon_error}</p>}
            {usable.length > 0 && <div className="mt-4"><p className="text-xs font-medium text-slate-600">Coupons you can use</p><ul className="mt-2 max-h-52 space-y-2 overflow-y-auto">{usable.map((c) => <li key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-brand-orange bg-brand-cream px-3.5 py-2.5"><span className="min-w-0"><span className="block break-all font-mono text-sm font-bold">{c.code}</span><span className="block text-xs text-slate-600">{couponOffer(c)}, saves {taka(c.saves)}</span></span><Button size="sm" variant="outline" onClick={() => { setCode(c.code); setCoupon(c.code); }}>Use</Button></li>)}</ul></div>}</div>
          <dl className="mt-5 space-y-2.5 text-sm">{[["Subtotal", taka(quote?.subtotal)], ["Delivery", address.district ? (quote?.shipping ? taka(quote.shipping) : "Free") : "Choose a district"], quote?.discount > 0 && ["Discount", `-${taka(quote.discount)}`]].filter(Boolean).map(([a, b]) => <div key={a} className="flex justify-between"><dt className="text-slate-600">{a}</dt><dd className="font-medium">{b}</dd></div>)}<div className="flex items-baseline justify-between border-t border-slate-200 pt-4"><dt className="font-semibold">Total</dt><dd className="text-2xl font-bold text-brand-navy">{quote ? taka(address.district ? total : total - quote.shipping) : "…"}</dd></div></dl>
          {(failed || problem) && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{failed || "Fix the items marked above to continue."}</p>}
          {method === "COD" && cod && !why.COD && !problem && <CodHelp cod={cod} items={items} />}
          <Button type="submit" size="lg" busy={busy} disabled={!quote || !method || problem || !!failed || !!why[method] || stuck || site.maintenance_mode === "true"} className="mt-5 w-full">{method === "SSLCOMMERZ" ? "Continue to payment" : "Place order"}</Button>
          {manual && <p className="mt-3 text-center text-sm text-slate-600">After you place the order, we&apos;ll show you where to send the money.</p>}
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500"><Lock className="h-3.5 w-3.5" />Sellers are paid only after delivery</p>
        </Card>
      </div>
    </form>
  );
}
