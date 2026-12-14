import { Suspense } from "react";
import type { Metadata } from "next";
import type { SiteSearchParams } from "@/shared/site-context";
import { HomeShowcaseBuilder } from "@/templates/showcase/HomeShowcaseBuilder";
import { fetchRestaurantShowcase } from "@/templates/showcase/restaurant-showcase";

export const metadata: Metadata = {
  title: "Restaurant Templates · Demo & Live Preview Builder",
  description:
    "Browse the built-in restaurant template demos or paste a live restaurant link to preview all four template themes.",
};

async function HomeContent({
  searchParams,
}: {
  searchParams: Promise<SiteSearchParams>;
}) {
  const resolved = await searchParams;
  const rawUrl = resolved.url;
  const url = typeof rawUrl === "string" ? rawUrl.trim() : "";

  if (!url) {
    return <HomeShowcaseBuilder />;
  }

  const result = await fetchRestaurantShowcase(url);
  return (
    <HomeShowcaseBuilder
      initialUrl={url}
      initialData={result.data ?? null}
      initialError={result.error ?? null}
    />
  );
}

export default function Home({
  searchParams,
}: {
  searchParams: Promise<SiteSearchParams>;
}) {
  return (
    <Suspense fallback={<HomeShowcaseBuilder />}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}
