import { createElement, type ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type {
  SiteContext,
  SiteSearchParams,
  TemplateSite,
} from "@/shared/site-context";
import { Template9AboutPage } from "./Template9AboutPage";
import { Template9BlogPage } from "./Template9BlogPage";
import { Template9ContactPage } from "./Template9ContactPage";
import { Template9EventsPage } from "./Template9EventsPage";
import { Template9Home } from "./Template9Home";
import { Template9MenuPage } from "./Template9MenuPage";
import { Template9PostPage } from "./Template9PostPage";
import { Template9PrivacyPage } from "./Template9PrivacyPage";
import { Template9ReservePage } from "./Template9ReservePage";
import { TEMPLATE9_BASE_PATH } from "./data";
import "./theme.css";
import {
  getTemplate9AboutData,
  getTemplate9BlogIndexData,
  getTemplate9BlogPostData,
  getTemplate9ContactData,
  getTemplate9EventsData,
  getTemplate9HomeData,
  getTemplate9MenuPageData,
  getTemplate9Metadata,
  getTemplate9PrivacyPageData,
  getTemplate9ReservePageData,
} from "./umarella-data";

async function renderHome(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate9HomeData(ctx);
  return createElement(Template9Home, { data });
}

async function renderAbout(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate9AboutData(ctx);
  if (!data) notFound();
  return createElement(Template9AboutPage, { data });
}

async function renderMenu(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate9MenuPageData(ctx);
  if (!data) notFound();
  return createElement(Template9MenuPage, {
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
  const data = await getTemplate9EventsData(ctx);
  if (!data) notFound();
  return createElement(Template9EventsPage, { data });
}

async function renderBlogIndex(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate9BlogIndexData(ctx);
  if (!data) notFound();
  return createElement(Template9BlogPage, { data });
}

async function renderBlogPost(
  ctx: SiteContext,
  slug: string
): Promise<ReactNode> {
  const data = await getTemplate9BlogPostData(slug, ctx);
  if (!data) notFound();
  return createElement(Template9PostPage, {
    chrome: data.chrome,
    bannerImageUrl: data.bannerImageUrl,
    post: data.post,
    prevPost: data.prevPost,
    nextPost: data.nextPost,
    sidebar: data.sidebar,
  });
}

async function renderContact(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate9ContactData(ctx);
  if (!data) notFound();
  return createElement(Template9ContactPage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    bannerImage: data.bannerImage,
    whatsapp: data.whatsapp,
    faq: data.faq,
  });
}

async function renderPrivacy(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate9PrivacyPageData(ctx);
  if (!data) notFound();
  return createElement(Template9PrivacyPage, {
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
  const data = await getTemplate9ReservePageData(ctx);
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const branchParam = resolvedSearch.branch;
  const initialBranchSlug =
    typeof branchParam === "string" ? branchParam : undefined;

  return createElement(Template9ReservePage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    initialAvailability: data.initialAvailability,
    bannerImage: data.bannerImage,
    initialBranchSlug,
  });
}

export const template9Site: TemplateSite = {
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
  metadata: (ctx, path): Promise<Metadata> => getTemplate9Metadata(path, ctx),
};

export { TEMPLATE9_BASE_PATH };
