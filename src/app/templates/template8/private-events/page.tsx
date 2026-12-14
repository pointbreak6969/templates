import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template8EventsPage } from "@/templates/template8/Template8EventsPage";
import { TEMPLATE8_BASE_PATH } from "@/templates/template8/data";
import {
  getTemplate8EventsData,
  getTemplate8Metadata,
} from "@/templates/template8/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate8Metadata(
    ["private-events"],
    demoContext(TEMPLATE8_BASE_PATH)
  );
}

export default async function Template8PrivateEventsRoute() {
  const data = await getTemplate8EventsData(demoContext(TEMPLATE8_BASE_PATH));
  if (!data) notFound();
  return <Template8EventsPage data={data} />;
}
