import { Suspense } from "react";
import type { Metadata } from "next";
import { Template2ReservePage } from "@/templates/template2/Template2ReservePage";
import { getTemplate2ReservePageData } from "@/templates/template2/umarella-data";

export const metadata: Metadata = {
  title: "Reservations · Casa Demo",
  description: "Book a table online at Casa Demo Lisboa or Porto.",
};

async function ReserveContent({
  searchParams,
}: {
  searchParams?: Promise<{ branch?: string }>;
}) {
  const resolvedSearch = searchParams ? await searchParams : undefined;
  const { chrome, restaurant, initialAvailability, featuredDish } =
    await getTemplate2ReservePageData();

  return (
    <Template2ReservePage
      chrome={chrome}
      restaurant={restaurant}
      initialAvailability={initialAvailability}
      featuredDish={featuredDish}
      initialBranchSlug={resolvedSearch?.branch}
    />
  );
}

export default function Template2ReserveRoute({
  searchParams,
}: PageProps<"/templates/template2/reserve">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F0ED]" />}>
      <ReserveContent searchParams={searchParams} />
    </Suspense>
  );
}
