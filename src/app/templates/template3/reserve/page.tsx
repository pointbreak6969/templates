import { Suspense } from "react";
import type { Metadata } from "next";
import { Template3ReservePage } from "@/templates/template3/Template3ReservePage";
import { getTemplate3ReservePageData } from "@/templates/template3/umarella-data";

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
  const { chrome, restaurant, initialAvailability, bannerImage } =
    await getTemplate3ReservePageData();

  return (
    <Template3ReservePage
      chrome={chrome}
      restaurant={restaurant}
      initialAvailability={initialAvailability}
      bannerImage={bannerImage}
      initialBranchSlug={resolvedSearch?.branch}
    />
  );
}

export default function Template3ReserveRoute({
  searchParams,
}: PageProps<"/templates/template3/reserve">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4EBDD]" />}>
      <ReserveContent searchParams={searchParams} />
    </Suspense>
  );
}
