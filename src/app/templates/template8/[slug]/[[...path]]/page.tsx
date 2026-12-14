import { Suspense } from "react";
import type { SiteSearchParams } from "@/shared/site-context";
import {
  createLivePreviewMetadata,
  LivePreviewRoute,
} from "@/templates/live-preview";
import { template8Site } from "@/templates/template8/site";

export const generateMetadata = createLivePreviewMetadata(
  template8Site,
  "template8"
);

async function DynamicTemplate8Content({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  const { slug, path = [] } = await params;
  return (
    <LivePreviewRoute
      site={template8Site}
      templateKey="template8"
      slug={slug}
      path={path}
      searchParams={searchParams}
    />
  );
}

export default function Template8DynamicSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <DynamicTemplate8Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}
