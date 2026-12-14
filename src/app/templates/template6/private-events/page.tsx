import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template6EventsPage } from "@/templates/template6/Template6EventsPage";
import { TEMPLATE6_BASE_PATH } from "@/templates/template6/data";
import {
  getTemplate6EventsData,
  getTemplate6Metadata,
} from "@/templates/template6/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate6Metadata(
    ["private-events"],
    demoContext(TEMPLATE6_BASE_PATH)
  );
}

export default async function Template6PrivateEventsRoute() {
  const data = await getTemplate6EventsData(demoContext(TEMPLATE6_BASE_PATH));
  if (!data) notFound();
  return <Template6EventsPage data={data} />;
}
