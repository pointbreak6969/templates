import { Template3Home } from "@/templates/template3/Template3Home";
import { getTemplate3HomeData } from "@/templates/template3/umarella-data";

export default async function Template3Page() {
  const data = await getTemplate3HomeData();
  return <Template3Home data={data} />;
}
