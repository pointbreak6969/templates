import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template5EventsPage } from "@/templates/template5/Template5EventsPage";
import { TEMPLATE5_BASE_PATH } from "@/templates/template5/data";
import {
  getTemplate5EventsData,
  getTemplate5Metadata,
} from "@/templates/template5/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate5Metadata(
    ["private-events"],
    demoContext(TEMPLATE5_BASE_PATH)
  );
}

export default async function Template5PrivateEventsRoute() {
  const data = await getTemplate5EventsData(demoContext(TEMPLATE5_BASE_PATH));
  if (!data) notFound();
  return <Template5EventsPage data={data} />;
}
