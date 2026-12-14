import { demoContext } from "@/shared/site-context";
import { Template1Home } from "@/templates/template1/Template1Home";
import { getTemplate1HomeData } from "@/templates/template1/umarella-data";

const SITE_CTX = demoContext("/templates/template1");

export default async function Template1Page() {
  const data = await getTemplate1HomeData(SITE_CTX);
  return <Template1Home data={data} />;
}
