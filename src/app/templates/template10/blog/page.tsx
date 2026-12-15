import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template10BlogPage } from "@/templates/template10/Template10BlogPage";
import { TEMPLATE10_BASE_PATH } from "@/templates/template10/data";
import {
  getTemplate10BlogIndexData,
  getTemplate10Metadata,
} from "@/templates/template10/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate10Metadata(["blog"], demoContext(TEMPLATE10_BASE_PATH));
}

export default async function Template10BlogRoute() {
  const data = await getTemplate10BlogIndexData(
    demoContext(TEMPLATE10_BASE_PATH)
  );
  if (!data) notFound();
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f2efe7]" />}>
      <Template10BlogPage data={data} />
    </Suspense>
  );
}
