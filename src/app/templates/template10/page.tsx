import { demoContext } from "@/shared/site-context";
import { Template10Home } from "@/templates/template10/Template10Home";
import { TEMPLATE10_BASE_PATH } from "@/templates/template10/data";
import { getTemplate10HomeData } from "@/templates/template10/umarella-data";

export default async function Template10HomePage() {
  const data = await getTemplate10HomeData(demoContext(TEMPLATE10_BASE_PATH));
  return <Template10Home data={data} />;
}
