import { notFound } from "next/navigation";
import PartnerDoc from "../../../component/shop/PartnerDoc";
import { DOCS, KINDS, docPath, partnerDoc } from "../../../lib/partners";
import { get } from "../../../lib/server";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(KINDS).flatMap((kind) => Object.keys(DOCS).map((doc) => ({ kind, doc })));

const load = async (params) => {
  const { kind, doc } = await params;
  if (!KINDS[kind] || !DOCS[doc]) notFound();
  return { kind, doc, text: partnerDoc(kind, doc, (await get("/site"))?.site.settings) };
};

export async function generateMetadata({ params }) {
  const { kind, doc, text } = await load(params);
  return { title: text.en.title, description: text.en.intro, alternates: { canonical: docPath(kind, doc) } };
}

export default async function Page({ params }) { return <PartnerDoc {...await load(params)} />; }
