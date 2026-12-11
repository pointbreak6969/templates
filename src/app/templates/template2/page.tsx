import { Template2Home } from "@/templates/template2/Template2Home";
import { getTemplate2HomeData } from "@/templates/template2/umarella-data";

export default async function Template2Page() {
  const data = await getTemplate2HomeData();
  return <Template2Home data={data} />;
}
