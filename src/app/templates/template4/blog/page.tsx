import type { Metadata } from "next";
import { Template4BlogPage } from "@/templates/template4/Template4BlogPage";
import { getTemplate4BlogIndexData } from "@/templates/template4/umarella-data";

export const metadata: Metadata = {
  title: "Blog · Casa Demo",
  description: "Stories from our kitchen, suppliers, and dining rooms.",
};

export default async function Template4BlogRoute() {
  const data = await getTemplate4BlogIndexData();
  return <Template4BlogPage data={data} />;
}
