import type { Metadata } from "next";
import { Template4PrivacyPage } from "@/templates/template4/Template4PrivacyPage";
import { getTemplate4PrivacyPageData } from "@/templates/template4/umarella-data";

export const metadata: Metadata = {
  title: "Privacy Policy · Casa Demo",
  description: "Privacy and booking data policy at Casa Demo.",
};

export default async function Template4PrivacyRoute() {
  const { chrome, title, excerpt, contentHtml, bannerImage } =
    await getTemplate4PrivacyPageData();

  return (
    <Template4PrivacyPage
      chrome={chrome}
      title={title}
      excerpt={excerpt}
      contentHtml={contentHtml}
      bannerImage={bannerImage}
    />
  );
}
