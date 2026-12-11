import { Template3AboutPage } from "@/templates/template3/Template3AboutPage";
import { getTemplate3AboutData } from "@/templates/template3/umarella-data";

export default async function Template3AboutRoutePage() {
  const data = await getTemplate3AboutData();
  return <Template3AboutPage data={data} />;
}
