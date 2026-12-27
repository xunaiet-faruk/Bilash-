import { Disputes } from "@/app/component/dash/Shared";

export const metadata = { title: "Returns" };
export default function Page() { return <Disputes base="/vendor/dashboard/disputes" text="Payment for these parcels is on hold until the request is settled." />; }
