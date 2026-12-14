import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template7EventsPage } from "@/templates/template7/Template7EventsPage";
import { TEMPLATE7_BASE_PATH } from "@/templates/template7/data";
import {
  getTemplate7EventsData,
  getTemplate7Metadata,
} from "@/templates/template7/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate7Metadata(
    ["private-events"],
    demoContext(TEMPLATE7_BASE_PATH)
  );
}

export default async function Template7PrivateEventsRoute() {
  const data = await getTemplate7EventsData(demoContext(TEMPLATE7_BASE_PATH));
  if (!data) notFound();
  return <Template7EventsPage data={data} />;
}
