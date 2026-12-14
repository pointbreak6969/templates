import { demoContext } from "@/shared/site-context";
import { Template2Home } from "@/templates/template2/Template2Home";
import {
  getTemplate2HomeData,
  TEMPLATE2_BASE_PATH,
} from "@/templates/template2/umarella-data";

const ctx = demoContext(TEMPLATE2_BASE_PATH);

export default async function Template2Page() {
  const data = await getTemplate2HomeData(ctx);
  return <Template2Home data={data} />;
}
