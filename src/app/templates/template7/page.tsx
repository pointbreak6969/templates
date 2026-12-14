import { demoContext } from "@/shared/site-context";
import { Template7Home } from "@/templates/template7/Template7Home";
import { TEMPLATE7_BASE_PATH } from "@/templates/template7/data";
import { getTemplate7HomeData } from "@/templates/template7/umarella-data";

export default async function Template7HomePage() {
  const data = await getTemplate7HomeData(demoContext(TEMPLATE7_BASE_PATH));
  return <Template7Home data={data} />;
}
