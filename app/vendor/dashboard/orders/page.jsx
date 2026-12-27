import { OrderList } from "@/app/component/dash/Orders";

export const metadata = { title: "Orders" };
export default function Page() { return <OrderList kind="vendor" />; }
