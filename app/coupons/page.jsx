import { CouponGrid } from "../component/shop/CouponCard";
import { get } from "../lib/server";

export const metadata = { title: "Coupons", description: "Coupon codes you can use at checkout.", alternates: { canonical: "/coupons" } };
export default async function Page() {
  const list = (await get("/coupons", 30)) || [];
  return (
    <div className="wrap py-8 sm:py-10">
      <h1 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-4xl">Coupons</h1>
      <p className="mb-8 mt-2 max-w-2xl text-[0.9375rem] leading-relaxed text-slate-600">Copy a code and enter it at checkout. Coupons made just for you are in your account.</p>
      <CouponGrid items={list} />
    </div>
  );
}
