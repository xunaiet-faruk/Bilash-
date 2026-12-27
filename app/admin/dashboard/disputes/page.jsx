import { Disputes } from "@/app/component/dash/Shared";

export const metadata = { title: "Returns" };
export default function Page() { return <Disputes staff path="/admin/disputes" base="/admin/dashboard/disputes" text="Settle disagreements between customers and stores." />; }
