import { MyOrder } from "@/app/component/dash/Account";

export const metadata = { title: "Order" };
export default async function Page({ params }) { const { id } = await params; return <MyOrder id={id} />; }
