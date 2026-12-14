import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Template4BlogPage } from "@/templates/template4/Template4BlogPage";
import {
  getTemplate4BlogIndexData,
  getTemplate4Metadata,
} from "@/templates/template4/umarella-data";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";
import { demoContext } from "@/shared/site-context";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate4Metadata(["blog"], demoContext(TEMPLATE4_BASE_PATH));
}

export default async function Template4BlogRoute() {
  const data = await getTemplate4BlogIndexData(
    demoContext(TEMPLATE4_BASE_PATH)
  );
  if (!data) notFound();
  return <Template4BlogPage data={data} />;
}
