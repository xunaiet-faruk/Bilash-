import { Ticket } from "@/app/component/dash/Shared";

export const metadata = { title: "Support request" };
export default async function Page({ params }) { const { id } = await params; return <Ticket staff id={id} />; }
