import Checkout from "../component/shop/Checkout";
import Guard from "../component/Guard";
export const metadata = { title: "Checkout", robots: { index: false } };
export default function Page() { return <Guard><Checkout /></Guard>; }
