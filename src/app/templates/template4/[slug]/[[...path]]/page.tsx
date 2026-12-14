import { Suspense } from "react";
import type { SiteSearchParams } from "@/shared/site-context";
import {
  createLivePreviewMetadata,
  LivePreviewRoute,
} from "@/templates/live-preview";
import { template4Site } from "@/templates/template4/site";

export const generateMetadata = createLivePreviewMetadata(
  template4Site,
  "template4"
);

async function DynamicTemplate4Content({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  const { slug, path = [] } = await params;
  return (
    <LivePreviewRoute
      site={template4Site}
      templateKey="template4"
      slug={slug}
      path={path}
      searchParams={searchParams}
    />
  );
}

export default function Template4DynamicSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <DynamicTemplate4Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}
