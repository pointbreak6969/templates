import { demoContext } from "@/shared/site-context";
import { Template8Home } from "@/templates/template8/Template8Home";
import { TEMPLATE8_BASE_PATH } from "@/templates/template8/data";
import { getTemplate8HomeData } from "@/templates/template8/umarella-data";

export default async function Template8HomePage() {
  const data = await getTemplate8HomeData(demoContext(TEMPLATE8_BASE_PATH));
  return <Template8Home data={data} />;
}
