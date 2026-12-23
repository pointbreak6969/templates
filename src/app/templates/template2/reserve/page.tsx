import { Suspense } from "react";
import { notFound } from "next/navigation";
import { demoContext, type SiteSearchParams } from "@/shared/site-context";
import { Template2ReservePage } from "@/templates/template2/Template2ReservePage";
import {
  getTemplate2ReservePageData,
  TEMPLATE2_BASE_PATH,
} from "@/templates/template2/umarella-data";

const ctx = demoContext(TEMPLATE2_BASE_PATH);

async function ReserveContent({
  searchParams,
}: {
  searchParams: Promise<SiteSearchParams>;
}) {
  const data = await getTemplate2ReservePageData(ctx);
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const rawBranch = resolvedSearch.branch;
  const initialBranchSlug = Array.isArray(rawBranch) ? rawBranch[0] : rawBranch;

  return (
    <Template2ReservePage
      chrome={data.chrome}
      restaurant={data.restaurant}
      initialAvailability={data.initialAvailability}
      featuredDish={data.featuredDish}
      initialBranchSlug={initialBranchSlug}
    />
  );
}

export default function Template2ReserveRoute({
  searchParams,
}: PageProps<"/templates/template2/reserve">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--t2-bg)]" />}>
      <ReserveContent searchParams={searchParams} />
    </Suspense>
  );
}
