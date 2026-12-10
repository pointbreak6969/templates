import { Template1Home } from "@/templates/template1/Template1Home";
import { getTemplate1HomeData } from "@/templates/template1/umarella-data";

export default async function Template1Page() {
  const data = await getTemplate1HomeData();
  return <Template1Home data={data} />;
}
