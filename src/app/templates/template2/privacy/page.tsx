import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template2PrivacyPage } from "@/templates/template2/Template2PrivacyPage";
import {
  getTemplate2Metadata,
  getTemplate2PrivacyPageData,
  TEMPLATE2_BASE_PATH,
} from "@/templates/template2/umarella-data";

const ctx = demoContext(TEMPLATE2_BASE_PATH);

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate2Metadata(["privacy"], ctx);
}

export default async function Template2PrivacyRoute() {
  const data = await getTemplate2PrivacyPageData(ctx);
  if (!data) notFound();

  return (
    <Template2PrivacyPage
      chrome={data.chrome}
      title={data.title}
      excerpt={data.excerpt}
      contentHtml={data.contentHtml}
    />
  );
}
