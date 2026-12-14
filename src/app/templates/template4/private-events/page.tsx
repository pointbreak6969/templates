import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Template4EventsPage } from "@/templates/template4/Template4EventsPage";
import {
  getTemplate4EventsData,
  getTemplate4Metadata,
} from "@/templates/template4/umarella-data";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";
import { demoContext } from "@/shared/site-context";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate4Metadata(
    ["private-events"],
    demoContext(TEMPLATE4_BASE_PATH)
  );
}

export default async function Template4PrivateEventsRoute() {
  const data = await getTemplate4EventsData(demoContext(TEMPLATE4_BASE_PATH));
  if (!data) notFound();
  return <Template4EventsPage data={data} />;
}
