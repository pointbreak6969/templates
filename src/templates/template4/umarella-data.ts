import type { Metadata } from "next";
import { joinBase, type SiteContext } from "@/shared/site-context";
import {
  findBlockAcrossPages,
  isHomeSectionEnabled,
  isInternalHrefAllowed,
  pickDistinctImages,
  resolveSafeCta,
  type SiteCapabilities,
} from "@/shared/umarella-capabilities";
import {
  contextFromSiteContext,
  DEFAULT_UMARELLA_CONTEXT,
  fetchUmarellaAvailability,
  fetchUmarellaBundle,
  fetchUmarellaPost,
  fetchUmarellaPosts,
  getUmarellaRequestContext,
  type UmarellaRequestContext,
  type UmarellaSiteBundle,
} from "@/shared/umarella-client";
import {
  collectAllBlocks,
  formatBranchHours,
  formatMoney,
  formatTagLabel,
  getMainBranch,
  groupMenuItems,
  pick,
  siteHref,
  stripHtml,
  summarizeText,
} from "@/shared/umarella-helpers";
import type {
  UmarellaAvailabilityResponse,
  UmarellaBlock,
  UmarellaMenuItem,
  UmarellaNavItem,
  UmarellaPostDetail,
  UmarellaPostSummary,
  UmarellaRestaurant,
  UmarellaSiteResponse,
} from "@/shared/umarella-types";
import {
  TEMPLATE4_BASE_PATH,
  TEMPLATE4_PATH_ALIASES,
  type Template4AboutData,
  type Template4BlogIndexData,
  type Template4BlogPostCard,
  type Template4BlogSidebarData,
  type Template4BranchSummary,
  type Template4ChromeData,
  type Template4CtaLink,
  type Template4CustomSectionData,
  type Template4EventPricingPlan,
  type Template4EventsData,
  type Template4HeroSlide,
  type Template4MenuPreviewGroup,
  type Template4MenuPreviewItem,
  type Template4NavItem,
  type Template4StatItem,
  type Template4StrengthItem,
  type Template4TeamMember,
  type Template4TestimonialItem,
} from "./data";

export {
  DEFAULT_UMARELLA_CONTEXT,
  fetchUmarellaPosts,
  TEMPLATE4_BASE_PATH,
  TEMPLATE4_PATH_ALIASES,
};

export function resolveTemplate4Href(
  href: string | undefined | null,
  basePath = TEMPLATE4_BASE_PATH
): string {
  return (
    siteHref(basePath, href, TEMPLATE4_PATH_ALIASES) ?? joinBase(basePath, "/")
  );
}

function resolveBasePath(siteCtx?: SiteContext): string {
  return siteCtx ? siteCtx.basePath : TEMPLATE4_BASE_PATH;
}

async function resolveBundle(
  siteCtx?: SiteContext
): Promise<UmarellaSiteBundle> {
  const reqCtx = siteCtx
    ? contextFromSiteContext(siteCtx)
    : await getUmarellaRequestContext();
  return fetchUmarellaBundle(reqCtx);
}

export function getRestaurantInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return initials || "•";
}

function findBlock(
  blocks: UmarellaBlock[],
  type: string
): UmarellaBlock | undefined {
  return collectAllBlocks(blocks).find((block) => block.type === type);
}

function isExternalHref(href: string): boolean {
  return /^(https:|mailto:|tel:)/i.test(href);
}

function toCtaLink(
  resolved: { label: string; href: string } | null
): Template4CtaLink | null {
  if (!resolved) return null;
  return {
    label: resolved.label,
    href: resolved.href,
    external: isExternalHref(resolved.href),
  };
}

function buildBottomCta(
  basePath: string,
  restaurantName: string,
  capabilities: SiteCapabilities,
  options: { excludeMenu?: boolean } = {}
): { title: string; buttonLabel: string; buttonHref: string } | null {
  if (capabilities.hasReservations) {
    return {
      title: `Reserve Your Table at ${restaurantName}`,
      buttonLabel: "Book A Table Now",
      buttonHref: joinBase(basePath, "/reserve"),
    };
  }
  if (!options.excludeMenu && capabilities.hasMenuPage) {
    return {
      title: `Explore the Menu at ${restaurantName}`,
      buttonLabel: "Explore Our Menu",
      buttonHref: joinBase(basePath, "/menu"),
    };
  }
  if (capabilities.hasContactPage) {
    return {
      title: `Plan Your Visit to ${restaurantName}`,
      buttonLabel: "Visit & Contact Us",
      buttonHref: joinBase(basePath, "/contact"),
    };
  }
  return null;
}

function buildBranchSummaries(
  restaurantData: UmarellaRestaurant,
  capabilities: SiteCapabilities
): Template4BranchSummary[] {
  return capabilities.visibleBranches.map((branch) => {
    const hours = formatBranchHours(branch);
    const addressLine = [branch.address.line1, branch.address.city]
      .filter(Boolean)
      .join(", ");
    return {
      id: branch.id,
      slug: branch.slug,
      name: branch.name,
      city: branch.address.city,
      addressLine,
      hoursSummary: hours[0] ? `${hours[0].label}: ${hours[0].value}` : "",
      bookable:
        capabilities.hasReservations && Boolean(branch.booking?.enabled),
    };
  });
}

function formatMenuItemPreview(
  item: UmarellaMenuItem,
  showPrices: boolean
): Template4MenuPreviewItem {
  const activePrice = item.offer
    ? formatMoney(
        {
          amountMinor: item.offer.salePriceMinor,
          currency: item.price.currency,
        },
        "en-GB",
        showPrices
      )
    : formatMoney(item.price, "en-GB", showPrices);

  const original =
    showPrices && item.offer
      ? formatMoney(item.price, "en-GB", showPrices)
      : "";

  return {
    id: item.id,
    name: item.name,
    description: item.description?.trim() ?? "",
    price: activePrice,
    originalPrice: original || null,
    badgeText:
      item.offer?.label ?? (item.dishOfDay ? "Dish of the day" : null),
    imageUrl: item.imageUrl?.trim() || null,
    tags: (item.dietary ?? []).slice(0, 2),
  };
}

function buildTestimonialsFromBlock(
  block: UmarellaBlock | undefined,
  city: string,
  images: UmarellaRestaurant["images"]
): Template4TestimonialItem[] {
  const raw = Array.isArray(block?.props.items)
    ? (block.props.items as { quote?: string; name?: string; role?: string }[])
    : [];

  return raw
    .filter((item) => Boolean(item.quote?.trim()))
    .map((item, idx) => {
      const name = item.name?.trim() || "Guest";
      const customRole =
        typeof item.role === "string" ? item.role.trim() : "";
      const fallbackRole =
        idx === 0 && city ? `${city} Guest` : "Dining Guest";
      return {
        id: `t4-testimonial-${idx}`,
        name,
        role: customRole || fallbackRole,
        quote: item.quote?.trim() ?? "",
        initials: getRestaurantInitials(name),
        imageUrl: images?.[idx + 3]?.url?.trim() || null,
      };
    });
}

function buildTeamFromBlock(block: UmarellaBlock | undefined): {
  title: string;
  members: Template4TeamMember[];
} {
  const rawMembers = Array.isArray(block?.props.members)
    ? (
        block.props.members as {
          name?: string;
          role?: string;
          bio?: string;
          text?: string;
          imageUrl?: string | null;
        }[]
      )
    : [];

  return {
    title:
      typeof block?.props.title === "string" && block.props.title.trim()
        ? block.props.title.trim()
        : "Our Team",
    members: rawMembers
      .filter((m) => Boolean(m.name?.trim()))
      .map((member) => {
        const name = member.name?.trim() ?? "";
        const role = member.role?.trim() ?? "";
        const bio =
          (typeof member.bio === "string" && member.bio.trim()) ||
          (typeof member.text === "string" && member.text.trim()) ||
          "";
        return {
          name,
          role,
          bio,
          imageUrl: member.imageUrl?.trim() || null,
          initials: getRestaurantInitials(name),
        };
      }),
  };
}

function buildNavItems(
  basePath: string,
  siteData: UmarellaSiteResponse,
  capabilities: SiteCapabilities,
  lang: string
): Template4NavItem[] {
  const homeHref = joinBase(basePath, "/");
  const reserveHref = capabilities.hasReservations
    ? joinBase(basePath, "/reserve")
    : null;
  const headerConfig = siteData.website.navigation?.header;

  if (
    headerConfig?.mode === "MANUAL" &&
    Array.isArray(headerConfig.items) &&
    headerConfig.items.length > 0
  ) {
    const candidates: { label: string; href: string }[] = [];
    const visit = (item: UmarellaNavItem) => {
      const label = pick(item.label, lang, "en")?.trim();
      if (label && item.href) {
        candidates.push({ label, href: item.href });
      }
      for (const child of item.children ?? []) {
        visit(child);
      }
    };
    for (const top of headerConfig.items) {
      visit(top);
    }

    const seenHrefs = new Set<string>();
    const manualItems: Template4NavItem[] = [];

    for (const candidate of candidates) {
      if (!isInternalHrefAllowed(candidate.href, capabilities, basePath)) {
        continue;
      }
      const resolved = siteHref(
        basePath,
        candidate.href,
        TEMPLATE4_PATH_ALIASES
      );
      if (!resolved || seenHrefs.has(resolved)) continue;
      if (reserveHref && resolved === reserveHref) continue;

      seenHrefs.add(resolved);
      manualItems.push({
        id: `nav-${manualItems.length}-${candidate.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        label: candidate.label,
        href: resolved,
      });
    }

    const contactHref = joinBase(basePath, "/contact");
    if (
      capabilities.hasContactPage &&
      siteData.website.navigation?.ctas?.contact !== false &&
      isInternalHrefAllowed(contactHref, capabilities, basePath) &&
      !seenHrefs.has(contactHref)
    ) {
      manualItems.push({
        id: "contact",
        label: "Contact",
        href: contactHref,
      });
    }

    if (manualItems.length > 0) {
      return manualItems;
    }
  }

  const autoCandidates: Template4NavItem[] = [
    { id: "home", label: "Home", href: homeHref },
    ...(capabilities.hasAboutPage
      ? [{ id: "about", label: "About", href: joinBase(basePath, "/about") }]
      : []),
    ...(capabilities.hasMenuPage
      ? [{ id: "menu", label: "Menu", href: joinBase(basePath, "/menu") }]
      : []),
    ...(capabilities.hasEventsPage
      ? [
          {
            id: "events",
            label: "Private Events",
            href: joinBase(basePath, "/private-events"),
          },
        ]
      : []),
    ...(capabilities.hasBlog
      ? [{ id: "blog", label: "Blog", href: joinBase(basePath, "/blog") }]
      : []),
    ...(capabilities.hasContactPage
      ? [
          {
            id: "contact",
            label: "Contact",
            href: joinBase(basePath, "/contact"),
          },
        ]
      : []),
  ];

  return autoCandidates.filter((item) =>
    isInternalHrefAllowed(item.href, capabilities, basePath)
  );
}

function buildChromeFromBundle(
  bundle: UmarellaSiteBundle,
  basePath: string
): Template4ChromeData {
  const { site: siteData, restaurant: restaurantData, capabilities } = bundle;
  const mainBranch = getMainBranch(restaurantData);
  const lang = mainBranch.defaultLocale || "en";
  const homeHref = joinBase(basePath, "/");

  const navItems = buildNavItems(basePath, siteData, capabilities, lang);

  const socialLabels: Record<string, string> = {
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
    tripadvisor: "Tripadvisor",
  };
  const footerConfig = siteData.website.navigation?.footer;
  const socials =
    footerConfig?.showSocials === false
      ? []
      : Object.entries(restaurantData.socials ?? {})
          .filter(([, url]) => Boolean(url && /^https:/i.test(url)))
          .map(([key, url]) => ({
            label: socialLabels[key] ?? key,
            href: url as string,
          }));

  const mainHours = formatBranchHours(mainBranch);
  const hoursSummary = mainHours
    .slice(0, 2)
    .map((h) => `${h.label}: ${h.value}`)
    .join(" · ");

  const galleryImages = pickDistinctImages(
    (restaurantData.images ?? []).map((img) => ({
      url: img.url,
      alt: img.alt,
    })),
    6,
    restaurantData.name
  );

  const cityLine = [mainBranch.address.postalCode, mainBranch.address.city]
    .filter(Boolean)
    .join(" ");

  return {
    brandName: restaurantData.name,
    brandInitials: getRestaurantInitials(restaurantData.name),
    basePath,
    homeHref,
    showPrices: capabilities.showPrices,
    reserveHref: capabilities.hasReservations
      ? joinBase(basePath, "/reserve")
      : null,
    reserveLabel: "Reservation",
    menuHref: capabilities.hasMenuPage ? joinBase(basePath, "/menu") : null,
    aboutHref: capabilities.hasAboutPage ? joinBase(basePath, "/about") : null,
    eventsHref: capabilities.hasEventsPage
      ? joinBase(basePath, "/private-events")
      : null,
    blogHref: capabilities.hasBlog ? joinBase(basePath, "/blog") : null,
    contactHref: capabilities.hasContactPage
      ? joinBase(basePath, "/contact")
      : null,
    topBar: {
      phone: mainBranch.phone?.trim() || null,
      email: mainBranch.email?.trim() || null,
      hoursSummary,
    },
    navItems,
    footer: {
      tagline:
        pick(footerConfig?.text, lang, "en") ??
        stripHtml(restaurantData.description),
      hours: mainHours,
      location: {
        branchName: mainBranch.name || restaurantData.name,
        addressLine1: mainBranch.address.line1,
        addressLine2: mainBranch.address.line2,
        cityLine,
        phone: mainBranch.phone?.trim() || null,
        email: mainBranch.email?.trim() || null,
      },
      branches: buildBranchSummaries(restaurantData, capabilities),
      galleryImages,
      socials,
      privacyHref: capabilities.hasPrivacyPage
        ? joinBase(basePath, "/privacy")
        : null,
      contactHref: capabilities.hasContactPage
        ? joinBase(basePath, "/contact")
        : null,
      copyright: `© ${siteData.website.publishedAt?.slice(0, 4) ?? "2026"} ${restaurantData.name}. All rights reserved.`,
    },
  };
}

export async function getTemplate4ChromeData(
  siteCtx?: SiteContext
): Promise<Template4ChromeData> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  return buildChromeFromBundle(bundle, basePath);
}

async function buildBlogCardsFromSummaries(
  reqCtx: UmarellaRequestContext,
  summaries: UmarellaPostSummary[]
): Promise<Template4BlogPostCard[]> {
  if (summaries.length === 0) return [];
  const details = await Promise.all(
    summaries.map((summary) => fetchUmarellaPost(reqCtx, summary.slug))
  );

  return summaries.map((summary, idx) => {
    const detail = details[idx];
    return {
      slug: summary.slug,
      title: summary.title,
      excerpt: summary.excerpt ?? "",
      coverUrl: summary.coverUrl?.trim() || null,
      category: summary.category?.trim() || null,
      publishedAt: summary.publishedAt || null,
      author: detail?.author?.trim() || null,
      tags: detail?.tags ?? [],
    };
  });
}

export async function getTemplate4BlogCards(
  siteCtx?: SiteContext
): Promise<Template4BlogPostCard[]> {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasBlog) return [];
  return buildBlogCardsFromSummaries(bundle.ctx, bundle.posts.data);
}

function buildBlogSidebar(
  posts: Template4BlogPostCard[]
): Template4BlogSidebarData {
  const categoryCounts = new Map<string, number>();
  const tagSet = new Set<string>();

  for (const postItem of posts) {
    if (postItem.category) {
      categoryCounts.set(
        postItem.category,
        (categoryCounts.get(postItem.category) ?? 0) + 1
      );
    }
    for (const tag of postItem.tags) {
      tagSet.add(tag);
    }
  }

  return {
    categories: Array.from(categoryCounts.entries()).map(([name, count]) => ({
      name,
      count,
    })),
    recentPosts: posts.slice(0, 4),
    tags: Array.from(tagSet),
  };
}

export interface Template4HomeData {
  chrome: Template4ChromeData;
  restaurant: UmarellaRestaurant;
  hasReservations: boolean;
  hasAboutPage: boolean;
  hasMenuPage: boolean;
  hasBlog: boolean;
  initialAvailability: UmarellaAvailabilityResponse | null;
  heroSlides: Template4HeroSlide[];
  about: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
    imageUrl: string;
    imageAlt: string;
  } | null;
  introBanner: {
    eyebrow: string;
    title: string;
    subtitle: string;
    imageUrl: string;
    cta: Template4CtaLink | null;
  } | null;
  menuHeading: {
    eyebrow: string;
    title: string;
  };
  menuGroups: Template4MenuPreviewGroup[];
  testimonials: {
    eyebrow: string;
    title: string;
    backgroundImageUrl: string;
    items: Template4TestimonialItem[];
  };
  chefs: {
    eyebrow: string;
    title: string;
    members: Template4TeamMember[];
  };
  ingredients: {
    eyebrow: string;
    title: string;
    body: string;
    items: { title: string; text: string }[];
    images: { src: string; alt: string }[];
    cta: Template4CtaLink | null;
  } | null;
  customSections: Template4CustomSectionData[];
  recentPosts: Template4BlogPostCard[];
  bottomCta: {
    title: string;
    buttonLabel: string;
    buttonHref: string;
  } | null;
}

export async function getTemplate4HomeData(
  siteCtx?: SiteContext
): Promise<Template4HomeData> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  const {
    ctx,
    site: siteData,
    restaurant,
    menus: menusData,
    posts: postsData,
    aboutPage,
    eventsPage,
    capabilities,
  } = bundle;

  const chrome = buildChromeFromBundle(bundle, basePath);

  const [initialAvailability, blogCards] = await Promise.all([
    capabilities.hasReservations ? fetchUmarellaAvailability(ctx) : null,
    capabilities.hasBlog
      ? buildBlogCardsFromSummaries(ctx, postsData.data)
      : [],
  ]);

  const mainBranch = getMainBranch(restaurant);
  const lang = mainBranch.defaultLocale || "en";
  const enabledSections = (siteData.website.sections ?? []).filter(
    (s) => s.enabled !== false
  );
  const findSection = (idOrType: string) =>
    enabledSections.find((s) => s.id === idOrType || s.type === idOrType);

  const heroSection = findSection("hero");
  const aboutSection = findSection("about");
  const menuSection = findSection("menu");
  const featuresSection = findSection("features");
  const customSectionsRaw = enabledSections.filter((s) => s.type === "custom");

  const distinctGallery = pickDistinctImages(
    (restaurant.images ?? []).map((img) => ({ url: img.url, alt: img.alt })),
    6,
    restaurant.name
  );

  const visibleCities = Array.from(
    new Set(
      capabilities.visibleBranches
        .map((b) => b.address.city?.trim())
        .filter((c): c is string => Boolean(c))
    )
  );
  const citiesLabel = visibleCities.join(" & ");
  const cuisinesLabel = (restaurant.cuisines ?? [])
    .slice(0, 2)
    .map(formatTagLabel)
    .join(" · ");

  const slide1ImageUrl =
    heroSection?.content.imageUrl?.trim() ||
    restaurant.coverUrl?.trim() ||
    distinctGallery[0]?.src ||
    "";

  const slide1: Template4HeroSlide = {
    id: "slide-1",
    eyebrow: [restaurant.name, mainBranch.address.city]
      .filter(Boolean)
      .join(" · "),
    title: pick(heroSection?.content.title, lang, "en") ?? restaurant.name,
    accentLabel: [cuisinesLabel, restaurant.priceRange]
      .filter(Boolean)
      .join(" · "),
    subtitle:
      pick(heroSection?.content.subtitle, lang, "en") ??
      summarizeText(restaurant.description, 180),
    imageUrl: slide1ImageUrl,
    imageAlt: distinctGallery[0]?.alt ?? restaurant.name,
  };

  const heroSlides: Template4HeroSlide[] = [slide1];
  const secondDistinctImage =
    distinctGallery.find((img) => img.src !== slide1ImageUrl) ?? null;
  const heroCustomSection = customSectionsRaw.find((sec) =>
    Boolean(
      pick(sec.content.title, lang, "en")?.trim() ||
        pick(sec.content.body, lang, "en")?.trim()
    )
  );

  if (heroCustomSection) {
    const customImg = heroCustomSection.content.imageUrl?.trim() || "";
    heroSlides.push({
      id: "slide-2",
      eyebrow: [restaurant.name, citiesLabel].filter(Boolean).join(" · "),
      title:
        pick(heroCustomSection.content.title, lang, "en") ?? restaurant.name,
      accentLabel: [restaurant.priceRange, citiesLabel]
        .filter(Boolean)
        .join(" · "),
      subtitle:
        pick(heroCustomSection.content.body, lang, "en") ??
        pick(heroCustomSection.content.subtitle, lang, "en") ??
        "",
      imageUrl: customImg || secondDistinctImage?.src || slide1ImageUrl,
      imageAlt: secondDistinctImage?.alt ?? restaurant.name,
    });
  } else if (secondDistinctImage) {
    const descText = summarizeText(restaurant.description, 180);
    heroSlides.push({
      id: "slide-2",
      eyebrow: [restaurant.name, citiesLabel].filter(Boolean).join(" · "),
      title: cuisinesLabel || secondDistinctImage.alt || restaurant.name,
      accentLabel: citiesLabel || restaurant.priceRange || "",
      subtitle: descText,
      imageUrl: secondDistinctImage.src,
      imageAlt: secondDistinctImage.alt,
    });
  }

  // Section 2: About
  let about: Template4HomeData["about"] = null;
  if (isHomeSectionEnabled(capabilities, "about")) {
    const rawAboutBody =
      pick(aboutSection?.content.body, lang, "en") ??
      aboutPage?.excerpt ??
      stripHtml(restaurant.description);
    const paragraphs = (rawAboutBody ?? "")
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (paragraphs.length > 0) {
      about = {
        eyebrow:
          pick(aboutSection?.content.subtitle, lang, "en") ??
          aboutPage?.title ??
          "About",
        title:
          pick(aboutSection?.content.title, lang, "en") ??
          `Welcome to ${restaurant.name}`,
        paragraphs,
        imageUrl:
          aboutSection?.content.imageUrl?.trim() ||
          aboutPage?.coverUrl?.trim() ||
          distinctGallery[2]?.src ||
          distinctGallery[1]?.src ||
          restaurant.coverUrl?.trim() ||
          "",
        imageAlt: restaurant.name,
      };
    }
  }

  // Section 3: Intro Banner (Private Events if enabled, or first enabled custom section)
  const consumedCustomIds = new Set<string>();
  let introBanner: Template4HomeData["introBanner"] = null;

  if (capabilities.hasEventsPage && eventsPage) {
    const eventsHero = findBlock(eventsPage.blocks, "Hero");
    const eventsAnnouncement = findBlock(eventsPage.blocks, "Announcement");
    const eventsCta = toCtaLink(
      resolveSafeCta(
        basePath,
        "/private-events",
        "Explore private events",
        capabilities,
        TEMPLATE4_PATH_ALIASES,
        null
      )
    );
    introBanner = {
      eyebrow:
        (typeof eventsAnnouncement?.props.text === "string" &&
          eventsAnnouncement.props.text.trim()) ||
        eventsPage.title ||
        "Private Events",
      title:
        (typeof eventsHero?.props.subtitle === "string" &&
          eventsHero.props.subtitle.trim()) ||
        eventsPage.excerpt?.trim() ||
        eventsPage.title ||
        "Private Events",
      subtitle: "",
      imageUrl:
        (typeof eventsHero?.props.imageUrl === "string" &&
          eventsHero.props.imageUrl.trim()) ||
        eventsPage.coverUrl?.trim() ||
        distinctGallery[3]?.src ||
        restaurant.coverUrl?.trim() ||
        "",
      cta: eventsCta,
    };
  } else if (customSectionsRaw.length > 0) {
    const firstCustom = customSectionsRaw[0];
    const customTitle =
      pick(firstCustom.content.title, lang, "en")?.trim() ?? "";
    const customBody =
      pick(firstCustom.content.body, lang, "en")?.trim() ??
      pick(firstCustom.content.subtitle, lang, "en")?.trim() ??
      "";
    if (customTitle || customBody) {
      consumedCustomIds.add(firstCustom.id);
      const customCta = firstCustom.content.buttonHref
        ? toCtaLink(
            resolveSafeCta(
              basePath,
              firstCustom.content.buttonHref,
              pick(firstCustom.content.buttonLabel, lang, "en"),
              capabilities,
              TEMPLATE4_PATH_ALIASES
            )
          )
        : null;
      introBanner = {
        eyebrow:
          pick(firstCustom.content.subtitle, lang, "en")?.trim() ||
          restaurant.name,
        title: customTitle || customBody,
        subtitle: customTitle ? customBody : "",
        imageUrl:
          firstCustom.content.imageUrl?.trim() ||
          distinctGallery[2]?.src ||
          restaurant.coverUrl?.trim() ||
          "",
        cta: customCta,
      };
    }
  }

  // Section 4: Dynamic Menu Showcase
  const menuHeading = {
    eyebrow: pick(menuSection?.content.subtitle, lang, "en") ?? "Specialties",
    title: pick(menuSection?.content.title, lang, "en") ?? "Our Menu",
  };

  let menuGroups: Template4MenuPreviewGroup[] = [];
  if (isHomeSectionEnabled(capabilities, "menu")) {
    const branchPool = menusData.menus.filter(
      (item) => item.branchId === mainBranch.id && !item.soldOut
    );
    const activeItems =
      branchPool.length > 0
        ? branchPool
        : menusData.menus.filter((item) => !item.soldOut);

    menuGroups = groupMenuItems(activeItems)
      .slice(0, 6)
      .map((group) => ({
        id: group.id,
        title: group.title,
        items: group.items
          .slice(0, 3)
          .map((item) => formatMenuItemPreview(item, capabilities.showPrices)),
      }))
      .filter((group) => group.items.length > 0);
  }

  // Section 5 & 6: Testimonials & Team (across CMS pages, no fake fallbacks)
  const testimonialsBlock = findBlockAcrossPages(
    [aboutPage, eventsPage],
    "Testimonials"
  );
  const teamBlock = findBlockAcrossPages([aboutPage, eventsPage], "Team");

  const testimonials = {
    eyebrow: "Testimonials",
    title:
      typeof testimonialsBlock?.props.title === "string" &&
      testimonialsBlock.props.title.trim()
        ? testimonialsBlock.props.title.trim()
        : "What Guests Say",
    backgroundImageUrl:
      distinctGallery[4]?.src || restaurant.coverUrl?.trim() || "",
    items: buildTestimonialsFromBlock(
      testimonialsBlock,
      mainBranch.address.city,
      restaurant.images
    ),
  };

  const team = buildTeamFromBlock(teamBlock);
  const chefs = {
    eyebrow: "Team",
    title: team.title,
    members: team.members,
  };

  // Section 7: Features / Ingredients
  let ingredients: Template4HomeData["ingredients"] = null;
  if (isHomeSectionEnabled(capabilities, "features") && featuresSection) {
    const featureItems = (featuresSection.content.items ?? [])
      .map((item) => ({
        title: pick(item.title, lang, "en")?.trim() ?? "",
        text: pick(item.text, lang, "en")?.trim() ?? "",
      }))
      .filter((item) => Boolean(item.title || item.text));
    const featureBody =
      pick(featuresSection.content.body, lang, "en")?.trim() ?? "";

    if (featureItems.length > 0 || featureBody) {
      const featureImages = pickDistinctImages(
        [
          featuresSection.content.imageUrl
            ? {
                url: featuresSection.content.imageUrl,
                alt: pick(featuresSection.content.title, lang, "en"),
              }
            : null,
          ...(restaurant.images ?? [])
            .slice(2)
            .map((img) => ({ url: img.url, alt: img.alt })),
          ...(restaurant.images ?? [])
            .slice(0, 2)
            .map((img) => ({ url: img.url, alt: img.alt })),
          restaurant.coverUrl
            ? { url: restaurant.coverUrl, alt: restaurant.name }
            : null,
        ],
        2,
        restaurant.name
      );

      const safeFeatureCta = toCtaLink(
        resolveSafeCta(
          basePath,
          featuresSection.content.buttonHref ?? "/about",
          pick(featuresSection.content.buttonLabel, lang, "en") ?? "Learn more",
          capabilities,
          TEMPLATE4_PATH_ALIASES
        )
      );

      ingredients = {
        eyebrow:
          pick(featuresSection.content.subtitle, lang, "en") ?? "Highlights",
        title:
          pick(featuresSection.content.title, lang, "en") ?? restaurant.name,
        body: featureBody,
        items: featureItems,
        images: featureImages,
        cta: safeFeatureCta,
      };
    }
  }

  // Additional Custom Sections
  const customSections: Template4CustomSectionData[] = customSectionsRaw
    .filter((sec) => !consumedCustomIds.has(sec.id))
    .map((sec) => {
      const title = pick(sec.content.title, lang, "en")?.trim() ?? "";
      const body = pick(sec.content.body, lang, "en")?.trim() ?? "";
      const eyebrow =
        pick(sec.content.subtitle, lang, "en")?.trim() || restaurant.name;
      const imageUrl = sec.content.imageUrl?.trim() || null;
      const cta = sec.content.buttonHref
        ? toCtaLink(
            resolveSafeCta(
              basePath,
              sec.content.buttonHref,
              pick(sec.content.buttonLabel, lang, "en"),
              capabilities,
              TEMPLATE4_PATH_ALIASES
            )
          )
        : null;
      return {
        id: sec.id,
        eyebrow,
        title,
        body,
        imageUrl,
        cta,
      };
    })
    .filter((sec) => Boolean(sec.title || sec.body));

  return {
    chrome,
    restaurant,
    hasReservations: capabilities.hasReservations,
    hasAboutPage: capabilities.hasAboutPage,
    hasMenuPage: capabilities.hasMenuPage,
    hasBlog: capabilities.hasBlog,
    initialAvailability,
    heroSlides,
    about,
    introBanner,
    menuHeading,
    menuGroups,
    testimonials,
    chefs,
    ingredients,
    customSections,
    recentPosts: capabilities.hasBlog ? blogCards.slice(0, 3) : [],
    bottomCta: buildBottomCta(basePath, restaurant.name, capabilities),
  };
}

export interface Template4MenuPageData {
  chrome: Template4ChromeData;
  restaurant: UmarellaRestaurant;
  menus: UmarellaMenuItem[];
  bannerSubtitle: string;
  heading: {
    eyebrow: string;
    title: string;
  };
  bottomCta: {
    title: string;
    buttonLabel: string;
    buttonHref: string;
  } | null;
}

export async function getTemplate4MenuPageData(
  siteCtx?: SiteContext
): Promise<Template4MenuPageData | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasMenuPage) return null;

  const chrome = buildChromeFromBundle(bundle, basePath);
  const mainBranch = getMainBranch(bundle.restaurant);
  const lang = mainBranch.defaultLocale || "en";
  const menuSection = (bundle.site.website.sections ?? []).find(
    (s) => s.enabled !== false && (s.id === "menu" || s.type === "menu")
  );

  const cuisinesSubtitle = (bundle.restaurant.cuisines ?? [])
    .map(formatTagLabel)
    .join(", ");

  return {
    chrome,
    restaurant: bundle.restaurant,
    menus: bundle.menus.menus,
    bannerSubtitle:
      stripHtml(bundle.restaurant.description) || cuisinesSubtitle,
    heading: {
      eyebrow: pick(menuSection?.content.subtitle, lang, "en") ?? "Specialties",
      title: pick(menuSection?.content.title, lang, "en") ?? "Our Menu",
    },
    bottomCta: buildBottomCta(
      basePath,
      bundle.restaurant.name,
      bundle.capabilities,
      { excludeMenu: true }
    ),
  };
}

export async function getTemplate4AboutData(
  siteCtx?: SiteContext
): Promise<Template4AboutData | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  const {
    site: siteData,
    restaurant: restaurantData,
    aboutPage,
    eventsPage,
    capabilities,
  } = bundle;

  if (!capabilities.hasAboutPage || !aboutPage) return null;

  const chrome = buildChromeFromBundle(bundle, basePath);
  const mainBranch = getMainBranch(restaurantData);
  const lang = mainBranch.defaultLocale || "en";
  const sections = (siteData.website.sections ?? []).filter(
    (s) => s.enabled !== false
  );
  const aboutSection = sections.find(
    (s) => s.id === "about" || s.type === "about"
  );
  const featuresSection = sections.find(
    (s) => s.id === "features" || s.type === "features"
  );

  const statsBlock = findBlockAcrossPages([aboutPage, eventsPage], "Stats");
  const stats: Template4StatItem[] = Array.isArray(statsBlock?.props.items)
    ? (statsBlock.props.items as { value?: string; label?: string }[])
        .map((item) => ({
          value: item.value?.trim() ?? "",
          label: item.label?.trim() ?? "",
        }))
        .filter((item) => Boolean(item.value && item.label))
    : [];

  const strengths: Template4StrengthItem[] = isHomeSectionEnabled(
    capabilities,
    "features"
  )
    ? (featuresSection?.content.items ?? [])
        .map((item) => ({
          title: pick(item.title, lang, "en")?.trim() ?? "",
          text: pick(item.text, lang, "en")?.trim() ?? "",
          imageUrl: item.imageUrl?.trim() || null,
        }))
        .filter((item) => Boolean(item.title || item.text))
    : [];

  const teamBlock = findBlockAcrossPages([aboutPage, eventsPage], "Team");
  const testimonialsBlock = findBlockAcrossPages(
    [aboutPage, eventsPage],
    "Testimonials"
  );
  const team = buildTeamFromBlock(teamBlock);
  const testimonials = buildTestimonialsFromBlock(
    testimonialsBlock,
    mainBranch.address.city,
    restaurantData.images
  );

  return {
    chrome,
    banner: {
      title: aboutPage.title || "About",
      subtitle:
        aboutPage.excerpt?.trim() || stripHtml(restaurantData.description),
      imageUrl:
        aboutPage.coverUrl?.trim() ||
        restaurantData.images?.[2]?.url?.trim() ||
        restaurantData.coverUrl?.trim() ||
        "",
    },
    story: {
      eyebrow: aboutPage.title || "About",
      title:
        pick(aboutSection?.content.title, lang, "en") ??
        aboutPage.title ??
        restaurantData.name,
      excerpt: aboutPage.excerpt?.trim() ?? "",
      contentHtml:
        aboutPage.content?.trim() ||
        (pick(aboutSection?.content.body, lang, "en") ?? ""),
      imageUrl:
        aboutSection?.content.imageUrl?.trim() ||
        aboutPage.coverUrl?.trim() ||
        restaurantData.images?.[5]?.url?.trim() ||
        restaurantData.coverUrl?.trim() ||
        "",
      stats,
    },
    strengths: {
      eyebrow:
        pick(featuresSection?.content.subtitle, lang, "en") ?? "Highlights",
      title: pick(featuresSection?.content.title, lang, "en") ?? "Our Approach",
      items: strengths,
    },
    team: {
      eyebrow: "Team",
      title: team.title,
      members: team.members,
    },
    testimonials,
    cta: buildBottomCta(basePath, restaurantData.name, capabilities),
  };
}

export async function getTemplate4ReservePageData(
  siteCtx?: SiteContext
): Promise<{
  chrome: Template4ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  bannerImage: string;
} | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasReservations) return null;

  const initialAvailability = await fetchUmarellaAvailability(bundle.ctx);
  if (!initialAvailability) return null;

  const chrome = buildChromeFromBundle(bundle, basePath);
  const { restaurant } = bundle;
  const bannerImage =
    restaurant.images?.find((img) => img.kind === "COVER")?.url?.trim() ||
    restaurant.images?.[0]?.url?.trim() ||
    restaurant.coverUrl?.trim() ||
    "";

  return {
    chrome,
    restaurant,
    initialAvailability,
    bannerImage,
  };
}

export async function getTemplate4BlogIndexData(
  siteCtx?: SiteContext
): Promise<Template4BlogIndexData | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasBlog) return null;

  const chrome = buildChromeFromBundle(bundle, basePath);
  const posts = await buildBlogCardsFromSummaries(
    bundle.ctx,
    bundle.posts.data
  );

  return {
    chrome,
    banner: {
      title: "Blog",
      subtitle: `Stories, seasonal updates, and notes from ${bundle.restaurant.name}.`,
      imageUrl:
        posts[0]?.coverUrl ||
        bundle.restaurant.images?.[7]?.url?.trim() ||
        bundle.restaurant.coverUrl?.trim() ||
        "",
    },
    posts,
    sidebar: buildBlogSidebar(posts),
  };
}

export async function getTemplate4BlogPostData(
  slug: string,
  siteCtx?: SiteContext
): Promise<{
  chrome: Template4ChromeData;
  bannerImageUrl: string;
  post: UmarellaPostDetail;
  prevPost: Template4BlogPostCard | null;
  nextPost: Template4BlogPostCard | null;
  sidebar: Template4BlogSidebarData;
} | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasBlog) return null;

  const [post, allPosts] = await Promise.all([
    fetchUmarellaPost(bundle.ctx, slug),
    buildBlogCardsFromSummaries(bundle.ctx, bundle.posts.data),
  ]);

  if (!post) return null;

  const chrome = buildChromeFromBundle(bundle, basePath);
  const currentIdx = allPosts.findIndex((p) => p.slug === slug);
  const prevPost = currentIdx > 0 ? allPosts[currentIdx - 1] : null;
  const nextPost =
    currentIdx >= 0 && currentIdx < allPosts.length - 1
      ? allPosts[currentIdx + 1]
      : null;

  return {
    chrome,
    bannerImageUrl:
      post.coverUrl?.trim() ||
      bundle.restaurant.images?.[7]?.url?.trim() ||
      bundle.restaurant.coverUrl?.trim() ||
      "",
    post,
    prevPost,
    nextPost,
    sidebar: buildBlogSidebar(allPosts),
  };
}

export async function getTemplate4EventsData(
  siteCtx?: SiteContext
): Promise<Template4EventsData | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  const {
    restaurant: restaurantData,
    eventsPage,
    capabilities,
  } = bundle;

  if (!capabilities.hasEventsPage || !eventsPage) return null;

  const chrome = buildChromeFromBundle(bundle, basePath);
  const mainBranch = getMainBranch(restaurantData);
  const allBlocks = collectAllBlocks(eventsPage.blocks ?? []);

  const heroBlock = allBlocks.find((b) => b.type === "Hero");
  const announcementBlock = allBlocks.find((b) => b.type === "Announcement");
  const statsBlock = allBlocks.find((b) => b.type === "Stats");
  const columnsBlock = allBlocks.find((b) => b.type === "Columns");
  const imageTextBlock = allBlocks.find((b) => b.type === "ImageText");
  const gridBlock = allBlocks.find((b) => b.type === "Grid");
  const carouselBlock = allBlocks.find((b) => b.type === "Carousel");
  const galleryBlock = allBlocks.find((b) => b.type === "Gallery");
  const pricingBlock = allBlocks.find((b) => b.type === "Pricing");
  const tabsBlock = allBlocks.find((b) => b.type === "Tabs");
  const faqBlock = allBlocks.find((b) => b.type === "Faq");
  const bookingBlock = allBlocks.find((b) => b.type === "Booking");

  const stats: Template4StatItem[] = Array.isArray(statsBlock?.props.items)
    ? (statsBlock.props.items as { value?: string; label?: string }[])
        .map((item) => ({
          value: item.value?.trim() ?? "",
          label: item.label?.trim() ?? "",
        }))
        .filter((item) => Boolean(item.value && item.label))
    : [];

  const firstCol = Array.isArray(columnsBlock?.props.first)
    ? (columnsBlock.props.first as UmarellaBlock[])
    : [];
  const secondCol = Array.isArray(columnsBlock?.props.second)
    ? (columnsBlock.props.second as UmarellaBlock[])
    : [];
  const roomHeading = firstCol.find((b) => b.type === "Heading");
  const roomText = firstCol.find((b) => b.type === "Text");
  const roomImage = secondCol.find((b) => b.type === "Image");

  const roomBodyHtml =
    (typeof roomText?.props.body === "string" && roomText.props.body.trim()) ||
    eventsPage.content?.trim() ||
    "";
  const roomImageUrl =
    (typeof roomImage?.props.imageUrl === "string" &&
      roomImage.props.imageUrl.trim()) ||
    eventsPage.coverUrl?.trim() ||
    restaurantData.images?.[1]?.url?.trim() ||
    "";
  const roomHeadingText =
    (typeof roomHeading?.props.text === "string" &&
      roomHeading.props.text.trim()) ||
    eventsPage.title ||
    "Private Dining";

  const room: Template4EventsData["room"] =
    roomBodyHtml || roomImageUrl
      ? {
          eyebrow: roomHeadingText,
          title: eventsPage.excerpt?.trim() || roomHeadingText,
          bodyHtml: roomBodyHtml,
          imageUrl: roomImageUrl,
        }
      : null;

  let foodToShare: Template4EventsData["foodToShare"] = null;
  if (imageTextBlock) {
    const rawButtonHref =
      typeof imageTextBlock.props.buttonHref === "string"
        ? imageTextBlock.props.buttonHref
        : undefined;
    const rawButtonLabel =
      typeof imageTextBlock.props.buttonLabel === "string"
        ? imageTextBlock.props.buttonLabel
        : undefined;
    const safeFoodCta = rawButtonHref
      ? toCtaLink(
          resolveSafeCta(
            basePath,
            rawButtonHref,
            rawButtonLabel,
            capabilities,
            TEMPLATE4_PATH_ALIASES
          )
        )
      : null;

    foodToShare = {
      eyebrow: eventsPage.title || "Gatherings",
      title:
        typeof imageTextBlock.props.title === "string" &&
        imageTextBlock.props.title.trim()
          ? imageTextBlock.props.title.trim()
          : eventsPage.title,
      bodyHtml:
        typeof imageTextBlock.props.body === "string"
          ? imageTextBlock.props.body
          : "",
      imageUrl:
        (typeof imageTextBlock.props.imageUrl === "string" &&
          imageTextBlock.props.imageUrl.trim()) ||
        restaurantData.images?.[2]?.url?.trim() ||
        "",
      cta: safeFoodCta,
    };
  }

  const carouselItems = Array.isArray(carouselBlock?.props.items)
    ? (
        carouselBlock.props.items as {
          title?: string;
          text?: string;
          imageUrl?: string;
        }[]
      )
    : [];

  const occasions = Array.isArray(gridBlock?.props.items)
    ? (gridBlock.props.items as UmarellaBlock[])
        .map((block, idx) => {
          const title =
            typeof block.props.text === "string" && block.props.text.trim()
              ? block.props.text.trim()
              : carouselItems[idx]?.title?.trim() ?? "";
          return {
            title,
            text: carouselItems[idx]?.text?.trim() ?? "",
            imageUrl:
              carouselItems[idx]?.imageUrl?.trim() ||
              restaurantData.images?.[idx + 4]?.url?.trim() ||
              restaurantData.coverUrl?.trim() ||
              "",
          };
        })
        .filter((item) => Boolean(item.title))
    : [];

  const gallery = Array.isArray(galleryBlock?.props.images)
    ? (galleryBlock.props.images as { imageUrl?: string; alt?: string }[])
        .map((item) => ({
          imageUrl: item.imageUrl?.trim() ?? "",
          caption: item.alt?.trim() ?? "",
        }))
        .filter((item) => Boolean(item.imageUrl))
    : [];

  const plans: Template4EventPricingPlan[] = Array.isArray(
    pricingBlock?.props.plans
  )
    ? (
        pricingBlock.props.plans as {
          title?: string;
          price?: number | null;
          period?: string;
          features?: string;
          featured?: boolean;
        }[]
      )
        .filter((plan) => Boolean(plan.title?.trim()))
        .map((plan) => ({
          title: plan.title?.trim() ?? "",
          priceMinor: typeof plan.price === "number" ? plan.price : null,
          period: plan.period?.trim() ?? "",
          features: (plan.features ?? "")
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
          highlighted: Boolean(plan.featured),
        }))
    : [];

  const tabs = Array.isArray(tabsBlock?.props.items)
    ? (tabsBlock.props.items as { title?: string; body?: string }[])
        .map((tab) => ({
          title: tab.title?.trim() ?? "",
          body: tab.body?.trim() ?? "",
        }))
        .filter((tab) => Boolean(tab.title && tab.body))
    : [];

  const faqItems = Array.isArray(faqBlock?.props.items)
    ? (faqBlock.props.items as { question?: string; answer?: string }[])
        .map((item) => ({
          question: item.question?.trim() ?? "",
          answer: item.answer?.trim() ?? "",
        }))
        .filter((item) => Boolean(item.question && item.answer))
    : [];

  const fallbackCta = buildBottomCta(
    basePath,
    restaurantData.name,
    capabilities
  );
  const bookingCta = bookingBlock
    ? resolveSafeCta(
        basePath,
        typeof bookingBlock.props.buttonHref === "string"
          ? bookingBlock.props.buttonHref
          : "/reserve",
        typeof bookingBlock.props.buttonLabel === "string"
          ? bookingBlock.props.buttonLabel
          : "Book a table",
        capabilities,
        TEMPLATE4_PATH_ALIASES
      )
    : null;

  let bookingBanner: Template4EventsData["bookingBanner"] = null;
  if (bookingBlock && bookingCta) {
    bookingBanner = {
      title:
        typeof bookingBlock.props.title === "string" &&
        bookingBlock.props.title.trim()
          ? bookingBlock.props.title.trim()
          : eventsPage.title,
      body:
        typeof bookingBlock.props.body === "string"
          ? bookingBlock.props.body.trim()
          : "",
      buttonLabel: bookingCta.label,
      buttonHref: bookingCta.href,
    };
  } else if (fallbackCta) {
    bookingBanner = {
      title: fallbackCta.title,
      body: "",
      buttonLabel: fallbackCta.buttonLabel,
      buttonHref: fallbackCta.buttonHref,
    };
  }

  return {
    chrome,
    currency: mainBranch.currency || "EUR",
    showPrices: capabilities.showPrices,
    banner: {
      title:
        (typeof heroBlock?.props.title === "string" &&
          heroBlock.props.title.trim()) ||
        eventsPage.title ||
        "Private Events",
      subtitle:
        (typeof heroBlock?.props.subtitle === "string" &&
          heroBlock.props.subtitle.trim()) ||
        eventsPage.excerpt?.trim() ||
        "",
      imageUrl:
        (typeof heroBlock?.props.imageUrl === "string" &&
          heroBlock.props.imageUrl.trim()) ||
        eventsPage.coverUrl?.trim() ||
        restaurantData.coverUrl?.trim() ||
        "",
    },
    announcement:
      announcementBlock &&
      typeof announcementBlock.props.text === "string" &&
      announcementBlock.props.text.trim()
        ? {
            text: announcementBlock.props.text.trim(),
            buttonLabel:
              typeof announcementBlock.props.buttonLabel === "string" &&
              announcementBlock.props.buttonLabel.trim()
                ? announcementBlock.props.buttonLabel.trim()
                : "Inquire",
          }
        : null,
    stats,
    room,
    foodToShare,
    occasions,
    gallery,
    pricing: {
      title: "Packages",
      plans,
    },
    tabs,
    faq: {
      title:
        typeof faqBlock?.props.title === "string" &&
        faqBlock.props.title.trim()
          ? faqBlock.props.title.trim()
          : "Questions",
      items: faqItems,
    },
    bookingBanner,
  };
}

export async function getTemplate4ContactData(siteCtx?: SiteContext): Promise<{
  chrome: Template4ChromeData;
  restaurant: UmarellaRestaurant;
  whatsapp: { phone: string; message?: string } | null;
  faq: { title: string; items: { question: string; answer: string }[] } | null;
} | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasContactPage) return null;

  const chrome = buildChromeFromBundle(bundle, basePath);
  const faqBlock = findBlockAcrossPages(
    [bundle.aboutPage, bundle.eventsPage],
    "Faq"
  );
  const faqItems = Array.isArray(faqBlock?.props.items)
    ? (faqBlock.props.items as { question?: string; answer?: string }[])
        .map((item) => ({
          question: item.question?.trim() ?? "",
          answer: item.answer?.trim() ?? "",
        }))
        .filter((item) => Boolean(item.question && item.answer))
    : [];

  return {
    chrome,
    restaurant: bundle.restaurant,
    whatsapp: bundle.site.website.integrations?.whatsapp ?? null,
    faq:
      faqItems.length > 0
        ? {
            title:
              typeof faqBlock?.props.title === "string" &&
              faqBlock.props.title.trim()
                ? faqBlock.props.title.trim()
                : "Questions",
            items: faqItems,
          }
        : null,
  };
}

export async function getTemplate4PrivacyPageData(
  siteCtx?: SiteContext
): Promise<{
  chrome: Template4ChromeData;
  title: string;
  excerpt: string;
  contentHtml: string;
  bannerImage: string;
} | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasPrivacyPage || !bundle.privacyPage) return null;

  const chrome = buildChromeFromBundle(bundle, basePath);
  const { privacyPage, restaurant } = bundle;

  return {
    chrome,
    title: privacyPage.title || "Privacy Policy",
    excerpt: privacyPage.excerpt?.trim() ?? "",
    contentHtml: privacyPage.content ?? "",
    bannerImage:
      privacyPage.coverUrl?.trim() ||
      restaurant.coverUrl?.trim() ||
      restaurant.images?.[0]?.url?.trim() ||
      "",
  };
}

export async function getTemplate4Metadata(
  path: string[],
  siteCtx?: SiteContext
): Promise<Metadata> {
  const bundle = await resolveBundle(siteCtx);
  const {
    ctx,
    site: siteData,
    restaurant,
    aboutPage,
    eventsPage,
    privacyPage,
    capabilities,
  } = bundle;

  const mainBranch = getMainBranch(restaurant);
  const lang = mainBranch.defaultLocale || "en";
  const rawSeoTitle = pick(siteData.website.seo?.title, lang, "en")?.trim();
  const rawSeoDesc = pick(
    siteData.website.seo?.description,
    lang,
    "en"
  )?.trim();

  const seoMatchesBrand = Boolean(
    rawSeoTitle &&
      rawSeoTitle.toLowerCase().includes(restaurant.name.toLowerCase())
  );
  const homeTitle = seoMatchesBrand
    ? rawSeoTitle!
    : [restaurant.name, mainBranch.address.city].filter(Boolean).join(" · ") ||
      restaurant.name;
  const defaultDescription =
    (seoMatchesBrand ? rawSeoDesc : undefined) ||
    stripHtml(restaurant.description) ||
    [
      (restaurant.cuisines ?? []).map(formatTagLabel).join(", "),
      mainBranch.address.city,
    ]
      .filter(Boolean)
      .join(" · ") ||
    restaurant.name;

  if (path.length === 0) {
    return { title: homeTitle, description: defaultDescription };
  }

  const [first, second] = path;

  if (first === "menu" && path.length === 1) {
    if (!capabilities.hasMenuPage) return {};
    return {
      title: `Menu · ${restaurant.name}`,
      description: defaultDescription,
    };
  }

  if (first === "about" && path.length === 1) {
    if (!capabilities.hasAboutPage || !aboutPage) return {};
    return {
      title: `${aboutPage.seo?.title || aboutPage.title || "About"} · ${restaurant.name}`,
      description:
        aboutPage.seo?.description || aboutPage.excerpt || defaultDescription,
    };
  }

  if ((first === "private-events" || first === "events") && path.length === 1) {
    if (!capabilities.hasEventsPage || !eventsPage) return {};
    return {
      title: `${eventsPage.seo?.title || eventsPage.title || "Private Events"} · ${restaurant.name}`,
      description:
        eventsPage.seo?.description || eventsPage.excerpt || defaultDescription,
    };
  }

  if (first === "privacy" && path.length === 1) {
    if (!capabilities.hasPrivacyPage || !privacyPage) return {};
    return {
      title: `${privacyPage.seo?.title || privacyPage.title || "Privacy Policy"} · ${restaurant.name}`,
      description:
        privacyPage.seo?.description ||
        privacyPage.excerpt ||
        defaultDescription,
    };
  }

  if (first === "contact" && path.length === 1) {
    if (!capabilities.hasContactPage) return {};
    return {
      title: `Contact · ${restaurant.name}`,
      description: defaultDescription,
    };
  }

  if ((first === "reserve" || first === "book") && path.length === 1) {
    if (!capabilities.hasReservations) return {};
    return {
      title: `Reservation · ${restaurant.name}`,
      description: defaultDescription,
    };
  }

  if (first === "blog" && path.length === 1) {
    if (!capabilities.hasBlog) return {};
    return {
      title: `Blog · ${restaurant.name}`,
      description: defaultDescription,
    };
  }

  if (first === "blog" && second && path.length === 2) {
    if (!capabilities.hasBlog) return {};
    const post = await fetchUmarellaPost(ctx, second);
    if (!post) return {};
    return {
      title: `${post.seo?.title || post.title} · ${restaurant.name}`,
      description: post.seo?.description || post.excerpt || defaultDescription,
    };
  }

  return {};
}
