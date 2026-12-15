import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template9BlogPage } from "@/templates/template9/Template9BlogPage";
import { TEMPLATE9_BASE_PATH } from "@/templates/template9/data";
import {
  getTemplate9BlogIndexData,
  getTemplate9Metadata,
} from "@/templates/template9/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate9Metadata(["blog"], demoContext(TEMPLATE9_BASE_PATH));
}

export default async function Template9BlogRoute() {
  const data = await getTemplate9BlogIndexData(
    demoContext(TEMPLATE9_BASE_PATH)
  );
  if (!data) notFound();
  return <Template9BlogPage data={data} />;
}
