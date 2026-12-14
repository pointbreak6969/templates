import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext, type SiteSearchParams } from "@/shared/site-context";
import { Template8ReservePage } from "@/templates/template8/Template8ReservePage";
import { TEMPLATE8_BASE_PATH } from "@/templates/template8/data";
import {
  getTemplate8Metadata,
  getTemplate8ReservePageData,
} from "@/templates/template8/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate8Metadata(["reserve"], demoContext(TEMPLATE8_BASE_PATH));
}

async function ReserveContent({
  searchParams,
}: {
  searchParams: Promise<SiteSearchParams>;
}) {
  const data = await getTemplate8ReservePageData(
    demoContext(TEMPLATE8_BASE_PATH)
  );
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const branchParam = resolvedSearch.branch;
  const initialBranchSlug =
    typeof branchParam === "string" ? branchParam : undefined;

  return (
    <Template8ReservePage
      chrome={data.chrome}
      restaurant={data.restaurant}
      initialAvailability={data.initialAvailability}
      bannerImage={data.bannerImage}
      initialBranchSlug={initialBranchSlug}
    />
  );
}

export default function Template8ReserveRoute({
  searchParams,
}: PageProps<"/templates/template8/reserve">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ReserveContent searchParams={searchParams} />
    </Suspense>
  );
}
