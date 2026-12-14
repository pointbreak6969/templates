import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Template4PrivacyPage } from "@/templates/template4/Template4PrivacyPage";
import {
  getTemplate4Metadata,
  getTemplate4PrivacyPageData,
} from "@/templates/template4/umarella-data";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";
import { demoContext } from "@/shared/site-context";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate4Metadata(["privacy"], demoContext(TEMPLATE4_BASE_PATH));
}

export default async function Template4PrivacyRoute() {
  const data = await getTemplate4PrivacyPageData(
    demoContext(TEMPLATE4_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template4PrivacyPage
      chrome={data.chrome}
      title={data.title}
      excerpt={data.excerpt}
      contentHtml={data.contentHtml}
      bannerImage={data.bannerImage}
    />
  );
}
