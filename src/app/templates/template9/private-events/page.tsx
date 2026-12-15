import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template9EventsPage } from "@/templates/template9/Template9EventsPage";
import { TEMPLATE9_BASE_PATH } from "@/templates/template9/data";
import {
  getTemplate9EventsData,
  getTemplate9Metadata,
} from "@/templates/template9/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate9Metadata(
    ["private-events"],
    demoContext(TEMPLATE9_BASE_PATH)
  );
}

export default async function Template9PrivateEventsRoute() {
  const data = await getTemplate9EventsData(demoContext(TEMPLATE9_BASE_PATH));
  if (!data) notFound();
  return <Template9EventsPage data={data} />;
}
