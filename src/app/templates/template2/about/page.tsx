import type { Metadata } from "next";
import { Template2AboutPage } from "@/templates/template2/Template2AboutPage";
import { getTemplate2AboutPageData } from "@/templates/template2/umarella-data";

export const metadata: Metadata = {
  title: "About Us · Casa Demo",
  description:
    "Our story since 2009, kitchen team, and oak charcoal philosophy at Casa Demo.",
};

export default async function Template2AboutRoute() {
  const data = await getTemplate2AboutPageData();
  return <Template2AboutPage data={data} />;
}
