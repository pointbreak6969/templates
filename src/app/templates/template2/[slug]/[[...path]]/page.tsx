import { Suspense } from "react";
import type { SiteSearchParams } from "@/shared/site-context";
import {
  createLivePreviewMetadata,
  LivePreviewRoute,
} from "@/templates/live-preview";
import { template2Site } from "@/templates/template2/site";

export const generateMetadata = createLivePreviewMetadata(
  template2Site,
  "template2"
);

async function DynamicTemplate2Content({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  const { slug, path = [] } = await params;
  return (
    <LivePreviewRoute
      site={template2Site}
      templateKey="template2"
      slug={slug}
      path={path}
      searchParams={searchParams}
    />
  );
}

export default function Template2DynamicSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--t2-bg)]" />}>
      <DynamicTemplate2Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}
