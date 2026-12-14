import { Suspense } from "react";
import type { SiteSearchParams } from "@/shared/site-context";
import {
  createLivePreviewMetadata,
  LivePreviewRoute,
} from "@/templates/live-preview";
import { template7Site } from "@/templates/template7/site";

export const generateMetadata = createLivePreviewMetadata(
  template7Site,
  "template7"
);

async function DynamicTemplate7Content({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  const { slug, path = [] } = await params;
  return (
    <LivePreviewRoute
      site={template7Site}
      templateKey="template7"
      slug={slug}
      path={path}
      searchParams={searchParams}
    />
  );
}

export default function Template7DynamicSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <DynamicTemplate7Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}
