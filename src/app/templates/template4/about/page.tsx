import type { Metadata } from "next";
import { Template4AboutPage } from "@/templates/template4/Template4AboutPage";
import { getTemplate4AboutData } from "@/templates/template4/umarella-data";

export const metadata: Metadata = {
  title: "About · Casa Demo",
  description: "Our story, charcoal grill kitchen, and team.",
};

export default async function Template4AboutRoute() {
  const data = await getTemplate4AboutData();
  return <Template4AboutPage data={data} />;
}
