import { Template3EventsPage } from "@/templates/template3/Template3EventsPage";
import { getTemplate3EventsData } from "@/templates/template3/umarella-data";

export default async function Template3PrivateEventsRoutePage() {
  const data = await getTemplate3EventsData();
  return <Template3EventsPage data={data} />;
}
