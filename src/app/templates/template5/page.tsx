import { demoContext } from "@/shared/site-context";
import { Template5Home } from "@/templates/template5/Template5Home";
import { TEMPLATE5_BASE_PATH } from "@/templates/template5/data";
import { getTemplate5HomeData } from "@/templates/template5/umarella-data";

export default async function Template5HomePage() {
  const data = await getTemplate5HomeData(demoContext(TEMPLATE5_BASE_PATH));
  return <Template5Home data={data} />;
}
