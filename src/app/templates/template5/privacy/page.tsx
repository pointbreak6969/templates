import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template5PrivacyPage } from "@/templates/template5/Template5PrivacyPage";
import { TEMPLATE5_BASE_PATH } from "@/templates/template5/data";
import {
  getTemplate5Metadata,
  getTemplate5PrivacyPageData,
} from "@/templates/template5/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate5Metadata(["privacy"], demoContext(TEMPLATE5_BASE_PATH));
}

export default async function Template5PrivacyRoute() {
  const data = await getTemplate5PrivacyPageData(
    demoContext(TEMPLATE5_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template5PrivacyPage
      chrome={data.chrome}
      title={data.title}
      excerpt={data.excerpt}
      contentHtml={data.contentHtml}
      bannerImage={data.bannerImage}
    />
  );
}
