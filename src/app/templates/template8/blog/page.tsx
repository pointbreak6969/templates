import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template8BlogPage } from "@/templates/template8/Template8BlogPage";
import { TEMPLATE8_BASE_PATH } from "@/templates/template8/data";
import {
  getTemplate8BlogIndexData,
  getTemplate8Metadata,
} from "@/templates/template8/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate8Metadata(["blog"], demoContext(TEMPLATE8_BASE_PATH));
}

export default async function Template8BlogRoute() {
  const data = await getTemplate8BlogIndexData(
    demoContext(TEMPLATE8_BASE_PATH)
  );
  if (!data) notFound();
  return <Template8BlogPage data={data} />;
}
