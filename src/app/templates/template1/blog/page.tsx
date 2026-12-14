import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template1BlogPage } from "@/templates/template1/Template1BlogPage";
import { getTemplate1BlogIndexData } from "@/templates/template1/umarella-data";

const SITE_CTX = demoContext("/templates/template1");

export default async function Template1BlogRoutePage() {
  const data = await getTemplate1BlogIndexData(SITE_CTX);
  if (!data) notFound();

  return <Template1BlogPage chrome={data.chrome} posts={data.posts} />;
}
