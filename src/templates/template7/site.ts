import { createElement, type ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type {
  SiteContext,
  SiteSearchParams,
  TemplateSite,
} from "@/shared/site-context";
import { Template7AboutPage } from "./Template7AboutPage";
import { Template7BlogPage } from "./Template7BlogPage";
import { Template7ContactPage } from "./Template7ContactPage";
import { Template7EventsPage } from "./Template7EventsPage";
import { Template7Home } from "./Template7Home";
import { Template7MenuPage } from "./Template7MenuPage";
import { Template7PostPage } from "./Template7PostPage";
import { Template7PrivacyPage } from "./Template7PrivacyPage";
import { Template7ReservePage } from "./Template7ReservePage";
import { TEMPLATE7_BASE_PATH } from "./data";
import "./theme.css";
import {
  getTemplate7AboutData,
  getTemplate7BlogIndexData,
  getTemplate7BlogPostData,
  getTemplate7ContactData,
  getTemplate7EventsData,
  getTemplate7HomeData,
  getTemplate7MenuPageData,
  getTemplate7Metadata,
  getTemplate7PrivacyPageData,
  getTemplate7ReservePageData,
} from "./umarella-data";

async function renderHome(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate7HomeData(ctx);
  return createElement(Template7Home, { data });
}

async function renderAbout(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate7AboutData(ctx);
  if (!data) notFound();
  return createElement(Template7AboutPage, { data });
}

async function renderMenu(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate7MenuPageData(ctx);
  if (!data) notFound();
  return createElement(Template7MenuPage, {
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
  const data = await getTemplate7EventsData(ctx);
  if (!data) notFound();
  return createElement(Template7EventsPage, { data });
}

async function renderBlogIndex(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate7BlogIndexData(ctx);
  if (!data) notFound();
  return createElement(Template7BlogPage, { data });
}

async function renderBlogPost(
  ctx: SiteContext,
  slug: string
): Promise<ReactNode> {
  const data = await getTemplate7BlogPostData(slug, ctx);
  if (!data) notFound();
  return createElement(Template7PostPage, {
    chrome: data.chrome,
    bannerImageUrl: data.bannerImageUrl,
    post: data.post,
    prevPost: data.prevPost,
    nextPost: data.nextPost,
    sidebar: data.sidebar,
  });
}

async function renderContact(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate7ContactData(ctx);
  if (!data) notFound();
  return createElement(Template7ContactPage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    bannerImage: data.bannerImage,
    whatsapp: data.whatsapp,
    faq: data.faq,
  });
}

async function renderPrivacy(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate7PrivacyPageData(ctx);
  if (!data) notFound();
  return createElement(Template7PrivacyPage, {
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
  const data = await getTemplate7ReservePageData(ctx);
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const branchParam = resolvedSearch.branch;
  const initialBranchSlug =
    typeof branchParam === "string" ? branchParam : undefined;

  return createElement(Template7ReservePage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    initialAvailability: data.initialAvailability,
    bannerImage: data.bannerImage,
    initialBranchSlug,
  });
}

export const template7Site: TemplateSite = {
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
  metadata: (ctx, path): Promise<Metadata> => getTemplate7Metadata(path, ctx),
};

export { TEMPLATE7_BASE_PATH };
