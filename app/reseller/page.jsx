import Join from "../component/shop/Join";
import { get } from "../lib/server";
export const metadata = { title: "Become a reseller", description: "Resell products without buying stock.", alternates: { canonical: "/reseller" } };
export default async function Reseller() {
  const s = (await get("/site"))?.site.settings || {};
  return <Join kind="reseller" title="Your shop, without the stock" text="Choose products from our vendors, add your profit and share your link. We handle packing, delivery and payment." steps={[["Pick products", "Browse the reseller marketplace and see the wholesale price of each item."], ["Set your price", "Add your margin. Your customers see only the final price you choose."], ["Share and earn", "Post the link on Facebook or WhatsApp. When an order is delivered, the profit is yours."]]} faq={[["Do I need money to start?", "No. You never buy stock. The customer pays for the order and your profit is taken from it."], ["When do I get my profit?", `After the ${s.return_window_days || 7}-day return window has passed, your profit can be withdrawn to bKash, Nagad or your bank.`], ["What if the customer returns it?", "Returns are handled by the vendor and our team. You don't earn a profit on returned items, and you don't lose anything either."]]} />;
}
