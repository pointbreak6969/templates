import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext, type SiteSearchParams } from "@/shared/site-context";
import { Template5ReservePage } from "@/templates/template5/Template5ReservePage";
import { TEMPLATE5_BASE_PATH } from "@/templates/template5/data";
import {
  getTemplate5Metadata,
  getTemplate5ReservePageData,
} from "@/templates/template5/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate5Metadata(["reserve"], demoContext(TEMPLATE5_BASE_PATH));
}

async function ReserveContent({
  searchParams,
}: {
  searchParams: Promise<SiteSearchParams>;
}) {
  const data = await getTemplate5ReservePageData(
    demoContext(TEMPLATE5_BASE_PATH)
  );
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const branchParam = resolvedSearch.branch;
  const dateParam = resolvedSearch.date;
  const partyParam = resolvedSearch.partySize;
  const startsAtParam = resolvedSearch.startsAt;

  const initialBranchSlug =
    typeof branchParam === "string" ? branchParam : undefined;
  const initialDate = typeof dateParam === "string" ? dateParam : undefined;
  const parsedParty =
    typeof partyParam === "string" ? Number(partyParam) : Number.NaN;
  const initialPartySize = Number.isFinite(parsedParty)
    ? parsedParty
    : undefined;
  const initialStartsAt =
    typeof startsAtParam === "string" ? startsAtParam : undefined;

  return (
    <Template5ReservePage
      chrome={data.chrome}
      restaurant={data.restaurant}
      initialAvailability={data.initialAvailability}
      bannerImage={data.bannerImage}
      initialBranchSlug={initialBranchSlug}
      initialDate={initialDate}
      initialPartySize={initialPartySize}
      initialStartsAt={initialStartsAt}
    />
  );
}

export default function Template5ReserveRoute({
  searchParams,
}: PageProps<"/templates/template5/reserve">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ReserveContent searchParams={searchParams} />
    </Suspense>
  );
}
