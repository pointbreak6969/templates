import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext, type SiteSearchParams } from "@/shared/site-context";
import { Template7ReservePage } from "@/templates/template7/Template7ReservePage";
import { TEMPLATE7_BASE_PATH } from "@/templates/template7/data";
import {
  getTemplate7Metadata,
  getTemplate7ReservePageData,
} from "@/templates/template7/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate7Metadata(["reserve"], demoContext(TEMPLATE7_BASE_PATH));
}

async function ReserveContent({
  searchParams,
}: {
  searchParams: Promise<SiteSearchParams>;
}) {
  const data = await getTemplate7ReservePageData(
    demoContext(TEMPLATE7_BASE_PATH)
  );
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const branchParam = resolvedSearch.branch;
  const initialBranchSlug =
    typeof branchParam === "string" ? branchParam : undefined;

  return (
    <Template7ReservePage
      chrome={data.chrome}
      restaurant={data.restaurant}
      initialAvailability={data.initialAvailability}
      bannerImage={data.bannerImage}
      initialBranchSlug={initialBranchSlug}
    />
  );
}

export default function Template7ReserveRoute({
  searchParams,
}: PageProps<"/templates/template7/reserve">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ReserveContent searchParams={searchParams} />
    </Suspense>
  );
}
