import { Suspense } from "react";
import type { SiteSearchParams } from "@/shared/site-context";
import {
  createLivePreviewMetadata,
  LivePreviewRoute,
} from "@/templates/live-preview";
import { template6Site } from "@/templates/template6/site";

export const generateMetadata = createLivePreviewMetadata(
  template6Site,
  "template6"
);

async function DynamicTemplate6Content({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  const { slug, path = [] } = await params;
  return (
    <LivePreviewRoute
      site={template6Site}
      templateKey="template6"
      slug={slug}
      path={path}
      searchParams={searchParams}
    />
  );
}

export default function Template6DynamicSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <DynamicTemplate6Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}
