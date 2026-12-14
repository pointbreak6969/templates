import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template5AboutPage } from "@/templates/template5/Template5AboutPage";
import { TEMPLATE5_BASE_PATH } from "@/templates/template5/data";
import {
  getTemplate5AboutData,
  getTemplate5Metadata,
} from "@/templates/template5/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate5Metadata(["about"], demoContext(TEMPLATE5_BASE_PATH));
}

export default async function Template5AboutRoute() {
  const data = await getTemplate5AboutData(demoContext(TEMPLATE5_BASE_PATH));
  if (!data) notFound();
  return <Template5AboutPage data={data} />;
}
