import { Template1BlogPage } from "@/templates/template1/Template1BlogPage";
import {
  getTemplate1ChromeData,
  getUmarellaPosts,
} from "@/templates/template1/umarella-data";

export default async function Template1BlogRoutePage() {
  const [chrome, postsData] = await Promise.all([
    getTemplate1ChromeData(),
    getUmarellaPosts(),
  ]);

  return <Template1BlogPage chrome={chrome} posts={postsData.data} />;
}
