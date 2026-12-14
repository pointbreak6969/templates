import { Suspense } from "react";
import type { SiteSearchParams } from "@/shared/site-context";
import {
  createLivePreviewMetadata,
  LivePreviewRoute,
} from "@/templates/live-preview";
import { template1Site } from "@/templates/template1/site";

export const generateMetadata = createLivePreviewMetadata(
  template1Site,
  "template1"
);

async function DynamicTemplate1SubpageContent({
  params,
  searchParams,
}: {
  params: Promise<{ page: string; path: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  const { page: slug, path } = await params;
  return (
    <LivePreviewRoute
      site={template1Site}
      templateKey="template1"
      slug={slug}
      path={path}
      searchParams={searchParams}
    />
  );
}

export default function Template1DynamicSubpage({
  params,
  searchParams,
}: {
  params: Promise<{ page: string; path: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <DynamicTemplate1SubpageContent
        params={params}
        searchParams={searchParams}
      />
    </Suspense>
  );
}
