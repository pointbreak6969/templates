import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template8AboutPage } from "@/templates/template8/Template8AboutPage";
import { TEMPLATE8_BASE_PATH } from "@/templates/template8/data";
import {
  getTemplate8AboutData,
  getTemplate8Metadata,
} from "@/templates/template8/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate8Metadata(["about"], demoContext(TEMPLATE8_BASE_PATH));
}

export default async function Template8AboutRoute() {
  const data = await getTemplate8AboutData(demoContext(TEMPLATE8_BASE_PATH));
  if (!data) notFound();
  return <Template8AboutPage data={data} />;
}
