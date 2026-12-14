import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template2BlogPage } from "@/templates/template2/Template2BlogPage";
import {
  getTemplate2BlogPageData,
  TEMPLATE2_BASE_PATH,
} from "@/templates/template2/umarella-data";

const ctx = demoContext(TEMPLATE2_BASE_PATH);

export default async function Template2BlogRoute() {
  const data = await getTemplate2BlogPageData(ctx);
  if (!data) notFound();

  return <Template2BlogPage chrome={data.chrome} posts={data.posts} />;
}
