import { demoContext } from "@/shared/site-context";
import { Template6Home } from "@/templates/template6/Template6Home";
import { TEMPLATE6_BASE_PATH } from "@/templates/template6/data";
import { getTemplate6HomeData } from "@/templates/template6/umarella-data";

export default async function Template6HomePage() {
  const data = await getTemplate6HomeData(demoContext(TEMPLATE6_BASE_PATH));
  return <Template6Home data={data} />;
}
