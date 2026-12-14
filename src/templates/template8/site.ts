import { createElement, type ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type {
  SiteContext,
  SiteSearchParams,
  TemplateSite,
} from "@/shared/site-context";
import { Template8AboutPage } from "./Template8AboutPage";
import { Template8BlogPage } from "./Template8BlogPage";
import { Template8ContactPage } from "./Template8ContactPage";
import { Template8EventsPage } from "./Template8EventsPage";
import { Template8Home } from "./Template8Home";
import { Template8MenuPage } from "./Template8MenuPage";
import { Template8PostPage } from "./Template8PostPage";
import { Template8PrivacyPage } from "./Template8PrivacyPage";
import { Template8ReservePage } from "./Template8ReservePage";
import { TEMPLATE8_BASE_PATH } from "./data";
import "./theme.css";
import {
  getTemplate8AboutData,
  getTemplate8BlogIndexData,
  getTemplate8BlogPostData,
  getTemplate8ContactData,
  getTemplate8EventsData,
  getTemplate8HomeData,
  getTemplate8MenuPageData,
  getTemplate8Metadata,
  getTemplate8PrivacyPageData,
  getTemplate8ReservePageData,
} from "./umarella-data";

async function renderHome(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate8HomeData(ctx);
  return createElement(Template8Home, { data });
}

async function renderAbout(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate8AboutData(ctx);
  if (!data) notFound();
  return createElement(Template8AboutPage, { data });
}

async function renderMenu(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate8MenuPageData(ctx);
  if (!data) notFound();
  return createElement(Template8MenuPage, {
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
  const data = await getTemplate8EventsData(ctx);
  if (!data) notFound();
  return createElement(Template8EventsPage, { data });
}

async function renderBlogIndex(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate8BlogIndexData(ctx);
  if (!data) notFound();
  return createElement(Template8BlogPage, { data });
}

async function renderBlogPost(
  ctx: SiteContext,
  slug: string
): Promise<ReactNode> {
  const data = await getTemplate8BlogPostData(slug, ctx);
  if (!data) notFound();
  return createElement(Template8PostPage, {
    chrome: data.chrome,
    bannerImageUrl: data.bannerImageUrl,
    post: data.post,
    prevPost: data.prevPost,
    nextPost: data.nextPost,
    sidebar: data.sidebar,
  });
}

async function renderContact(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate8ContactData(ctx);
  if (!data) notFound();
  return createElement(Template8ContactPage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    bannerImage: data.bannerImage,
    whatsapp: data.whatsapp,
    faq: data.faq,
  });
}

async function renderPrivacy(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate8PrivacyPageData(ctx);
  if (!data) notFound();
  return createElement(Template8PrivacyPage, {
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
  const data = await getTemplate8ReservePageData(ctx);
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const branchParam = resolvedSearch.branch;
  const initialBranchSlug =
    typeof branchParam === "string" ? branchParam : undefined;

  return createElement(Template8ReservePage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    initialAvailability: data.initialAvailability,
    bannerImage: data.bannerImage,
    initialBranchSlug,
  });
}

export const template8Site: TemplateSite = {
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
  metadata: (ctx, path): Promise<Metadata> => getTemplate8Metadata(path, ctx),
};

export { TEMPLATE8_BASE_PATH };
