import { createElement, type ReactNode } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  joinBase,
  type SiteContext,
  type SiteSearchParams,
  type TemplateSite,
} from "@/shared/site-context";
import { template3Serif } from "./fonts";
import { Template3AboutPage } from "./Template3AboutPage";
import { Template3BlogPage } from "./Template3BlogPage";
import { Template3ContactPage } from "./Template3ContactPage";
import { Template3EventsPage } from "./Template3EventsPage";
import { Template3Home } from "./Template3Home";
import { Template3MenuPage } from "./Template3MenuPage";
import { Template3PostPage } from "./Template3PostPage";
import { Template3ReservePage } from "./Template3ReservePage";
import {
  getTemplate3AboutData,
  getTemplate3BlogIndexData,
  getTemplate3BlogPostData,
  getTemplate3ContactData,
  getTemplate3EventsData,
  getTemplate3HomeData,
  getTemplate3MenuPageData,
  getTemplate3Metadata,
  getTemplate3ReservePageData,
} from "./umarella-data";

function Template3Shell({ children }: { children: ReactNode }) {
  return createElement(
    "div",
    {
      className: `${template3Serif.variable} w-full bg-[#F4EBDD] text-[#183D32]`,
    },
    children
  );
}

async function renderTemplate3(
  ctx: SiteContext,
  path: string[],
  searchParams: Promise<SiteSearchParams>
): Promise<ReactNode> {
  const [first, second] = path;

  if (!first) {
    const data = await getTemplate3HomeData(ctx);
    return createElement(Template3Home, { data });
  }

  switch (first) {
    case "about": {
      const data = await getTemplate3AboutData(ctx);
      if (!data) notFound();
      return createElement(Template3AboutPage, { data });
    }

    case "menu": {
      const data = await getTemplate3MenuPageData(ctx);
      if (!data) notFound();
      return createElement(Template3MenuPage, {
        chrome: data.chrome,
        restaurant: data.restaurant,
        menus: data.menus,
      });
    }

    case "blog": {
      if (second) {
        const data = await getTemplate3BlogPostData(second, ctx);
        if (!data) notFound();
        return createElement(Template3PostPage, {
          chrome: data.chrome,
          bannerImageUrl: data.bannerImageUrl,
          post: data.post,
          prevPost: data.prevPost,
          nextPost: data.nextPost,
          sidebar: data.sidebar,
        });
      }

      const data = await getTemplate3BlogIndexData(ctx);
      if (!data) notFound();
      return createElement(Template3BlogPage, { data });
    }

    case "private-events": {
      const data = await getTemplate3EventsData(ctx);
      if (!data) notFound();
      return createElement(Template3EventsPage, { data });
    }

    case "events": {
      const data = await getTemplate3EventsData(ctx);
      if (!data) notFound();
      redirect(joinBase(ctx.basePath, "/private-events"));
    }

    case "book": {
      const data = await getTemplate3ReservePageData(ctx);
      if (!data) notFound();
      redirect(joinBase(ctx.basePath, "/reserve"));
    }

    case "reserve": {
      // Only this page awaits search params, so every other page stays cacheable.
      const resolvedSearch = await searchParams;
      const branch =
        typeof resolvedSearch.branch === "string"
          ? resolvedSearch.branch
          : undefined;
      const data = await getTemplate3ReservePageData(ctx);
      // Walk-in restaurants never reach /availability: the data function
      // returns null before fetching when reservations are disabled.
      if (!data) notFound();
      return createElement(Template3ReservePage, {
        chrome: data.chrome,
        restaurant: data.restaurant,
        initialAvailability: data.initialAvailability,
        bannerImage: data.bannerImage,
        initialBranchSlug: branch,
      });
    }

    case "contact": {
      const data = await getTemplate3ContactData(ctx);
      if (!data) notFound();
      return createElement(Template3ContactPage, {
        chrome: data.chrome,
        restaurant: data.restaurant,
        whatsapp: data.whatsapp,
        faq: data.faq,
      });
    }

    default:
      notFound();
  }
}

export const template3Site: TemplateSite = {
  Shell: Template3Shell,
  render: renderTemplate3,
  metadata: (ctx: SiteContext, path: string[]): Promise<Metadata> =>
    getTemplate3Metadata(path, ctx),
};
