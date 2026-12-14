import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template5BlogPage } from "@/templates/template5/Template5BlogPage";
import { TEMPLATE5_BASE_PATH } from "@/templates/template5/data";
import {
  getTemplate5BlogIndexData,
  getTemplate5Metadata,
} from "@/templates/template5/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate5Metadata(["blog"], demoContext(TEMPLATE5_BASE_PATH));
}

export default async function Template5BlogRoute() {
  const data = await getTemplate5BlogIndexData(
    demoContext(TEMPLATE5_BASE_PATH)
  );
  if (!data) notFound();
  return <Template5BlogPage data={data} />;
}
