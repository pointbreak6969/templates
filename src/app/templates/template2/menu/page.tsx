import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template2MenuPage } from "@/templates/template2/Template2MenuPage";
import {
  getTemplate2MenuPageData,
  getTemplate2Metadata,
  TEMPLATE2_BASE_PATH,
} from "@/templates/template2/umarella-data";

const ctx = demoContext(TEMPLATE2_BASE_PATH);

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate2Metadata(["menu"], ctx);
}

export default async function Template2MenuRoute() {
  const data = await getTemplate2MenuPageData(ctx);
  if (!data) notFound();
  return <Template2MenuPage data={data} />;
}
