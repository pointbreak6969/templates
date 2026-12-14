import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template6AboutPage } from "@/templates/template6/Template6AboutPage";
import { TEMPLATE6_BASE_PATH } from "@/templates/template6/data";
import {
  getTemplate6AboutData,
  getTemplate6Metadata,
} from "@/templates/template6/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate6Metadata(["about"], demoContext(TEMPLATE6_BASE_PATH));
}

export default async function Template6AboutRoute() {
  const data = await getTemplate6AboutData(demoContext(TEMPLATE6_BASE_PATH));
  if (!data) notFound();
  return <Template6AboutPage data={data} />;
}
