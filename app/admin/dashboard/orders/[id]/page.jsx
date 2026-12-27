import { AdminOrder } from "@/app/component/dash/Orders";

export const metadata = { title: "Order" };
export default async function Page({ params }) { const { id } = await params; return <AdminOrder id={id} />; }
