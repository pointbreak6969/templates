import { demoContext } from "@/shared/site-context";
import { TEMPLATE3_BASE_PATH } from "@/templates/template3/data";
import { Template3Home } from "@/templates/template3/Template3Home";
import { getTemplate3HomeData } from "@/templates/template3/umarella-data";

export default async function Template3Page() {
  const data = await getTemplate3HomeData(demoContext(TEMPLATE3_BASE_PATH));
  return <Template3Home data={data} />;
}
