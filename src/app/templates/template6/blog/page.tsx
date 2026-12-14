import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template6BlogPage } from "@/templates/template6/Template6BlogPage";
import { TEMPLATE6_BASE_PATH } from "@/templates/template6/data";
import {
  getTemplate6BlogIndexData,
  getTemplate6Metadata,
} from "@/templates/template6/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate6Metadata(["blog"], demoContext(TEMPLATE6_BASE_PATH));
}

export default async function Template6BlogRoute() {
  const data = await getTemplate6BlogIndexData(
    demoContext(TEMPLATE6_BASE_PATH)
  );
  if (!data) notFound();
  return <Template6BlogPage data={data} />;
}
