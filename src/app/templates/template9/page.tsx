import { demoContext } from "@/shared/site-context";
import { Template9Home } from "@/templates/template9/Template9Home";
import { TEMPLATE9_BASE_PATH } from "@/templates/template9/data";
import { getTemplate9HomeData } from "@/templates/template9/umarella-data";

export default async function Template9HomePage() {
  const data = await getTemplate9HomeData(demoContext(TEMPLATE9_BASE_PATH));
  return <Template9Home data={data} />;
}
