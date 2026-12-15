import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template9AboutPage } from "@/templates/template9/Template9AboutPage";
import { TEMPLATE9_BASE_PATH } from "@/templates/template9/data";
import {
  getTemplate9AboutData,
  getTemplate9Metadata,
} from "@/templates/template9/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate9Metadata(["about"], demoContext(TEMPLATE9_BASE_PATH));
}

export default async function Template9AboutRoute() {
  const data = await getTemplate9AboutData(demoContext(TEMPLATE9_BASE_PATH));
  if (!data) notFound();
  return <Template9AboutPage data={data} />;
}
