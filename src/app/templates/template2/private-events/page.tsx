import type { Metadata } from "next";
import { Template2EventsPage } from "@/templates/template2/Template2EventsPage";
import { getTemplate2EventsPageData } from "@/templates/template2/umarella-data";

export const metadata: Metadata = {
  title: "Private Events · Casa Demo",
  description:
    "Host birthdays, weddings, and private dinners upstairs at Casa Demo.",
};

export default async function Template2PrivateEventsRoute() {
  const data = await getTemplate2EventsPageData();
  return <Template2EventsPage data={data} />;
}
