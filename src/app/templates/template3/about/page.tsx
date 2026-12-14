import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE3_BASE_PATH } from "@/templates/template3/data";
import { Template3AboutPage } from "@/templates/template3/Template3AboutPage";
import { getTemplate3AboutData } from "@/templates/template3/umarella-data";

export default async function Template3AboutRoutePage() {
  const data = await getTemplate3AboutData(demoContext(TEMPLATE3_BASE_PATH));
  if (!data) notFound();

  return <Template3AboutPage data={data} />;
}
