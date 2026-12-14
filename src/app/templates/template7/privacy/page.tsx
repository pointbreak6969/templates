import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template7PrivacyPage } from "@/templates/template7/Template7PrivacyPage";
import { TEMPLATE7_BASE_PATH } from "@/templates/template7/data";
import {
  getTemplate7Metadata,
  getTemplate7PrivacyPageData,
} from "@/templates/template7/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate7Metadata(["privacy"], demoContext(TEMPLATE7_BASE_PATH));
}

export default async function Template7PrivacyRoute() {
  const data = await getTemplate7PrivacyPageData(
    demoContext(TEMPLATE7_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template7PrivacyPage
      chrome={data.chrome}
      title={data.title}
      excerpt={data.excerpt}
      contentHtml={data.contentHtml}
      bannerImage={data.bannerImage}
    />
  );
}
