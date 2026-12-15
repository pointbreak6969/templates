import { Suspense, createElement, type ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type {
  SiteContext,
  SiteSearchParams,
  TemplateSite,
} from "@/shared/site-context";
import { Template10AboutPage } from "./Template10AboutPage";
import { Template10BlogPage } from "./Template10BlogPage";
import { Template10ContactPage } from "./Template10ContactPage";
import { Template10EventsPage } from "./Template10EventsPage";
import { Template10Home } from "./Template10Home";
import { Template10MenuPage } from "./Template10MenuPage";
import { Template10PostPage } from "./Template10PostPage";
import { Template10PrivacyPage } from "./Template10PrivacyPage";
import { Template10ReservePage } from "./Template10ReservePage";
import { TEMPLATE10_BASE_PATH } from "./data";
import "./theme.css";
import {
  getTemplate10AboutData,
  getTemplate10BlogIndexData,
  getTemplate10BlogPostData,
  getTemplate10ContactData,
  getTemplate10EventsData,
  getTemplate10HomeData,
  getTemplate10MenuPageData,
  getTemplate10Metadata,
  getTemplate10PrivacyPageData,
  getTemplate10ReservePageData,
} from "./umarella-data";

async function renderHome(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate10HomeData(ctx);
  return createElement(Template10Home, { data });
}

async function renderAbout(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate10AboutData(ctx);
  if (!data) notFound();
  return createElement(Template10AboutPage, { data });
}

async function renderMenu(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate10MenuPageData(ctx);
  if (!data) notFound();
  return createElement(Template10MenuPage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    categories: data.categories,
    bannerImage: data.bannerImage,
    bannerSubtitle: data.bannerSubtitle,
    heading: data.heading,
    bottomCta: data.bottomCta,
  });
}

async function renderEvents(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate10EventsData(ctx);
  if (!data) notFound();
  return createElement(Template10EventsPage, { data });
}

async function renderBlogIndex(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate10BlogIndexData(ctx);
  if (!data) notFound();
  return createElement(
    Suspense,
    { fallback: createElement("div", { className: "min-h-screen bg-[#f2efe7]" }) },
    createElement(Template10BlogPage, { data })
  );
}

async function renderBlogPost(
  ctx: SiteContext,
  slug: string
): Promise<ReactNode> {
  const data = await getTemplate10BlogPostData(slug, ctx);
  if (!data) notFound();
  return createElement(Template10PostPage, {
    chrome: data.chrome,
    bannerImageUrl: data.bannerImageUrl,
    post: data.post,
    prevPost: data.prevPost,
    nextPost: data.nextPost,
  });
}

async function renderContact(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate10ContactData(ctx);
  if (!data) notFound();
  return createElement(Template10ContactPage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    bannerImage: data.bannerImage,
    whatsapp: data.whatsapp,
    faq: data.faq,
  });
}

async function renderPrivacy(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate10PrivacyPageData(ctx);
  if (!data) notFound();
  return createElement(Template10PrivacyPage, {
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
  const data = await getTemplate10ReservePageData(ctx);
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const branchParam = resolvedSearch.branch;
  const initialBranchSlug =
    typeof branchParam === "string" ? branchParam : undefined;

  return createElement(Template10ReservePage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    initialAvailability: data.initialAvailability,
    bannerImage: data.bannerImage,
    initialBranchSlug,
  });
}

export const template10Site: TemplateSite = {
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
  metadata: (ctx, path): Promise<Metadata> => getTemplate10Metadata(path, ctx),
};

export { TEMPLATE10_BASE_PATH };

