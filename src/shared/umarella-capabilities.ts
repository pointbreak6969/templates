import type {
  UmarellaBlock,
  UmarellaBranch,
  UmarellaMenusResponse,
  UmarellaPageDetail,
  UmarellaPostsResponse,
  UmarellaRestaurant,
  UmarellaSiteResponse,
} from "./umarella-types";
import { collectAllBlocks, EVENTS_PAGES_ENABLED, siteHref } from "./umarella-helpers";

export interface SiteCapabilities {
  showPrices: boolean;
  hasReservations: boolean;
  hasMenuPage: boolean;
  hasMenuItems: boolean;
  hasAboutPage: boolean;
  hasEventsPage: boolean;
  hasPrivacyPage: boolean;
  hasContactPage: boolean;
  hasBlog: boolean;
  hasGalleryImages: boolean;
  visibleBranches: UmarellaBranch[];
  bookableBranches: UmarellaBranch[];
  enabledSectionTypes: Set<string>;
  enabledSectionIds: Set<string>;
}

export function computeSiteCapabilities({
  site,
  restaurant,
  menus,
  posts,
  aboutPage,
  eventsPage,
  privacyPage,
}: {
  site: UmarellaSiteResponse;
  restaurant: UmarellaRestaurant;
  menus: UmarellaMenusResponse;
  posts: UmarellaPostsResponse;
  aboutPage: UmarellaPageDetail | null;
  eventsPage: UmarellaPageDetail | null;
  privacyPage: UmarellaPageDetail | null;
}): SiteCapabilities {
  const standard = site.website.pages?.standard ?? {};
  const ctas = site.website.navigation?.ctas ?? {};

  const visibleBranches = (restaurant.branches ?? []).filter(
    (branch) => branch.onWebsite !== false
  );
  const bookableBranches = visibleBranches.filter(
    (branch) => Boolean(branch.booking?.enabled)
  );

  const hasReservations =
    standard.reservations !== false &&
    standard.book !== false &&
    ctas.book !== false &&
    bookableBranches.length > 0;

  const hasMenuPage = standard.menu !== false;
  const hasMenuItems = (menus.menus?.length ?? 0) > 0;

  const hasAboutEntry = (restaurant.entryPages ?? []).some(
    (page) => page.slug === "about"
  );
  const hasAboutPage =
    standard.about !== false &&
    aboutPage !== null &&
    (Boolean(aboutPage.content?.trim()) ||
      (aboutPage.blocks?.length ?? 0) > 0 ||
      hasAboutEntry);

  const hasEventsPage =
    EVENTS_PAGES_ENABLED &&
    standard.events !== false &&
    standard["private-events"] !== false &&
    eventsPage !== null &&
    (Boolean(eventsPage.content?.trim()) || (eventsPage.blocks?.length ?? 0) > 0);

  const hasPrivacyPage =
    standard.privacy !== false &&
    privacyPage !== null &&
    (Boolean(privacyPage.content?.trim()) || (privacyPage.blocks?.length ?? 0) > 0);

  const hasContactPage = standard.contact !== false;
  const hasBlog =
    Boolean(restaurant.hasPosts) && (posts.data?.length ?? 0) > 0;

  const hasGalleryImages =
    (restaurant.images ?? []).some((img) => Boolean(img.url)) ||
    Boolean(restaurant.coverUrl);

  const enabledSectionTypes = new Set<string>();
  const enabledSectionIds = new Set<string>();
  for (const section of site.website.sections ?? []) {
    if (section.enabled !== false) {
      if (section.type) enabledSectionTypes.add(section.type);
      if (section.id) enabledSectionIds.add(section.id);
    }
  }

  return {
    showPrices: true,
    hasReservations,
    hasMenuPage,
    hasMenuItems,
    hasAboutPage,
    hasEventsPage,
    hasPrivacyPage,
    hasContactPage,
    hasBlog,
    hasGalleryImages,
    visibleBranches,
    bookableBranches,
    enabledSectionTypes,
    enabledSectionIds,
  };
}

export function isHomeSectionEnabled(
  capabilities: SiteCapabilities,
  idOrType: string
): boolean {
  return (
    capabilities.enabledSectionIds.has(idOrType) ||
    capabilities.enabledSectionTypes.has(idOrType)
  );
}

/**
 * Checks whether a canonical or template-prefixed link target is enabled
 * for the current restaurant capabilities.
 */
export function isInternalHrefAllowed(
  rawHref: string | undefined | null,
  capabilities: SiteCapabilities,
  basePath = "",
  extraEntrySlugs: Set<string> = new Set()
): boolean {
  if (!rawHref) return false;
  if (/^(https:|mailto:|tel:)/i.test(rawHref)) return true;
  if (rawHref.startsWith("#")) return true;
  if (!rawHref.startsWith("/")) return false;

  const [pathOnly] = rawHref.split(/[?#]/);
  let canonical = pathOnly;
  if (basePath && canonical.startsWith(basePath)) {
    canonical = canonical.slice(basePath.length) || "/";
  }

  if (canonical === "/" || canonical === "") return true;
  if (canonical === "/book" || canonical === "/reserve") {
    return capabilities.hasReservations;
  }
  if (canonical === "/menu") return capabilities.hasMenuPage;
  if (canonical === "/about") return capabilities.hasAboutPage;
  if (canonical === "/private-events" || canonical === "/events") {
    return capabilities.hasEventsPage;
  }
  if (canonical === "/privacy") return capabilities.hasPrivacyPage;
  if (canonical === "/contact") return capabilities.hasContactPage;
  if (canonical === "/blog" || canonical.startsWith("/blog/")) {
    return capabilities.hasBlog;
  }

  const slug = canonical.replace(/^\/+/, "").split("/")[0];
  if (extraEntrySlugs.has(slug)) return true;

  return false;
}

/**
 * Resolves a CTA button `{ label, href }`, falling back gracefully (or returning `null`)
 * when its target route is disabled (e.g. `/book` when reservations are off).
 */
export function resolveSafeCta(
  basePath: string,
  rawHref: string | undefined | null,
  rawLabel: string | undefined | null,
  capabilities: SiteCapabilities,
  pathAliases: Record<string, string> = {},
  fallback?: { label: string; href: string } | null
): { label: string; href: string } | null {
  if (rawHref && isInternalHrefAllowed(rawHref, capabilities, basePath)) {
    const resolved = siteHref(basePath, rawHref, pathAliases);
    if (resolved) {
      return {
        label: rawLabel?.trim() || "Learn more",
        href: resolved,
      };
    }
  }

  if (fallback !== undefined) {
    if (!fallback) return null;
    if (isInternalHrefAllowed(fallback.href, capabilities, basePath)) {
      const resolvedFallback = siteHref(basePath, fallback.href, pathAliases) ?? fallback.href;
      return { label: fallback.label, href: resolvedFallback };
    }
  }

  if (capabilities.hasMenuPage) {
    return { label: "View menu", href: `${basePath}/menu` };
  }
  if (capabilities.hasContactPage) {
    return { label: "Contact us", href: `${basePath}/contact` };
  }
  return null;
}

/**
 * Extracts distinct non-empty image URLs in priority order without duplicates.
 */
export function pickDistinctImages(
  candidates: ({ url?: string | null; alt?: string | null } | null | undefined)[],
  maxCount: number,
  fallbackAlt: string
): { src: string; alt: string }[] {
  const seen = new Set<string>();
  const result: { src: string; alt: string }[] = [];

  for (const item of candidates) {
    const src = item?.url?.trim();
    if (!src || seen.has(src)) continue;
    seen.add(src);
    result.push({
      src,
      alt: item?.alt?.trim() || fallbackAlt,
    });
    if (result.length >= maxCount) break;
  }

  return result;
}

/**
 * Finds the first block of a given type across one or more CMS pages (including nested Sections/Columns).
 */
export function findBlockAcrossPages(
  pages: (UmarellaPageDetail | null | undefined)[],
  type: string
): UmarellaBlock | undefined {
  for (const page of pages) {
    if (!page?.blocks?.length) continue;
    const found = collectAllBlocks(page.blocks).find((b) => b.type === type);
    if (found) return found;
  }
  return undefined;
}
