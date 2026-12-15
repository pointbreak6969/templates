import { Suspense } from "react";
import type { SiteSearchParams } from "@/shared/site-context";
import {
  createLivePreviewMetadata,
  LivePreviewRoute,
} from "@/templates/live-preview";
import { template9Site } from "@/templates/template9/site";

export const generateMetadata = createLivePreviewMetadata(
  template9Site,
  "template9"
);

async function DynamicTemplate9Content({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  const { slug, path = [] } = await params;
  return (
    <LivePreviewRoute
      site={template9Site}
      templateKey="template9"
      slug={slug}
      path={path}
      searchParams={searchParams}
    />
  );
}

export default function Template9DynamicSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <DynamicTemplate9Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}
