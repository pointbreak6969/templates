import { createElement, type ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type {
  SiteContext,
  SiteSearchParams,
  TemplateSite,
} from "@/shared/site-context";
import { Template5AboutPage } from "./Template5AboutPage";
import { Template5BlogPage } from "./Template5BlogPage";
import { Template5ContactPage } from "./Template5ContactPage";
import { Template5EventsPage } from "./Template5EventsPage";
import { Template5Home } from "./Template5Home";
import { Template5MenuPage } from "./Template5MenuPage";
import { Template5PostPage } from "./Template5PostPage";
import { Template5PrivacyPage } from "./Template5PrivacyPage";
import { Template5ReservePage } from "./Template5ReservePage";
import { TEMPLATE5_BASE_PATH } from "./data";
import { template5FontClassName, template5RootStyle } from "./fonts";
import "./theme.css";
import {
  getTemplate5AboutData,
  getTemplate5BlogIndexData,
  getTemplate5BlogPostData,
  getTemplate5ContactData,
  getTemplate5EventsData,
  getTemplate5HomeData,
  getTemplate5MenuPageData,
  getTemplate5Metadata,
  getTemplate5PrivacyPageData,
  getTemplate5ReservePageData,
} from "./umarella-data";

function Template5Shell({ children }: { children: ReactNode }) {
  return createElement(
    "div",
    {
      style: template5RootStyle,
      className: `${template5FontClassName} t5-root w-full bg-white text-[#212025] antialiased`,
    },
    children
  );
}

async function renderHome(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate5HomeData(ctx);
  return createElement(Template5Home, { data });
}

async function renderAbout(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate5AboutData(ctx);
  if (!data) notFound();
  return createElement(Template5AboutPage, { data });
}

async function renderMenu(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate5MenuPageData(ctx);
  if (!data) notFound();
  return createElement(Template5MenuPage, {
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
  const data = await getTemplate5EventsData(ctx);
  if (!data) notFound();
  return createElement(Template5EventsPage, { data });
}

async function renderBlogIndex(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate5BlogIndexData(ctx);
  if (!data) notFound();
  return createElement(Template5BlogPage, { data });
}

async function renderBlogPost(
  ctx: SiteContext,
  slug: string
): Promise<ReactNode> {
  const data = await getTemplate5BlogPostData(slug, ctx);
  if (!data) notFound();
  return createElement(Template5PostPage, {
    chrome: data.chrome,
    bannerImageUrl: data.bannerImageUrl,
    post: data.post,
    prevPost: data.prevPost,
    nextPost: data.nextPost,
    sidebar: data.sidebar,
  });
}

async function renderContact(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate5ContactData(ctx);
  if (!data) notFound();
  return createElement(Template5ContactPage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    bannerImage: data.bannerImage,
    whatsapp: data.whatsapp,
    faq: data.faq,
  });
}

async function renderPrivacy(ctx: SiteContext): Promise<ReactNode> {
  const data = await getTemplate5PrivacyPageData(ctx);
  if (!data) notFound();
  return createElement(Template5PrivacyPage, {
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
  const data = await getTemplate5ReservePageData(ctx);
  if (!data) notFound();

  const resolvedSearch = await searchParams;
  const branchParam = resolvedSearch.branch;
  const dateParam = resolvedSearch.date;
  const partyParam = resolvedSearch.partySize;
  const startsAtParam = resolvedSearch.startsAt;

  const initialBranchSlug =
    typeof branchParam === "string" ? branchParam : undefined;
  const initialDate = typeof dateParam === "string" ? dateParam : undefined;
  const parsedParty =
    typeof partyParam === "string" ? Number(partyParam) : Number.NaN;
  const initialPartySize = Number.isFinite(parsedParty)
    ? parsedParty
    : undefined;
  const initialStartsAt =
    typeof startsAtParam === "string" ? startsAtParam : undefined;

  return createElement(Template5ReservePage, {
    chrome: data.chrome,
    restaurant: data.restaurant,
    initialAvailability: data.initialAvailability,
    bannerImage: data.bannerImage,
    initialBranchSlug,
    initialDate,
    initialPartySize,
    initialStartsAt,
  });
}

export const template5Site: TemplateSite = {
  Shell: Template5Shell,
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
  metadata: (ctx, path): Promise<Metadata> => getTemplate5Metadata(path, ctx),
};

export { TEMPLATE5_BASE_PATH };
