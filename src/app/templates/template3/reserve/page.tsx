import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext, type SiteSearchParams } from "@/shared/site-context";
import { TEMPLATE3_BASE_PATH } from "@/templates/template3/data";
import { Template3ReservePage } from "@/templates/template3/Template3ReservePage";
import {
  getTemplate3Metadata,
  getTemplate3ReservePageData,
} from "@/templates/template3/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate3Metadata(["reserve"], demoContext(TEMPLATE3_BASE_PATH));
}

type ReservePageData = NonNullable<
  Awaited<ReturnType<typeof getTemplate3ReservePageData>>
>;

async function ReserveContent({
  data,
  searchParams,
}: {
  data: ReservePageData;
  searchParams: Promise<SiteSearchParams>;
}) {
  const resolvedSearch = await searchParams;
  const branch =
    typeof resolvedSearch.branch === "string" ? resolvedSearch.branch : undefined;

  return (
    <Template3ReservePage
      chrome={data.chrome}
      restaurant={data.restaurant}
      initialAvailability={data.initialAvailability}
      bannerImage={data.bannerImage}
      initialBranchSlug={branch}
    />
  );
}

export default async function Template3ReserveRoute({
  searchParams,
}: PageProps<"/templates/template3/reserve">) {
  // Returns null for walk-in restaurants before /availability is fetched,
  // and 404s before the Suspense boundary starts streaming.
  const data = await getTemplate3ReservePageData(
    demoContext(TEMPLATE3_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4EBDD]" />}>
      <ReserveContent data={data} searchParams={searchParams} />
    </Suspense>
  );
}
