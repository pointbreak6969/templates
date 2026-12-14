import { Suspense } from "react";
import type { SiteSearchParams } from "@/shared/site-context";
import {
  createLivePreviewMetadata,
  LivePreviewRoute,
} from "@/templates/live-preview";
import { template5Site } from "@/templates/template5/site";

export const generateMetadata = createLivePreviewMetadata(
  template5Site,
  "template5"
);

async function DynamicTemplate5Content({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  const { slug, path = [] } = await params;
  return (
    <LivePreviewRoute
      site={template5Site}
      templateKey="template5"
      slug={slug}
      path={path}
      searchParams={searchParams}
    />
  );
}

export default function Template5DynamicSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <DynamicTemplate5Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}
