import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template6PrivacyPage } from "@/templates/template6/Template6PrivacyPage";
import { TEMPLATE6_BASE_PATH } from "@/templates/template6/data";
import {
  getTemplate6Metadata,
  getTemplate6PrivacyPageData,
} from "@/templates/template6/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate6Metadata(["privacy"], demoContext(TEMPLATE6_BASE_PATH));
}

export default async function Template6PrivacyRoute() {
  const data = await getTemplate6PrivacyPageData(
    demoContext(TEMPLATE6_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template6PrivacyPage
      chrome={data.chrome}
      title={data.title}
      excerpt={data.excerpt}
      contentHtml={data.contentHtml}
      bannerImage={data.bannerImage}
    />
  );
}
