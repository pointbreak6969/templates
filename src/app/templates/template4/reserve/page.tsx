import { Suspense } from "react";
import type { Metadata } from "next";
import { Template4ReservePage } from "@/templates/template4/Template4ReservePage";
import { getTemplate4ReservePageData } from "@/templates/template4/umarella-data";

export const metadata: Metadata = {
  title: "Reservation · Casa Demo",
  description: "Book a table online at Casa Demo Lisboa or Porto.",
};

async function ReserveContent({
  searchParams,
}: {
  searchParams?: Promise<{ branch?: string }>;
}) {
  const resolvedSearch = searchParams ? await searchParams : undefined;
  const { chrome, restaurant, initialAvailability, bannerImage } =
    await getTemplate4ReservePageData();

  return (
    <Template4ReservePage
      chrome={chrome}
      restaurant={restaurant}
      initialAvailability={initialAvailability}
      bannerImage={bannerImage}
      initialBranchSlug={resolvedSearch?.branch}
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
