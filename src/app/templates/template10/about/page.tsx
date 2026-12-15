import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template10AboutPage } from "@/templates/template10/Template10AboutPage";
import { TEMPLATE10_BASE_PATH } from "@/templates/template10/data";
import {
  getTemplate10AboutData,
  getTemplate10Metadata,
} from "@/templates/template10/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate10Metadata(["about"], demoContext(TEMPLATE10_BASE_PATH));
}

export default async function Template10AboutRoute() {
  const data = await getTemplate10AboutData(demoContext(TEMPLATE10_BASE_PATH));
  if (!data) notFound();
  return <Template10AboutPage data={data} />;
}
