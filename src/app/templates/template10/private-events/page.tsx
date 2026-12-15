import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template10EventsPage } from "@/templates/template10/Template10EventsPage";
import { TEMPLATE10_BASE_PATH } from "@/templates/template10/data";
import {
  getTemplate10EventsData,
  getTemplate10Metadata,
} from "@/templates/template10/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate10Metadata(
    ["private-events"],
    demoContext(TEMPLATE10_BASE_PATH)
  );
}

export default async function Template10PrivateEventsRoute() {
  const data = await getTemplate10EventsData(demoContext(TEMPLATE10_BASE_PATH));
  if (!data) notFound();
  return <Template10EventsPage data={data} />;
}
