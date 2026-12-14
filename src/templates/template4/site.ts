import { createElement, type ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type {
  SiteContext,
  SiteSearchParams,
  TemplateSite,
} from "@/shared/site-context";
import { Template4AboutPage } from "./Template4AboutPage";
import { Template4BlogPage } from "./Template4BlogPage";
import { Template4ContactPage } from "./Template4ContactPage";
import { Template4EventsPage } from "./Template4EventsPage";
import { Template4Home } from "./Template4Home";
import { Template4MenuPage } from "./Template4MenuPage";
import { Template4PostPage } from "./Template4PostPage";
import { Template4PrivacyPage } from "./Template4PrivacyPage";
import { Template4ReservePage } from "./Template4ReservePage";
import { TEMPLATE4_BASE_PATH } from "./data";
import { template4FontClassName, template4RootStyle } from "./fonts";
import {
  getTemplate4AboutData,
  getTemplate4BlogIndexData,
  getTemplate4BlogPostData,
  getTemplate4ContactData,
  getTemplate4EventsData,
  getTemplate4HomeData,
  getTemplate4MenuPageData,
  getTemplate4Metadata,
  getTemplate4PrivacyPageData,
  getTemplate4ReservePageData,
} from "./umarella-data";

function Template4Shell({ children }: { children: ReactNode }) {
  return createElement(
    "div",
    {
      style: template4RootStyle,
      className: `${template4FontClassName} w-full bg-white text-[#666666] antialiased`,
    },
    children
  );
}

async function renderHome(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate4HomeData(ctx);
  return createElement(Template4Home, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    initialAvailability: data.initialAvailability,
    heroSlides: data.heroSlides,
    about: data.about,
    introBanner: data.introBanner,
    menuGroups: data.menuGroups,
    testimonials: data.testimonials,
    chefs: data.chefs,
    ingredients: data.ingredients,
    recentPosts: data.recentPosts,
    bottomCta: data.bottomCta,
  });
}

async function renderAbout(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate4AboutData(ctx);
  if (!data) notFound();
  return createElement(Template4AboutPage, { data });
}

async function renderMenu(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate4MenuPageData(ctx);
  if (!data) notFound();
  return createElement(Template4MenuPage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    menus: data.menus,
    bannerSubtitle: data.bannerSubtitle,
    heading: data.heading,
    bottomCta: data.bottomCta,
  });
}

async function renderEvents(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate4EventsData(ctx);
  if (!data) notFound();
  return createElement(Template4EventsPage, { data });
}

async function renderBlogIndex(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate4BlogIndexData(ctx);
  if (!data) notFound();
  return createElement(Template4BlogPage, { data });
}

async function renderBlogPost(
  ctx: SiteContext,
  slug: string
): Promise<ReactNode> {
  const data = await getTemplate4BlogPostData(slug, ctx);
  if (!data) notFound();
  return createElement(Template4PostPage, {
    chrome: data.chrome,
    bannerImageUrl: data.bannerImageUrl,
    post: data.post,
    prevPost: data.prevPost,
    nextPost: data.nextPost,
    sidebar: data.sidebar,
  });
}

async function renderContact(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate4ContactData(ctx);
  if (!data) notFound();
  return createElement(Template4ContactPage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    whatsapp: data.whatsapp,
    faq: data.faq,
  });
}

async function renderPrivacy(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate4PrivacyPageData(ctx);
  if (!data) notFound();
  return createElement(Template4PrivacyPage, {
    chrome: data.chrome,
    title: data.title,
    excerpt: data.excerpt,
    contentHtml: data.contentHtml,
    bannerImage: data.bannerImage,
  });
}

async function renderReserve(
  ctx: SiteContext,
  searchParams: Promise<SiteSearchParams>
): Promise<ReactNode> {
  // Reservations are capability-gated inside the data layer, so disabled
  // restaurants never reach the availability endpoint.
  const data = await getTemplate4ReservePageData(ctx);
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const branchParam = resolvedSearch.branch;
  const initialBranchSlug =
    typeof branchParam === "string" ? branchParam : undefined;

  return createElement(Template4ReservePage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    initialAvailability: data.initialAvailability,
    bannerImage: data.bannerImage,
    initialBranchSlug,
  });
}

export const template4Site: TemplateSite = {
  Shell: Template4Shell,
  render: async (ctx, path, searchParams) => {
    const [first, second] = path;

    if (!first) return renderHome(ctx);

    switch (first) {
      case "about":
        if (path.length === 1) return renderAbout(ctx);
        break;
      case "menu":
        if (path.length === 1) return renderMenu(ctx);
        break;
      case "private-events":
      case "events":
        if (path.length === 1) return renderEvents(ctx);
        break;
      case "blog":
        if (path.length === 1) return renderBlogIndex(ctx);
        if (path.length === 2 && second) return renderBlogPost(ctx, second);
        break;
      case "contact":
        if (path.length === 1) return renderContact(ctx);
        break;
      case "privacy":
        if (path.length === 1) return renderPrivacy(ctx);
        break;
      case "reserve":
      case "book":
        if (path.length === 1) return renderReserve(ctx, searchParams);
        break;
      default:
        break;
    }

    notFound();
  },
  metadata: (ctx, path): Promise<Metadata> => getTemplate4Metadata(path, ctx),
};

export { TEMPLATE4_BASE_PATH };
