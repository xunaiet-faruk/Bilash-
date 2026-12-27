import { Button } from "./component/ui";
export const metadata = { title: "Page not found" };
export default function NotFound() { return <div className="mx-auto max-w-lg px-4 py-28 text-center"><p className="text-7xl font-bold text-brand-navy">404</p><h1 className="mt-4 text-2xl font-bold">We can&apos;t find that page</h1><p className="mt-2 text-slate-600">It may have been moved, or the product is no longer sold.</p><div className="mt-7 flex justify-center gap-3"><Button href="/shop">Browse products</Button><Button href="/" variant="outline">Go home</Button></div></div>; }
