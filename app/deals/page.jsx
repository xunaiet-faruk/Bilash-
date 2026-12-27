import Listing from "../component/shop/Listing";
export const metadata = { title: "Today's deals", alternates: { canonical: "/deals" } };
export default function Deals({ searchParams }) { return <Listing title="Today's deals" text="Every product here is selling below its usual price right now." path="/deals" searchParams={searchParams} lock={{ deals: "1" }} />; }
