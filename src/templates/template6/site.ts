import { createElement, type ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type {
  SiteContext,
  SiteSearchParams,
  TemplateSite,
} from "@/shared/site-context";
import { Template6AboutPage } from "./Template6AboutPage";
import { Template6BlogPage } from "./Template6BlogPage";
import { Template6ContactPage } from "./Template6ContactPage";
import { Template6EventsPage } from "./Template6EventsPage";
import { Template6Home } from "./Template6Home";
import { Template6MenuPage } from "./Template6MenuPage";
import { Template6PostPage } from "./Template6PostPage";
import { Template6PrivacyPage } from "./Template6PrivacyPage";
import { Template6ReservePage } from "./Template6ReservePage";
import { TEMPLATE6_BASE_PATH } from "./data";
import "./theme.css";
import {
  getTemplate6AboutData,
  getTemplate6BlogIndexData,
  getTemplate6BlogPostData,
  getTemplate6ContactData,
  getTemplate6EventsData,
  getTemplate6HomeData,
  getTemplate6MenuPageData,
  getTemplate6Metadata,
  getTemplate6PrivacyPageData,
  getTemplate6ReservePageData,
} from "./umarella-data";

async function renderHome(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate6HomeData(ctx);
  return createElement(Template6Home, { data });
}

async function renderAbout(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate6AboutData(ctx);
  if (!data) notFound();
  return createElement(Template6AboutPage, { data });
}

async function renderMenu(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate6MenuPageData(ctx);
  if (!data) notFound();
  return createElement(Template6MenuPage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    menus: data.menus,
    bannerImage: data.bannerImage,
    bannerSubtitle: data.bannerSubtitle,
    heading: data.heading,
    bottomCta: data.bottomCta,
  });
}

async function renderEvents(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate6EventsData(ctx);
  if (!data) notFound();
  return createElement(Template6EventsPage, { data });
}

async function renderBlogIndex(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate6BlogIndexData(ctx);
  if (!data) notFound();
  return createElement(Template6BlogPage, { data });
}

async function renderBlogPost(
  ctx: SiteContext,
  slug: string
): Promise<ReactNode> {
  const data = await getTemplate6BlogPostData(slug, ctx);
  if (!data) notFound();
  return createElement(Template6PostPage, {
    chrome: data.chrome,
    bannerImageUrl: data.bannerImageUrl,
    post: data.post,
    prevPost: data.prevPost,
    nextPost: data.nextPost,
    sidebar: data.sidebar,
  });
}

async function renderContact(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate6ContactData(ctx);
  if (!data) notFound();
  return createElement(Template6ContactPage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    bannerImage: data.bannerImage,
    whatsapp: data.whatsapp,
    faq: data.faq,
  });
}

async function renderPrivacy(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate6PrivacyPageData(ctx);
  if (!data) notFound();
  return createElement(Template6PrivacyPage, {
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
  const data = await getTemplate6ReservePageData(ctx);
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const branchParam = resolvedSearch.branch;
  const initialBranchSlug =
    typeof branchParam === "string" ? branchParam : undefined;

  return createElement(Template6ReservePage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    initialAvailability: data.initialAvailability,
    bannerImage: data.bannerImage,
    initialBranchSlug,
  });
}

export const template6Site: TemplateSite = {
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
  metadata: (ctx, path): Promise<Metadata> => getTemplate6Metadata(path, ctx),
};

export { TEMPLATE6_BASE_PATH };
