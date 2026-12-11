import type { Metadata } from "next";
import { Template2MenuPage } from "@/templates/template2/Template2MenuPage";
import { getTemplate2MenuPageData } from "@/templates/template2/umarella-data";

export const metadata: Metadata = {
  title: "Menu · Casa Demo",
  description:
    "Explore appetizers, main courses, desserts, and drinks at Casa Demo.",
};

export default async function Template2MenuRoute() {
  const data = await getTemplate2MenuPageData();
  return <Template2MenuPage data={data} />;
}
