import { Suspense } from "react";
import type { SiteSearchParams } from "@/shared/site-context";
import {
  createLivePreviewMetadata,
  LivePreviewRoute,
} from "@/templates/live-preview";
import { template3Site } from "@/templates/template3/site";

export const generateMetadata = createLivePreviewMetadata(
  template3Site,
  "template3"
);

async function DynamicTemplate3Content({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  const { slug, path = [] } = await params;
  return (
    <LivePreviewRoute
      site={template3Site}
      templateKey="template3"
      slug={slug}
      path={path}
      searchParams={searchParams}
    />
  );
}

export default function Template3DynamicSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4EBDD]" />}>
      <DynamicTemplate3Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}
