import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Template4ReservePage } from "@/templates/template4/Template4ReservePage";
import {
  getTemplate4Metadata,
  getTemplate4ReservePageData,
} from "@/templates/template4/umarella-data";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";
import { demoContext, type SiteSearchParams } from "@/shared/site-context";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate4Metadata(["reserve"], demoContext(TEMPLATE4_BASE_PATH));
}

async function ReserveContent({
  searchParams,
}: {
  searchParams: Promise<SiteSearchParams>;
}) {
  // The data function returns null when reservations are disabled, so the
  // availability endpoint is never called for walk-in-only restaurants.
  const data = await getTemplate4ReservePageData(
    demoContext(TEMPLATE4_BASE_PATH)
  );
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const branchParam = resolvedSearch.branch;
  const initialBranchSlug =
    typeof branchParam === "string" ? branchParam : undefined;

  return (
    <Template4ReservePage
      chrome={data.chrome}
      restaurant={data.restaurant}
      initialAvailability={data.initialAvailability}
      bannerImage={data.bannerImage}
      initialBranchSlug={initialBranchSlug}
    />
  );
}

export default function Template4ReserveRoute({
  searchParams,
}: PageProps<"/templates/template4/reserve">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ReserveContent searchParams={searchParams} />
    </Suspense>
  );
}
