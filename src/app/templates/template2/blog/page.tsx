import type { Metadata } from "next";
import { Template2BlogPage } from "@/templates/template2/Template2BlogPage";
import {
  getTemplate2ChromeData,
  getTemplate2Posts,
} from "@/templates/template2/umarella-data";

export const metadata: Metadata = {
  title: "Journal · Casa Demo",
  description:
    "Stories from the kitchen, seasonal menus, suppliers, and evenings at Casa Demo.",
};

export default async function Template2BlogRoute() {
  const [chrome, postsData] = await Promise.all([
    getTemplate2ChromeData(),
    getTemplate2Posts(),
  ]);

  return <Template2BlogPage chrome={chrome} posts={postsData.data} />;
}
