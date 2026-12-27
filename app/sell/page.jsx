import Join from "../component/shop/Join";
import { get } from "../lib/server";
export const metadata = { title: "Sell with us", description: "Open an online store and sell to customers across Bangladesh.", alternates: { canonical: "/sell" } };
export default async function Sell() {
  const s = (await get("/site"))?.site.settings || {};
  return <Join kind="vendor" title="Sell to every district from one dashboard" text="List your products, manage stock and orders, and withdraw your earnings to bKash, Nagad or your bank." steps={[["Apply", "Tell us about your store. Our team checks every application before it goes live."], ["Add your products", "Upload photos, set prices and stock. We review each product before customers see it."], ["Pack, ship, get paid", "Mark orders as packed and shipped. Your earnings are released after the return window."]]} faq={[["When do I get paid?", `Earnings move to your wallet once the ${s.return_window_days || 7}-day return window has passed after delivery. The smallest withdrawal is ৳${s.min_seller_payout || 500}.`], ["What does it cost?", "Opening a store is free. We take a commission on delivered items only, shown on every order."], ["Can resellers sell my products?", "Only if you allow it. You set the wholesale price a reseller pays you, product by product."]]} />;
}
