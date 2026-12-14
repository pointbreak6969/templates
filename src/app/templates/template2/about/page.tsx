import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template2AboutPage } from "@/templates/template2/Template2AboutPage";
import {
  getTemplate2AboutPageData,
  getTemplate2Metadata,
  TEMPLATE2_BASE_PATH,
} from "@/templates/template2/umarella-data";

const ctx = demoContext(TEMPLATE2_BASE_PATH);

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate2Metadata(["about"], ctx);
}

export default async function Template2AboutRoute() {
  const data = await getTemplate2AboutPageData(ctx);
  if (!data) notFound();
  return <Template2AboutPage data={data} />;
}
