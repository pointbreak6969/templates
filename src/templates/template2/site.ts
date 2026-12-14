import { createElement, type ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type {
  SiteContext,
  SiteSearchParams,
  TemplateSite,
} from "@/shared/site-context";
import "@/templates/template2/theme.css";
import { template2FontClassName } from "./fonts";
import { Template2Home } from "./Template2Home";
import { Template2AboutPage } from "./Template2AboutPage";
import { Template2BlogPage, Template2PostPage } from "./Template2BlogPage";
import { Template2ContactPage } from "./Template2ContactPage";
import { Template2EventsPage } from "./Template2EventsPage";
import { Template2MenuPage } from "./Template2MenuPage";
import { Template2PrivacyPage } from "./Template2PrivacyPage";
import { Template2ReservePage } from "./Template2ReservePage";
import {
  getTemplate2AboutPageData,
  getTemplate2BlogPageData,
  getTemplate2BlogPostData,
  getTemplate2ContactData,
  getTemplate2EventsPageData,
  getTemplate2HomeData,
  getTemplate2MenuPageData,
  getTemplate2Metadata,
  getTemplate2PrivacyPageData,
  getTemplate2ReservePageData,
} from "./umarella-data";

/** The same fonts + root wrapper as src/app/templates/template2/layout.tsx. */
function Template2Shell({ children }: { children: ReactNode }): ReactNode {
  return createElement(
    "div",
    {
      className: `${template2FontClassName} template2-root w-full bg-[#F7F0ED] text-[#30262D] antialiased`,
    },
    children
  );
}

async function renderReserve(
  ctx: SiteContext,
  searchParams: Promise<SiteSearchParams>
): Promise<ReactNode> {
  const data = await getTemplate2ReservePageData(ctx);
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const rawBranch = resolvedSearch.branch;
  const initialBranchSlug = Array.isArray(rawBranch) ? rawBranch[0] : rawBranch;

  return createElement(Template2ReservePage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    initialAvailability: data.initialAvailability,
    featuredDish: data.featuredDish,
    initialBranchSlug,
  });
}

async function renderPath(
  ctx: SiteContext,
  path: string[],
  searchParams: Promise<SiteSearchParams>
): Promise<ReactNode> {
  const [first, second] = path;

  if (path.length === 0) {
    const data = await getTemplate2HomeData(ctx);
    return createElement(Template2Home, { data });
  }

  if (path.length === 1) {
    switch (first) {
      case "menu": {
        const data = await getTemplate2MenuPageData(ctx);
        if (!data) notFound();
        return createElement(Template2MenuPage, { data });
      }
      case "about": {
        const data = await getTemplate2AboutPageData(ctx);
        if (!data) notFound();
        return createElement(Template2AboutPage, { data });
      }
      case "private-events":
      case "events": {
        const data = await getTemplate2EventsPageData(ctx);
        if (!data) notFound();
        return createElement(Template2EventsPage, { data });
      }
      case "privacy": {
        const data = await getTemplate2PrivacyPageData(ctx);
        if (!data) notFound();
        return createElement(Template2PrivacyPage, {
          chrome: data.chrome,
          title: data.title,
          excerpt: data.excerpt,
          contentHtml: data.contentHtml,
        });
      }
      case "contact": {
        const data = await getTemplate2ContactData(ctx);
        if (!data) notFound();
        return createElement(Template2ContactPage, {
          chrome: data.chrome,
          restaurant: data.restaurant,
          whatsapp: data.whatsapp,
          faq: data.faq,
        });
      }
      case "reserve":
      case "book":
        return renderReserve(ctx, searchParams);
      case "blog": {
        const data = await getTemplate2BlogPageData(ctx);
        if (!data) notFound();
        return createElement(Template2BlogPage, {
          chrome: data.chrome,
          posts: data.posts,
        });
      }
      default:
        notFound();
    }
  }

  if (path.length === 2 && first === "blog" && second) {
    const data = await getTemplate2BlogPostData(second, ctx);
    if (!data) notFound();
    return createElement(Template2PostPage, {
      chrome: data.chrome,
      post: data.post,
    });
  }

  notFound();
}

/** The backend-driven tenant site for Template 2 (subdomain rendering). */
export const template2Site: TemplateSite = {
  Shell: Template2Shell,
  render: (ctx, path, searchParams) => renderPath(ctx, path, searchParams),
  metadata: (ctx, path): Promise<Metadata> => getTemplate2Metadata(path, ctx),
};
