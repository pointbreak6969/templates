import type { Metadata } from "next";
import { Template2PrivacyPage } from "@/templates/template2/Template2PrivacyPage";
import { getTemplate2PrivacyPageData } from "@/templates/template2/umarella-data";

export const metadata: Metadata = {
  title: "Privacy Policy · Casa Demo",
  description: "Privacy and booking data policy at Casa Demo.",
};

export default async function Template2PrivacyRoute() {
  const { chrome, title, excerpt, contentHtml } =
    await getTemplate2PrivacyPageData();

  return (
    <Template2PrivacyPage
      chrome={chrome}
      title={title}
      excerpt={excerpt}
      contentHtml={contentHtml}
    />
  );
}
