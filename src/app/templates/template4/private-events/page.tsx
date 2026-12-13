import type { Metadata } from "next";
import { Template4EventsPage } from "@/templates/template4/Template4EventsPage";
import { getTemplate4EventsData } from "@/templates/template4/umarella-data";

export const metadata: Metadata = {
  title: "Private Events · Casa Demo",
  description: "Private dining room, group menus, and celebrations.",
};

export default async function Template4PrivateEventsRoute() {
  const data = await getTemplate4EventsData();
  return <Template4EventsPage data={data} />;
}
