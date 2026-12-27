import { Dispute } from "@/app/component/dash/Shared";

export const metadata = { title: "Return request" };
export default async function Page({ params }) { const { id } = await params; return <Dispute staff id={id} />; }
