import Doc from "../component/shop/Doc";
import { get } from "../lib/server";
export const metadata = { title: "Payments and delivery", alternates: { canonical: "/delivery" } };
export default async function Page() {
  const d = await get("/site"); const s = d?.site.settings || {};
  return <Doc title="Payments and delivery" sections={[["Delivery charges", `Delivery is ৳${s.shipping_inside_dhaka} inside Dhaka and ৳${s.shipping_outside_dhaka} elsewhere, for each store you order from. The exact total is shown before you place the order.`], ["Delivery time", "Each product page shows the expected number of days. China Direct products take longer because they travel from the supplier first."], ["How you can pay", ...(d?.payment_methods || []).map((m) => `${m.name}. ${m.hint}.`)], ["Following your order", "Every parcel shows its status, courier and tracking number in your account. You can also use Track an order without signing in."]]} />;
}
