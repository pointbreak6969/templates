import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template8PrivacyPage } from "@/templates/template8/Template8PrivacyPage";
import { TEMPLATE8_BASE_PATH } from "@/templates/template8/data";
import {
  getTemplate8Metadata,
  getTemplate8PrivacyPageData,
} from "@/templates/template8/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate8Metadata(["privacy"], demoContext(TEMPLATE8_BASE_PATH));
}

export default async function Template8PrivacyRoute() {
  const data = await getTemplate8PrivacyPageData(
    demoContext(TEMPLATE8_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template8PrivacyPage
      chrome={data.chrome}
      title={data.title}
      excerpt={data.excerpt}
      contentHtml={data.contentHtml}
      bannerImage={data.bannerImage}
    />
  );
}
