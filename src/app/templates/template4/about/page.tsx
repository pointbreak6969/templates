import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Template4AboutPage } from "@/templates/template4/Template4AboutPage";
import {
  getTemplate4AboutData,
  getTemplate4Metadata,
} from "@/templates/template4/umarella-data";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";
import { demoContext } from "@/shared/site-context";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate4Metadata(["about"], demoContext(TEMPLATE4_BASE_PATH));
}

export default async function Template4AboutRoute() {
  const data = await getTemplate4AboutData(demoContext(TEMPLATE4_BASE_PATH));
  if (!data) notFound();
  return <Template4AboutPage data={data} />;
}
