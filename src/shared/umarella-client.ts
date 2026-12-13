import { cacheLife, cacheTag } from "next/cache";
import { cookies, headers } from "next/headers";
import {
  ACTIVE_TENANT_SLUG,
  resolveTenantKey,
  SCENARIO_COOKIE_NAME,
} from "./fake-tenants";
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
  UmarellaSiteResponse,
} from "./umarella-types";

import type { SiteContext } from "./site-context";

export interface UmarellaRequestContext {
  host: string;
  scenario: string;
  basePath?: string;
}

export function contextFromSiteContext(
  siteCtx: SiteContext
): UmarellaRequestContext {
  return {
    host: siteCtx.host,
    scenario: API_URL ? "live" : siteCtx.slug,
    basePath: siteCtx.basePath,
  };
}

export const DEFAULT_UMARELLA_CONTEXT: UmarellaRequestContext = {
  host: process.env.UMARELLA_SITE_HOST ?? "localhost",
  scenario: resolveTenantKey(ACTIVE_TENANT_SLUG),
};

/**
 * Reads the request host and active mock scenario cookie inside a `<Suspense>` boundary.
 */
export async function getUmarellaRequestContext(): Promise<UmarellaRequestContext> {
  const [headerStore, cookieStore] = await Promise.all([headers(), cookies()]);
  const rawHost =
    process.env.UMARELLA_SITE_HOST ??
    headerStore.get("x-forwarded-host") ??
    headerStore.get("host") ??
    "localhost";
  const host = rawHost.split(",")[0].trim() || "localhost";
  const cookieScenario = API_URL
    ? "live"
    : resolveTenantKey(cookieStore.get(SCENARIO_COOKIE_NAME)?.value);

  return {
    host,
    scenario: cookieScenario,
  };
}

export async function fetchUmarellaSite(
  ctx: UmarellaRequestContext
): Promise<UmarellaSiteResponse> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella", "website", `scenario:${ctx.scenario}`, `host:${ctx.host}`);
  return umarella<UmarellaSiteResponse>(
    `/v1/public/sites/resolve?host=${encodeURIComponent(ctx.host)}`,
    {},
    ctx.scenario
  );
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
    return { menus: Array.isArray(res?.menus) ? res.menus : [] };
  } catch {
    return { menus: [] };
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
