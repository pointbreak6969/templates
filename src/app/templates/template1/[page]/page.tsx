import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, unstable_rethrow } from "next/navigation";
import {
  demoContext,
  liveContext,
  type SiteSearchParams,
} from "@/shared/site-context";
import {
  LivePreviewRoute,
  livePreviewBasePath,
} from "@/templates/live-preview";
import { Template1CmsPage } from "@/templates/template1/Template1CmsPage";
import { template1Site } from "@/templates/template1/site";
import {
  getTemplate1CmsPageData,
  getTemplate1EntryPageSlugs,
  getTemplate1Metadata,
} from "@/templates/template1/umarella-data";

const SITE_CTX = demoContext("/templates/template1");

export async function generateStaticParams() {
  const slugs = await getTemplate1EntryPageSlugs(SITE_CTX);
  return slugs.map((page) => ({ page }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page: slug } = await params;
  const entrySlugs = await getTemplate1EntryPageSlugs(SITE_CTX);
  if (entrySlugs.includes(slug)) {
    return getTemplate1Metadata([slug], SITE_CTX);
  }
  try {
    return await template1Site.metadata(
      liveContext(slug, livePreviewBasePath("template1", slug)),
      []
    );
  } catch (err) {
    unstable_rethrow(err);
    return {};
  }
}

async function CmsOrLivePageContent({
  params,
  searchParams,
}: {
  params: Promise<{ page: string }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  const { page: slug } = await params;
  const entrySlugs = await getTemplate1EntryPageSlugs(SITE_CTX);

  if (entrySlugs.includes(slug)) {
    const data = await getTemplate1CmsPageData(slug, SITE_CTX);
    if (!data) notFound();
    return (
      <Template1CmsPage
        chrome={data.chrome}
        page={data.page}
        blockContext={data.blockContext}
        extraBlocks={data.extraBlocks}
        featuresSection={data.featuresSection}
      />
    );
  }

  return (
    <LivePreviewRoute
      site={template1Site}
      templateKey="template1"
      slug={slug}
      path={[]}
      searchParams={searchParams}
    />
  );
}

export default function Template1CmsOrSlugRoutePage({
  params,
  searchParams,
}: {
  params: Promise<{ page: string }>;
  searchParams: Promise<SiteSearchParams>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <CmsOrLivePageContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
