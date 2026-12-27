import { Skeleton } from "../ui";
export default function GridLoading() { return <div className="wrap py-10" role="status" aria-label="Loading products"><Skeleton className="mb-8 h-10 w-64" /><div className="grid grid-cols-2 gap-4 lg:grid-cols-4 3xl:grid-cols-6">{Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="aspect-[6/7]" />)}</div></div>; }
