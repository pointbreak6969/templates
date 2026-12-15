import { Suspense } from "react";
import type { SiteSearchParams } from "@/shared/site-context";
import {
  createLivePreviewMetadata,
  LivePreviewRoute,
} from "@/templates/live-preview";
import { template10Site } from "@/templates/template10/site";

export const generateMetadata = createLivePreviewMetadata(
  template10Site,
  "template10"
);

async function DynamicTemplate10Content({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  const { slug, path = [] } = await params;
  return (
    <LivePreviewRoute
      site={template10Site}
      templateKey="template10"
      slug={slug}
      path={path}
      searchParams={searchParams}
    />
  );
}

export default function Template10DynamicSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f2efe7]" />}>
      <DynamicTemplate10Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}
