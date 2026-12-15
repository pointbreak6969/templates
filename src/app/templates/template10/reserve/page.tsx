import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext, type SiteSearchParams } from "@/shared/site-context";
import { Template10ReservePage } from "@/templates/template10/Template10ReservePage";
import { TEMPLATE10_BASE_PATH } from "@/templates/template10/data";
import {
  getTemplate10Metadata,
  getTemplate10ReservePageData,
} from "@/templates/template10/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate10Metadata(["reserve"], demoContext(TEMPLATE10_BASE_PATH));
}

async function ReserveContent({
  searchParams,
}: {
  searchParams: Promise<SiteSearchParams>;
}) {
  const data = await getTemplate10ReservePageData(
    demoContext(TEMPLATE10_BASE_PATH)
  );
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const branchParam = resolvedSearch.branch;
  const initialBranchSlug =
    typeof branchParam === "string" ? branchParam : undefined;

  return (
    <Template10ReservePage
      chrome={data.chrome}
      restaurant={data.restaurant}
      initialAvailability={data.initialAvailability}
      bannerImage={data.bannerImage}
      initialBranchSlug={initialBranchSlug}
    />
  );
}

export default function Template10ReserveRoute({
  searchParams,
}: PageProps<"/templates/template10/reserve">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f2efe7]" />}>
      <ReserveContent searchParams={searchParams} />
    </Suspense>
  );
}
