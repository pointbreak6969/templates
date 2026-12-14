import { Suspense } from "react";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template1ReservePage } from "@/templates/template1/Template1ReservePage";
import { getTemplate1ReservePageData } from "@/templates/template1/umarella-data";

const SITE_CTX = demoContext("/templates/template1");

async function ReserveContent({
  searchParams,
}: {
  searchParams?: Promise<{ branch?: string }>;
}) {
  const resolvedSearch = searchParams ? await searchParams : undefined;
  const branch =
    typeof resolvedSearch?.branch === "string"
      ? resolvedSearch.branch
      : undefined;
  const data = await getTemplate1ReservePageData(SITE_CTX, branch);
  if (!data) notFound();

  return (
    <Template1ReservePage
      chrome={data.chrome}
      restaurant={data.restaurant}
      initialAvailability={data.initialAvailability}
      dishesOfDay={data.dishesOfDay}
      testimonials={data.testimonials}
      initialBranchSlug={data.initialBranchSlug}
    />
  );
}

export default function Template1ReserveRoutePage({
  searchParams,
}: PageProps<"/templates/template1/reserve">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ReserveContent searchParams={searchParams} />
    </Suspense>
  );
}
