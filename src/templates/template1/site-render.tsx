import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import {
  type SiteContext,
  type SiteSearchParams,
  type TemplateSite,
} from "@/shared/site-context";
import { Template1BlogPage, Template1PostPage } from "./Template1BlogPage";
import { Template1CmsPage } from "./Template1CmsPage";
import { Template1ContactPage } from "./Template1ContactPage";
import { Template1Home } from "./Template1Home";
import { Template1MenuPage } from "./Template1MenuPage";
import { Template1ReservePage } from "./Template1ReservePage";
import { cormorantGaramond } from "./fonts";
import {
  getTemplate1BlogIndexData,
  getTemplate1BlogPostData,
  getTemplate1ChromeData,
  getTemplate1CmsPageData,
  getTemplate1ContactData,
  getTemplate1HomeData,
  getTemplate1MenuPageData,
  getTemplate1Metadata,
  getTemplate1ReservePageData,
} from "./umarella-data";

function Template1Shell({ children }: { children: ReactNode }) {
  return (
    <div className={`${cormorantGaramond.variable} w-full`}>{children}</div>
  );
}

const PAGE_FALLBACK = <div className="min-h-screen bg-white" />;

async function Template1ReserveRoute({
  ctx,
  searchParams,
}: {
  ctx: SiteContext;
  searchParams: Promise<SiteSearchParams>;
}) {
  const resolved = await searchParams;
  const rawBranch = resolved.branch;
  const branch = typeof rawBranch === "string" ? rawBranch : undefined;
  const data = await getTemplate1ReservePageData(ctx, branch);
  if (!data) notFound();

  return (
    <Template1ReservePage
      chrome={data.chrome}
      restaurant={data.restaurant}
      initialAvailability={data.initialAvailability}
      dishesOfDay={data.dishesOfDay}
      testimonials={data.testimonials}
      initialBranchSlug={data.initialBranchSlug}
    />
  );
}

async function renderPage(
  ctx: SiteContext,
  path: string[],
  searchParams: Promise<SiteSearchParams>
): Promise<ReactNode> {
  const [first, second] = path;

  if (path.length === 0) {
    const data = await getTemplate1HomeData(ctx);
    return <Template1Home data={data} />;
  }

  if (path.length === 1 && first === "menu") {
    const data = await getTemplate1MenuPageData(ctx);
    if (!data) notFound();
    return (
      <Template1MenuPage
        chrome={data.chrome}
        restaurant={data.restaurant}
        menus={data.menus}
      />
    );
  }

  if (path.length === 1 && first === "reserve") {
    return (
      <Suspense fallback={PAGE_FALLBACK}>
        <Template1ReserveRoute ctx={ctx} searchParams={searchParams} />
      </Suspense>
    );
  }

  if (path.length === 1 && first === "book") {
    const chrome = await getTemplate1ChromeData(ctx);
    if (!chrome.reserveHref) notFound();
    redirect(chrome.reserveHref);
  }

  if (path.length === 1 && first === "contact") {
    const data = await getTemplate1ContactData(ctx);
    if (!data) notFound();
    return (
      <Template1ContactPage
        chrome={data.chrome}
        restaurant={data.restaurant}
        whatsapp={data.whatsapp}
        faq={data.faq}
      />
    );
  }

  if (path.length === 1 && first === "blog") {
    const data = await getTemplate1BlogIndexData(ctx);
    if (!data) notFound();
    return <Template1BlogPage chrome={data.chrome} posts={data.posts} />;
  }

  if (path.length === 2 && first === "blog" && second) {
    const data = await getTemplate1BlogPostData(second, ctx);
    if (!data) notFound();
    return <Template1PostPage chrome={data.chrome} post={data.post} />;
  }

  if (path.length === 1 && first) {
    const data = await getTemplate1CmsPageData(first, ctx);
    if (!data) notFound();
    return (
      <Suspense fallback={PAGE_FALLBACK}>
        <Template1CmsPage
          chrome={data.chrome}
          page={data.page}
          blockContext={data.blockContext}
          extraBlocks={data.extraBlocks}
          featuresSection={data.featuresSection}
        />
      </Suspense>
    );
  }

  notFound();
}

export const template1Site: TemplateSite = {
  Shell: Template1Shell,
  render: renderPage,
  metadata: (ctx: SiteContext, path: string[]): Promise<Metadata> =>
    getTemplate1Metadata(path, ctx),
};
