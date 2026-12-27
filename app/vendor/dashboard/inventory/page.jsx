import { Stock } from "@/app/component/dash/Catalog";

export const metadata = { title: "Inventory" };
export default function Page() { return <Stock kind="vendor" />; }
