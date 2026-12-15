import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template9PrivacyPage } from "@/templates/template9/Template9PrivacyPage";
import { TEMPLATE9_BASE_PATH } from "@/templates/template9/data";
import {
  getTemplate9Metadata,
  getTemplate9PrivacyPageData,
} from "@/templates/template9/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate9Metadata(["privacy"], demoContext(TEMPLATE9_BASE_PATH));
}

export default async function Template9PrivacyRoute() {
  const data = await getTemplate9PrivacyPageData(
    demoContext(TEMPLATE9_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template9PrivacyPage
      chrome={data.chrome}
      title={data.title}
      excerpt={data.excerpt}
      contentHtml={data.contentHtml}
      bannerImage={data.bannerImage}
    />
  );
}
