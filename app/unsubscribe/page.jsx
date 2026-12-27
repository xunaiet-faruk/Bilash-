import { Suspense } from "react";
import Unsubscribe from "../component/shop/Unsubscribe";

export const metadata = { title: "Unsubscribe", robots: { index: false }, referrer: "no-referrer" };
export default function Page() { return <div className="wrap py-10"><Suspense><Unsubscribe /></Suspense></div>; }
