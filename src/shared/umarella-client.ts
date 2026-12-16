import { cacheLife, cacheTag } from "next/cache";
import { headers } from "next/headers";
import {
  computeSiteCapabilities,
  type SiteCapabilities,
} from "./umarella-capabilities";
import { API_URL, umarella } from "./umarella-demo";
import type {
  UmarellaAvailabilityResponse,
  UmarellaMenusResponse,
  UmarellaPageDetail,
  UmarellaPostDetail,
  UmarellaPostsResponse,
  UmarellaRestaurant,
  UmarellaSeoResponse,
  UmarellaSiteResponse,
} from "./umarella-types";

import type { SiteContext } from "./site-context";

export interface UmarellaRequestContext {
  host: string;
  scenario: string;
  basePath?: string;
  slug?: string;
}

export function contextFromSiteContext(
  siteCtx: SiteContext
): UmarellaRequestContext {
  return {
    host: siteCtx.host,
    scenario: siteCtx.apiOrigin
      ? siteCtx.apiOrigin
      : siteCtx.live || API_URL
        ? "live"
        : siteCtx.slug,
    basePath: siteCtx.basePath,
    ...(siteCtx.live ? { slug: siteCtx.slug } : {}),
  };
}

export const DEFAULT_UMARELLA_CONTEXT: UmarellaRequestContext = {
  host: process.env.UMARELLA_SITE_HOST ?? "localhost",
  scenario: "demo",
};

/**
 * Reads the request host inside a `<Suspense>` boundary.
 */
export async function getUmarellaRequestContext(): Promise<UmarellaRequestContext> {
  const headerStore = await headers();
  const rawHost =
    process.env.UMARELLA_SITE_HOST ??
    headerStore.get("x-forwarded-host") ??
    headerStore.get("host") ??
    "localhost";
  const host = rawHost.split(",")[0].trim() || "localhost";

  return {
    host,
    scenario: API_URL ? "live" : "demo",
  };
}

function buildFallbackSiteFromRestaurant(
  restaurant: UmarellaRestaurant
): UmarellaSiteResponse {
  const hasBooking = (restaurant.branches ?? []).some(
    (b) => b.onWebsite !== false && b.booking?.enabled
  );
  const entrySlugs = new Set((restaurant.entryPages ?? []).map((p) => p.slug));
  return {
    preview: true,
    domain: null,
    restaurant: { slug: restaurant.slug, name: restaurant.name },
    website: {
      subdomain: restaurant.slug,
      publishedAt: null,
      template: { key: "template1", version: 1 },
      theme: { logoUrl: restaurant.logoUrl },
      sections: [
        { id: "hero", type: "hero", enabled: true, content: {} },
        { id: "about", type: "about", enabled: true, content: {} },
        { id: "menu", type: "menu", enabled: true, content: {} },
        { id: "features", type: "features", enabled: true, content: {} },
        { id: "gallery", type: "gallery", enabled: true, content: {} },
        { id: "contact", type: "contact", enabled: true, content: {} },
      ],
      pages: {
        standard: {
          home: true,
          about: entrySlugs.has("about"),
          menu: true,
          gallery: true,
          reservations: hasBooking,
          contact: true,
          events: entrySlugs.has("private-events") || entrySlugs.has("events"),
          privacy: entrySlugs.has("privacy"),
          terms: false,
        },
        homePage: null,
      },
      navigation: {
        header: { mode: "AUTO" },
        ctas: { book: hasBooking, menu: true, contact: true, directions: true },
        footer: { mode: "AUTO", showSocials: true },
      },
    },
  };
}

function normalizeSiteResponse(res: UmarellaSiteResponse): UmarellaSiteResponse {
  return {
    ...res,
    domain: res.domain ?? null,
    website: {
      ...res.website,
      sections: Array.isArray(res.website?.sections)
        ? res.website.sections.map((section) => ({
            ...section,
            content: section.content ?? {},
          }))
        : [],
    },
  };
}

export async function fetchUmarellaSite(
  ctx: UmarellaRequestContext
): Promise<UmarellaSiteResponse> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella", "website", `scenario:${ctx.scenario}`, `host:${ctx.host}`);
  try {
    const res = await umarella<UmarellaSiteResponse>(
      `/v1/public/sites/resolve?host=${encodeURIComponent(ctx.host)}`,
      {},
      ctx.scenario
    );
    return normalizeSiteResponse(res);
  } catch (err) {
    if (!ctx.slug) throw err;
    const localHost = `${ctx.slug}.localhost`;
    if (ctx.host !== localHost) {
      try {
        const localRes = await umarella<UmarellaSiteResponse>(
          `/v1/public/sites/resolve?host=${encodeURIComponent(localHost)}`,
          {},
          ctx.scenario
        );
        return normalizeSiteResponse(localRes);
      } catch {
        // Fall through to restaurant-based fallback below
      }
    }
    const restaurant = await umarella<UmarellaRestaurant>(
      `/v1/public/restaurants/${encodeURIComponent(ctx.slug)}`,
      {},
      ctx.scenario
    );
    return buildFallbackSiteFromRestaurant(restaurant);
  }
}

export async function fetchUmarellaRestaurant(
  ctx: UmarellaRequestContext
): Promise<UmarellaRestaurant> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella", "restaurant", `scenario:${ctx.scenario}`, `host:${ctx.host}`);
  const site = await fetchUmarellaSite(ctx);
  const slug = encodeURIComponent(site.restaurant.slug);
  return umarella<UmarellaRestaurant>(
    `/v1/public/restaurants/${slug}`,
    {},
    ctx.scenario
  );
}

export async function fetchUmarellaMenus(
  ctx: UmarellaRequestContext
): Promise<UmarellaMenusResponse> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella", "menus", `scenario:${ctx.scenario}`, `host:${ctx.host}`);
  const site = await fetchUmarellaSite(ctx);
  const slug = encodeURIComponent(site.restaurant.slug);
  try {
    const res = await umarella<UmarellaMenusResponse>(
      `/v1/public/restaurants/${slug}/menus`,
      {},
      ctx.scenario
    );
    return {
      menus: Array.isArray(res?.menus) ? res.menus : [],
      pdfs: Array.isArray(res?.pdfs) ? res.pdfs : [],
    };
  } catch {
    return { menus: [], pdfs: [] };
  }
}

export async function fetchUmarellaPosts(
  ctx: UmarellaRequestContext
): Promise<UmarellaPostsResponse> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella", "posts", `scenario:${ctx.scenario}`, `host:${ctx.host}`);
  const [site, restaurant] = await Promise.all([
    fetchUmarellaSite(ctx),
    fetchUmarellaRestaurant(ctx),
  ]);
  if (!restaurant.hasPosts) {
    return { data: [] };
  }
  const slug = encodeURIComponent(site.restaurant.slug);
  try {
    const res = await umarella<UmarellaPostsResponse>(
      `/v1/public/restaurants/${slug}/posts`,
      {},
      ctx.scenario
    );
    return { data: Array.isArray(res?.data) ? res.data : [] };
  } catch {
    return { data: [] };
  }
}

export async function fetchUmarellaPost(
  ctx: UmarellaRequestContext,
  postSlug: string
): Promise<UmarellaPostDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(
    "umarella",
    "posts",
    `post:${postSlug}`,
    `scenario:${ctx.scenario}`,
    `host:${ctx.host}`
  );
  const [site, restaurant] = await Promise.all([
    fetchUmarellaSite(ctx),
    fetchUmarellaRestaurant(ctx),
  ]);
  if (!restaurant.hasPosts) return null;
  const slug = encodeURIComponent(site.restaurant.slug);
  try {
    return await umarella<UmarellaPostDetail>(
      `/v1/public/restaurants/${slug}/posts/${encodeURIComponent(postSlug)}`,
      {},
      ctx.scenario
    );
  } catch {
    return null;
  }
}

export async function fetchUmarellaPage(
  ctx: UmarellaRequestContext,
  pageSlug: string
): Promise<UmarellaPageDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(
    "umarella",
    "pages",
    `page:${pageSlug}`,
    `scenario:${ctx.scenario}`,
    `host:${ctx.host}`
  );
  const site = await fetchUmarellaSite(ctx);
  const slug = encodeURIComponent(site.restaurant.slug);
  try {
    return await umarella<UmarellaPageDetail>(
      `/v1/public/restaurants/${slug}/pages/${encodeURIComponent(pageSlug)}`,
      {},
      ctx.scenario
    );
  } catch {
    return null;
  }
}

export async function fetchUmarellaAvailability(
  ctx: UmarellaRequestContext,
  date = "2026-12-18",
  partySize = 2
): Promise<UmarellaAvailabilityResponse | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("umarella", "availability", `scenario:${ctx.scenario}`, `host:${ctx.host}`);
  const site = await fetchUmarellaSite(ctx);
  const slug = encodeURIComponent(site.restaurant.slug);
  try {
    return await umarella<UmarellaAvailabilityResponse>(
      `/v1/public/restaurants/${slug}/availability?date=${encodeURIComponent(date)}&partySize=${partySize}`,
      {},
      ctx.scenario
    );
  } catch {
    return null;
  }
}

export async function fetchUmarellaSeo(
  ctx: UmarellaRequestContext,
  page?: string,
  branch?: string
): Promise<UmarellaSeoResponse | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(
    "umarella",
    "seo",
    `page:${page ?? "home"}`,
    `scenario:${ctx.scenario}`,
    `host:${ctx.host}`
  );
  const site = await fetchUmarellaSite(ctx);
  const slug = encodeURIComponent(site.restaurant.slug);
  const params = new URLSearchParams();
  if (page) params.set("page", page);
  if (branch) params.set("branch", branch);
  const qs = params.toString();
  try {
    return await umarella<UmarellaSeoResponse>(
      `/v1/public/restaurants/${slug}/seo${qs ? `?${qs}` : ""}`,
      {},
      ctx.scenario
    );
  } catch {
    return null;
  }
}

export interface UmarellaSiteBundle {
  ctx: UmarellaRequestContext;
  site: UmarellaSiteResponse;
  restaurant: UmarellaRestaurant;
  menus: UmarellaMenusResponse;
  posts: UmarellaPostsResponse;
  aboutPage: UmarellaPageDetail | null;
  eventsPage: UmarellaPageDetail | null;
  privacyPage: UmarellaPageDetail | null;
  capabilities: SiteCapabilities;
}

export async function fetchUmarellaBundle(
  ctx?: UmarellaRequestContext
): Promise<UmarellaSiteBundle> {
  const resolvedCtx = ctx ?? (await getUmarellaRequestContext());

  const [site, restaurant, menus, posts, aboutPage, privateEventsPage, altEventsPage, privacyPage] =
    await Promise.all([
      fetchUmarellaSite(resolvedCtx),
      fetchUmarellaRestaurant(resolvedCtx),
      fetchUmarellaMenus(resolvedCtx),
      fetchUmarellaPosts(resolvedCtx),
      fetchUmarellaPage(resolvedCtx, "about"),
      fetchUmarellaPage(resolvedCtx, "private-events"),
      fetchUmarellaPage(resolvedCtx, "events"),
      fetchUmarellaPage(resolvedCtx, "privacy"),
    ]);

  const eventsPage = privateEventsPage ?? altEventsPage;
  const capabilities = computeSiteCapabilities({
    site,
    restaurant,
    menus,
    posts,
    aboutPage,
    eventsPage,
    privacyPage,
  });

  return {
    ctx: resolvedCtx,
    site,
    restaurant,
    menus,
    posts,
    aboutPage,
    eventsPage,
    privacyPage,
    capabilities,
  };
}
