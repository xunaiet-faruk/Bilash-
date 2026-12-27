import Listing from "../component/shop/Listing";
export const metadata = { title: "China Direct", alternates: { canonical: "/china-direct" } };
export default function China({ searchParams }) { return <Listing title="China Direct" text="Sourced from suppliers in China and delivered to your address in Bangladesh. These take longer to arrive than local stock; each product page shows the expected time." path="/china-direct" searchParams={searchParams} lock={{ origin: "china" }} />; }
