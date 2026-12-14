import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE3_BASE_PATH } from "@/templates/template3/data";
import { Template3EventsPage } from "@/templates/template3/Template3EventsPage";
import { getTemplate3EventsData } from "@/templates/template3/umarella-data";

export default async function Template3PrivateEventsRoutePage() {
  const data = await getTemplate3EventsData(demoContext(TEMPLATE3_BASE_PATH));
  if (!data) notFound();

  return <Template3EventsPage data={data} />;
}
