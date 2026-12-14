import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template7BlogPage } from "@/templates/template7/Template7BlogPage";
import { TEMPLATE7_BASE_PATH } from "@/templates/template7/data";
import {
  getTemplate7BlogIndexData,
  getTemplate7Metadata,
} from "@/templates/template7/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate7Metadata(["blog"], demoContext(TEMPLATE7_BASE_PATH));
}

export default async function Template7BlogRoute() {
  const data = await getTemplate7BlogIndexData(
    demoContext(TEMPLATE7_BASE_PATH)
  );
  if (!data) notFound();
  return <Template7BlogPage data={data} />;
}
