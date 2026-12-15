import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext, type SiteSearchParams } from "@/shared/site-context";
import { Template9ReservePage } from "@/templates/template9/Template9ReservePage";
import { TEMPLATE9_BASE_PATH } from "@/templates/template9/data";
import {
  getTemplate9Metadata,
  getTemplate9ReservePageData,
} from "@/templates/template9/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate9Metadata(["reserve"], demoContext(TEMPLATE9_BASE_PATH));
}

async function ReserveContent({
  searchParams,
}: {
  searchParams: Promise<SiteSearchParams>;
}) {
  const data = await getTemplate9ReservePageData(
    demoContext(TEMPLATE9_BASE_PATH)
  );
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const branchParam = resolvedSearch.branch;
  const initialBranchSlug =
    typeof branchParam === "string" ? branchParam : undefined;

  return (
    <Template9ReservePage
      chrome={data.chrome}
      restaurant={data.restaurant}
      initialAvailability={data.initialAvailability}
      bannerImage={data.bannerImage}
      initialBranchSlug={initialBranchSlug}
    />
  );
}

export default function Template9ReserveRoute({
  searchParams,
}: PageProps<"/templates/template9/reserve">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ReserveContent searchParams={searchParams} />
    </Suspense>
  );
}
