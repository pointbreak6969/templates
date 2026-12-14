import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template2EventsPage } from "@/templates/template2/Template2EventsPage";
import {
  getTemplate2EventsPageData,
  getTemplate2Metadata,
  TEMPLATE2_BASE_PATH,
} from "@/templates/template2/umarella-data";

const ctx = demoContext(TEMPLATE2_BASE_PATH);

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate2Metadata(["private-events"], ctx);
}

export default async function Template2PrivateEventsRoute() {
  const data = await getTemplate2EventsPageData(ctx);
  if (!data) notFound();
  return <Template2EventsPage data={data} />;
}
