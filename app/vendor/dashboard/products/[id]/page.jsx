import { ProductPage } from "@/app/component/dash/Catalog";

export const metadata = { title: "Edit product" };
export default async function Page({ params }) { const { id } = await params; return <ProductPage kind="vendor" id={id} />; }
