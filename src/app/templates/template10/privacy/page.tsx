import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template10PrivacyPage } from "@/templates/template10/Template10PrivacyPage";
import { TEMPLATE10_BASE_PATH } from "@/templates/template10/data";
import {
  getTemplate10Metadata,
  getTemplate10PrivacyPageData,
} from "@/templates/template10/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate10Metadata(["privacy"], demoContext(TEMPLATE10_BASE_PATH));
}

export default async function Template10PrivacyRoute() {
  const data = await getTemplate10PrivacyPageData(
    demoContext(TEMPLATE10_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template10PrivacyPage
      chrome={data.chrome}
      title={data.title}
      excerpt={data.excerpt}
      contentHtml={data.contentHtml}
      bannerImage={data.bannerImage}
    />
  );
}

