import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template7AboutPage } from "@/templates/template7/Template7AboutPage";
import { TEMPLATE7_BASE_PATH } from "@/templates/template7/data";
import {
  getTemplate7AboutData,
  getTemplate7Metadata,
} from "@/templates/template7/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate7Metadata(["about"], demoContext(TEMPLATE7_BASE_PATH));
}

export default async function Template7AboutRoute() {
  const data = await getTemplate7AboutData(demoContext(TEMPLATE7_BASE_PATH));
  if (!data) notFound();
  return <Template7AboutPage data={data} />;
}
