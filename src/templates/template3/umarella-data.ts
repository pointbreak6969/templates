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
  getOptionalMainBranch,
  pick,
  siteHref,
  stripHtml,
  summarizeText,
} from "@/shared/umarella-helpers";
import type {
  UmarellaAvailabilityResponse,
  UmarellaBlock,
  UmarellaBranch,
  UmarellaMenuItem,
  UmarellaPageDetail,
  UmarellaPostDetail,
  UmarellaRestaurant,
  UmarellaSiteResponse,
} from "@/shared/umarella-types";
import {
  TEMPLATE3_BASE_PATH,
  TEMPLATE3_PATH_ALIASES,
  type Template3AboutData,
  type Template3BlogIndexData,
  type Template3BlogPostCard,
  type Template3BlogSidebarData,
  type Template3BranchSummary,
  type Template3ChromeData,
  type Template3CustomSectionData,
  type Template3EventPricingPlan,
  type Template3EventsData,
  type Template3ExperienceItem,
  type Template3FeaturedDish,
  type Template3FooterColumn,
  type Template3HomeData,
  type Template3NavItem,
  type Template3PrivacyData,
  type Template3ReserveShowcaseData,
  type Template3StatItem,
  type Template3StrengthItem,
  type Template3TeamMember,
  type Template3TestimonialItem,
  type Template3TestimonialsData,
  type Template3VideoStoryData,
} from "./data";

export {
  DEFAULT_UMARELLA_CONTEXT,
  fetchUmarellaPosts,
  TEMPLATE3_BASE_PATH,
  TEMPLATE3_PATH_ALIASES,
};

const KIND_LABELS: Record<string, string> = {
  STARTERS: "Starter",
  MAIN: "Main Course",
  SIDES: "Side",
  DRINKS: "Drink",
  SPECIAL_OFFERS: "Special Offer",
  OTHER: "Specialty",
};

async function resolveContextAndBase(siteCtx?: SiteContext): Promise<{
  reqCtx: UmarellaRequestContext;
  basePath: string;
}> {
  if (siteCtx) {
    return {
      reqCtx: contextFromSiteContext(siteCtx),
      basePath: siteCtx.basePath,
    };
  }
  const reqCtx = await getUmarellaRequestContext();
  return {
    reqCtx,
    basePath: reqCtx.basePath ?? TEMPLATE3_BASE_PATH,
  };
}

export async function getTemplate3Bundle(siteCtx?: SiteContext): Promise<{
  bundle: UmarellaSiteBundle;
  basePath: string;
}> {
  const { reqCtx, basePath } = await resolveContextAndBase(siteCtx);
  const bundle = await fetchUmarellaBundle(reqCtx);
  return { bundle, basePath };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "•";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getUniqueCities(branches: UmarellaBranch[]): string[] {
  const seen = new Set<string>();
  const cities: string[] = [];
  for (const branch of branches) {
    const city = branch.address.city?.trim();
    if (city && !seen.has(city)) {
      seen.add(city);
      cities.push(city);
    }
  }
  return cities;
}

function buildBranchSummaries(
  visibleBranches: UmarellaBranch[]
): Template3BranchSummary[] {
  return visibleBranches.map((branch) => {
    const hours = formatBranchHours(branch);
    const firstLine = hours[0] ? `${hours[0].label}: ${hours[0].value}` : "";
    const addressLine = [branch.address.line1, branch.address.city]
      .map((s) => s?.trim())
      .filter(Boolean)
      .join(", ");
    return {
      id: branch.id,
      name: branch.name,
      slug: branch.slug,
      city: branch.address.city ?? "",
      addressLine,
      hoursSummary: firstLine,
      bookable: Boolean(branch.booking?.enabled),
    };
  });
}

function buildVideoStoryData({
  restaurantData,
  aboutSection,
  aboutPage,
  eventsPage,
  capabilities,
  lang,
  includeAboutPageBody,
}: {
  restaurantData: UmarellaRestaurant;
  aboutSection: UmarellaSiteResponse["website"]["sections"][number] | undefined;
  aboutPage: UmarellaPageDetail | null;
  eventsPage: UmarellaPageDetail | null;
  capabilities: SiteCapabilities;
  lang: string;
  includeAboutPageBody: boolean;
}): Template3VideoStoryData | null {
  const candidatePages: (UmarellaPageDetail | null)[] = [
    capabilities.hasAboutPage ? aboutPage : null,
    capabilities.hasEventsPage ? eventsPage : null,
  ];
  const videoBlock = findBlockAcrossPages(candidatePages, "Video");
  const videoEmbedUrl =
    typeof videoBlock?.props.embedUrl === "string" &&
    videoBlock.props.embedUrl.trim()
      ? videoBlock.props.embedUrl.trim()
      : null;
  const videoCaption =
    typeof videoBlock?.props.caption === "string" &&
    videoBlock.props.caption.trim()
      ? videoBlock.props.caption.trim()
      : restaurantData.name;

  const rawDescription = stripHtml(restaurantData.description);
  const sectionLines = (pick(aboutSection?.content.body, lang, "en") ?? "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const activeAboutPage = capabilities.hasAboutPage ? aboutPage : null;
  const aboutPageText = includeAboutPageBody
    ? [activeAboutPage?.excerpt?.trim(), stripHtml(activeAboutPage?.content)]
        .filter(Boolean)
        .join(" ")
        .trim()
    : "";

  const candidateParagraphs = [
    ...sectionLines,
    ...(aboutPageText ? [aboutPageText] : []),
    ...(sectionLines.length === 0 && !aboutPageText && rawDescription
      ? [rawDescription]
      : []),
  ];

  const seenParagraphs = new Set<string>();
  const paragraphs: string[] = [];
  for (const para of candidateParagraphs) {
    const normalized = para.replace(/\s+/g, " ").trim();
    if (!normalized || seenParagraphs.has(normalized)) continue;
    seenParagraphs.add(normalized);
    paragraphs.push(normalized);
  }

  if (paragraphs.length === 0) {
    return null;
  }

  const pickedImages = pickDistinctImages(
    [
      {
        url: aboutSection?.content.imageUrl,
        alt: restaurantData.name,
      },
      ...(activeAboutPage?.coverUrl
        ? [
            {
              url: activeAboutPage.coverUrl,
              alt: activeAboutPage.title || restaurantData.name,
            },
          ]
        : []),
      ...(restaurantData.images ?? [])
        .slice(1)
        .map((img) => ({ url: img.url, alt: img.alt })),
      ...(restaurantData.images ?? [])
        .slice(0, 1)
        .map((img) => ({ url: img.url, alt: img.alt })),
      { url: restaurantData.coverUrl, alt: restaurantData.name },
    ],
    3,
    restaurantData.name
  );

  return {
    eyebrow:
      pick(aboutSection?.content.subtitle, lang, "en") ?? restaurantData.name,
    title:
      pick(aboutSection?.content.title, lang, "en") ??
      activeAboutPage?.title ??
      `About ${restaurantData.name}`,
    paragraphs,
    videoEmbedUrl,
    watchLabel: "Watch Video",
    watchCaption: videoCaption,
    images: {
      main: pickedImages[0] ?? null,
      topLeft: pickedImages[1] ?? null,
      bottomRight: pickedImages[2] ?? null,
    },
  };
}

function buildTestimonialsData(
  pages: (UmarellaPageDetail | null)[],
  city: string
): Template3TestimonialsData | null {
  const testimonialsBlock = findBlockAcrossPages(pages, "Testimonials");
  const rawTestimonials = Array.isArray(testimonialsBlock?.props.items)
    ? (testimonialsBlock.props.items as {
        quote?: string;
        name?: string;
        role?: string;
      }[])
    : [];

  const items: Template3TestimonialItem[] = rawTestimonials
    .filter((item) => Boolean(item.quote?.trim()))
    .map((item, idx) => {
      const name = item.name?.trim() || "Guest";
      const defaultRole = city ? `${city} guest` : "Guest";
      return {
        id: `testimonial-${idx}`,
        name,
        role: item.role?.trim() || defaultRole,
        quote: item.quote!.trim(),
        initials: getInitials(name),
      };
    });

  if (items.length === 0) {
    return null;
  }

  const customTitle =
    typeof testimonialsBlock?.props.title === "string" &&
    testimonialsBlock.props.title.trim()
      ? testimonialsBlock.props.title.trim()
      : "Feedback from our guests";
  const customSubtitle =
    typeof testimonialsBlock?.props.subtitle === "string"
      ? testimonialsBlock.props.subtitle.trim()
      : "";

  return {
    eyebrow: "Guestbook",
    title: customTitle,
    subtitle: customSubtitle,
    items,
  };
}

export function buildTemplate3Chrome(
  bundle: UmarellaSiteBundle,
  basePath: string
): Template3ChromeData {
  const { site: siteData, restaurant: restaurantData } = bundle;
  // Template3 ships no privacy route, so never advertise or fetch one — a backend
  // privacy page must not produce a 404 link in the footer.
  const capabilities: SiteCapabilities = {
    ...bundle.capabilities,
    hasPrivacyPage: false,
  };
  const optionalMainBranch = getOptionalMainBranch(restaurantData);
  const lang = optionalMainBranch?.defaultLocale || "en";
  const homeHref = joinBase(basePath, "/");
  const reserveHref = capabilities.hasReservations
    ? joinBase(basePath, "/reserve")
    : null;

  const headerNav = siteData.website.navigation?.header;
  const rawNavItems =
    headerNav?.mode === "MANUAL" && headerNav.items?.length
      ? headerNav.items
      : [
          { label: { en: "Home" }, href: "/" },
          ...(capabilities.hasMenuPage
            ? [{ label: { en: "Menu" }, href: "/menu" }]
            : []),
          ...(restaurantData.entryPages ?? [])
            .filter((page) => page.showInNav)
            .map((page) => ({
              label: { en: page.title },
              href: `/${page.slug}`,
            })),
          ...(capabilities.hasBlog
            ? [{ label: { en: "Journal" }, href: "/blog" }]
            : []),
        ];

  const navItems: Template3NavItem[] = [];
  const seenHrefs = new Set<string>();

  const tryPushNavItem = (id: string, label: string, rawHref: string) => {
    if (!isInternalHrefAllowed(rawHref, capabilities, basePath)) return;
    const resolved = siteHref(basePath, rawHref, TEMPLATE3_PATH_ALIASES);
    if (!resolved || seenHrefs.has(resolved)) return;
    seenHrefs.add(resolved);
    navItems.push({ id, label, href: resolved });
  };

  for (const [idx, item] of rawNavItems.entries()) {
    const parentLabel = pick(item.label, lang, "en") ?? "Link";
    tryPushNavItem(`nav-${idx}`, parentLabel, item.href);

    for (const [childIdx, child] of (item.children ?? []).entries()) {
      const childLabel = pick(child.label, lang, "en") ?? "Page";
      tryPushNavItem(`nav-${idx}-${childIdx}`, childLabel, child.href);
    }
  }

  if (capabilities.hasAboutPage) {
    const aboutEntry = (restaurantData.entryPages ?? []).find(
      (p) => p.slug === "about" && p.showInNav
    );
    if (aboutEntry) {
      tryPushNavItem("nav-about", aboutEntry.title || "About", "/about");
    }
  }

  if (capabilities.hasContactPage) {
    tryPushNavItem("nav-contact", "Contact", "/contact");
  }

  const footerConfig = siteData.website.navigation?.footer;
  const seenFooterHrefs = new Set<string>();
  const columns: Template3FooterColumn[] = [];

  if (footerConfig?.mode === "MANUAL" && footerConfig.columns?.length) {
    for (const col of footerConfig.columns) {
      const links: { label: string; href: string }[] = [];
      for (const link of col.links) {
        if (!isInternalHrefAllowed(link.href, capabilities, basePath)) continue;
        const resolved = siteHref(basePath, link.href, TEMPLATE3_PATH_ALIASES);
        if (!resolved) continue;
        seenFooterHrefs.add(resolved);
        links.push({
          label: pick(link.label, lang, "en") ?? link.href,
          href: resolved,
        });
      }
      if (links.length > 0) {
        columns.push({
          title: pick(col.title, lang, "en") ?? "Explore",
          links,
        });
      }
    }
  }

  // Add supplemental enabled links not yet present in footer columns
  const extraLinks: { label: string; href: string }[] = [];
  const maybeAddExtra = (label: string, rawHref: string) => {
    if (!isInternalHrefAllowed(rawHref, capabilities, basePath)) return;
    const resolved = siteHref(basePath, rawHref, TEMPLATE3_PATH_ALIASES);
    if (!resolved || seenFooterHrefs.has(resolved)) return;
    seenFooterHrefs.add(resolved);
    extraLinks.push({ label, href: resolved });
  };

  if (columns.length === 0) {
    maybeAddExtra("Home", "/");
    maybeAddExtra("Menu", "/menu");
    maybeAddExtra("Reserve", "/reserve");
    maybeAddExtra("About", "/about");
  }
  maybeAddExtra("Journal", "/blog");
  maybeAddExtra(bundle.eventsPage?.title || "Private Events", "/private-events");
  maybeAddExtra("Contact", "/contact");
  if (columns.length === 0) {
    maybeAddExtra("Privacy", "/privacy");
  }

  if (extraLinks.length > 0) {
    columns.push({
      title: columns.length === 0 ? "Navigation" : "Explore",
      links: extraLinks,
    });
  }

  const socialLabels: Record<string, string> = {
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
    tripadvisor: "Tripadvisor",
  };
  const socials =
    footerConfig?.showSocials === false
      ? []
      : Object.entries(restaurantData.socials ?? {})
          .filter(([, url]) => Boolean(url && /^https:/i.test(url)))
          .map(([key, url]) => ({
            label: socialLabels[key] ?? formatTagLabel(key),
            href: url as string,
          }));

  const cityLine = optionalMainBranch
    ? [optionalMainBranch.address.postalCode, optionalMainBranch.address.city]
        .map((s) => s?.trim())
        .filter(Boolean)
        .join(" ")
    : "";

  const hasLocationDetails = Boolean(
    optionalMainBranch &&
      (optionalMainBranch.address.line1?.trim() ||
        cityLine ||
        optionalMainBranch.phone ||
        optionalMainBranch.email)
  );

  return {
    brandName: restaurantData.name,
    basePath,
    homeHref,
    reserveHref,
    reserveLabel: "Reserve",
    hasContactPage: capabilities.hasContactPage,
    hasMenuPage: capabilities.hasMenuPage,
    showPrices: capabilities.showPrices,
    navItems,
    footer: {
      tagline:
        pick(footerConfig?.text, lang, "en") ??
        stripHtml(restaurantData.description),
      hours: optionalMainBranch ? formatBranchHours(optionalMainBranch) : [],
      location:
        optionalMainBranch && hasLocationDetails
          ? {
              branchName: optionalMainBranch.name,
              addressLine1: optionalMainBranch.address.line1?.trim() ?? "",
              addressLine2: optionalMainBranch.address.line2?.trim() || null,
              cityLine,
              phone: optionalMainBranch.phone,
              email: optionalMainBranch.email,
            }
          : null,
      branches: buildBranchSummaries(capabilities.visibleBranches),
      columns,
      socials,
      copyright: `© ${siteData.website.publishedAt?.slice(0, 4) ?? "2026"} ${restaurantData.name}. All rights reserved.`,
    },
  };
}

export async function getTemplate3ChromeData(
  siteCtx?: SiteContext
): Promise<Template3ChromeData> {
  const { bundle, basePath } = await getTemplate3Bundle(siteCtx);
  return buildTemplate3Chrome(bundle, basePath);
}

function formatDishBadge(
  item: UmarellaMenuItem,
  showPrices: boolean
): string | null {
  if (item.offer) {
    if (item.offer.label?.trim()) return item.offer.label.trim();
    if (item.offer.kind === "PERCENT") return `${item.offer.value}% Off`;
    const saved = formatMoney(
      {
        amountMinor: item.offer.value,
        currency: item.price.currency,
      },
      "en-GB",
      showPrices
    );
    return saved ? `Save ${saved}` : "Special offer";
  }
  if (item.dishOfDay) return "Dish of the day";
  return null;
}

export async function getTemplate3HomeData(
  siteCtx?: SiteContext
): Promise<Template3HomeData> {
  const { bundle, basePath } = await getTemplate3Bundle(siteCtx);
  const {
    site: siteData,
    restaurant: restaurantData,
    menus: menusData,
    aboutPage,
    eventsPage,
    capabilities,
  } = bundle;

  const chrome = buildTemplate3Chrome(bundle, basePath);
  const optionalMainBranch = getOptionalMainBranch(restaurantData);
  const lang = optionalMainBranch?.defaultLocale || "en";

  const enabledSections = (siteData.website.sections ?? []).filter(
    (s) => s.enabled !== false
  );
  const findSection = (idOrType: string) =>
    enabledSections.find((s) => s.id === idOrType || s.type === idOrType);

  const heroSection = findSection("hero");
  const aboutSection = findSection("about");
  const menuSection = findSection("menu");
  const featuresSection = findSection("features");
  const sundaySection = findSection("custom-sunday");
  const contactSection = findSection("contact");

  const visibleBranches = capabilities.visibleBranches;
  const cities = getUniqueCities(visibleBranches);
  const rawDescription = stripHtml(restaurantData.description);

  // 1. Hero
  const heroEyebrowParts: string[] = [];
  if (cities.length > 0) {
    heroEyebrowParts.push(cities.slice(0, 2).join(" & "));
  } else if (restaurantData.cuisines.length > 0) {
    heroEyebrowParts.push(
      restaurantData.cuisines.slice(0, 2).map(formatTagLabel).join(" · ")
    );
  }
  if (capabilities.showPrices && restaurantData.priceRange?.trim()) {
    heroEyebrowParts.push(restaurantData.priceRange.trim());
  }

  const heroImageUrl =
    heroSection?.content.imageUrl?.trim() ||
    restaurantData.coverUrl?.trim() ||
    restaurantData.images?.[0]?.url?.trim() ||
    null;
  const heroImageAlt =
    restaurantData.images?.find((img) => img.url === heroImageUrl)?.alt ||
    restaurantData.name;

  const primaryCta = resolveSafeCta(
    basePath,
    heroSection?.content.buttonHref ?? "/menu",
    pick(heroSection?.content.buttonLabel, lang, "en") ?? "See the menu",
    capabilities,
    TEMPLATE3_PATH_ALIASES
  );

  const contactHref = joinBase(basePath, "/contact");
  let secondaryCta: Template3HomeData["hero"]["secondaryCta"] = null;
  if (capabilities.hasReservations && chrome.reserveHref) {
    if (primaryCta?.href !== chrome.reserveHref) {
      secondaryCta = {
        label: "Book a table",
        href: chrome.reserveHref,
        isReserve: true,
      };
    }
  } else if (
    capabilities.hasContactPage &&
    primaryCta?.href !== contactHref
  ) {
    secondaryCta = {
      label: "Contact us",
      href: contactHref,
      isReserve: false,
    };
  }

  // 2. Featured Dishes (text-only & photo dishes both supported)
  let featuredDishes: Template3HomeData["featuredDishes"] = null;
  if (
    isHomeSectionEnabled(capabilities, "menu") &&
    capabilities.hasMenuItems
  ) {
    const mainBranchPool = optionalMainBranch
      ? menusData.menus.filter(
          (item) => item.branchId === optionalMainBranch.id && !item.soldOut
        )
      : [];
    const availablePool =
      mainBranchPool.length > 0
        ? mainBranchPool
        : menusData.menus.filter((item) => !item.soldOut);
    const dishPool =
      availablePool.length > 0 ? availablePool : menusData.menus;

    const prioritizedDishes = [
      ...dishPool.filter((item) => item.featured),
      ...dishPool.filter((item) => !item.featured),
    ];

    const seenDishIds = new Set<string>();
    const featuredItems: Template3FeaturedDish[] = [];
    const maxItems = Math.min(Math.max(menuSection?.content.limit ?? 3, 1), 3);

    for (const item of prioritizedDishes) {
      if (seenDishIds.has(item.id)) continue;
      seenDishIds.add(item.id);

      const activePrice = item.offer
        ? formatMoney(
            {
              amountMinor: item.offer.salePriceMinor,
              currency: item.price.currency,
            },
            "en-GB",
            capabilities.showPrices
          )
        : formatMoney(item.price, "en-GB", capabilities.showPrices);

      const originalPrice =
        capabilities.showPrices && item.offer
          ? formatMoney(item.price, "en-GB", capabilities.showPrices)
          : null;

      featuredItems.push({
        id: item.id,
        name: item.name,
        category:
          item.group?.name ??
          KIND_LABELS[item.kind] ??
          formatTagLabel(item.kind),
        description: item.description?.trim() ?? "",
        price: activePrice,
        originalPrice: originalPrice || null,
        badgeText: formatDishBadge(item, capabilities.showPrices),
        imageUrl: item.imageUrl?.trim() || null,
        imageAlt: item.name,
        href: capabilities.hasMenuPage ? joinBase(basePath, "/menu") : null,
      });

      if (featuredItems.length >= maxItems) break;
    }

    if (featuredItems.length > 0) {
      featuredDishes = {
        eyebrow:
          pick(menuSection?.content.subtitle, lang, "en") ??
          "Featured selection",
        title:
          pick(menuSection?.content.title, lang, "en") ?? "From our kitchen",
        items: featuredItems,
      };
    }
  }

  // 3. Video Story
  const videoStory = isHomeSectionEnabled(capabilities, "about")
    ? buildVideoStoryData({
        restaurantData,
        aboutSection,
        aboutPage,
        eventsPage,
        capabilities,
        lang,
        includeAboutPageBody: true,
      })
    : null;

  // 4. Experiences (from eventsPage when hasEventsPage, OR from features section when enabled)
  let experiences: Template3HomeData["experiences"] = null;
  const activeEventsBlocks = capabilities.hasEventsPage
    ? (eventsPage?.blocks ?? [])
    : [];
  const cardsBlock = collectAllBlocks(activeEventsBlocks).find(
    (b) => b.type === "Cards"
  );
  const carouselBlock = collectAllBlocks(activeEventsBlocks).find(
    (b) => b.type === "Carousel"
  );
  const pricingBlock = collectAllBlocks(activeEventsBlocks).find(
    (b) => b.type === "Pricing"
  );

  const rawCardItems = Array.isArray(cardsBlock?.props.items)
    ? (cardsBlock.props.items as {
        imageUrl?: string | null;
        title?: string;
        text?: string;
        buttonLabel?: string;
        buttonHref?: string;
      }[])
    : [];
  const rawCarouselItems = Array.isArray(carouselBlock?.props.items)
    ? (carouselBlock.props.items as {
        imageUrl?: string | null;
        title?: string;
        text?: string;
      }[])
    : [];
  const rawPlans = Array.isArray(pricingBlock?.props.plans)
    ? (pricingBlock.props.plans as {
        title?: string;
        features?: string;
      }[])
    : [];

  if (
    capabilities.hasEventsPage &&
    (rawCardItems.length > 0 || rawCarouselItems.length > 0)
  ) {
    const sourceItems =
      rawCardItems.length > 0
        ? rawCardItems.slice(0, 3)
        : rawCarouselItems.slice(0, 3);

    const items: Template3ExperienceItem[] = sourceItems
      .map((item, idx) => {
        const fallbackCarousel = rawCarouselItems[idx];
        const planDetails = rawPlans[idx]?.features
          ?.split("\n")
          .map((s) => s.trim())
          .filter(Boolean)
          .join(" · ");
        const title =
          item.title?.trim() || eventsPage?.title || "Private Dining";
        const rawHref =
          "buttonHref" in item && typeof item.buttonHref === "string"
            ? item.buttonHref
            : "/private-events";
        const rawLabel =
          "buttonLabel" in item && typeof item.buttonLabel === "string"
            ? item.buttonLabel
            : "Explore details";

        return {
          id: `experience-event-${idx}`,
          title,
          eyebrow:
            fallbackCarousel?.title?.trim() ||
            eventsPage?.title ||
            restaurantData.name,
          description: planDetails || item.text?.trim() || "",
          imageUrl: item.imageUrl?.trim() || null,
          imageAlt: title,
          isIcon: false,
          cta: resolveSafeCta(
            basePath,
            rawHref,
            rawLabel,
            capabilities,
            TEMPLATE3_PATH_ALIASES,
            null
          ),
        };
      })
      .filter((item) => Boolean(item.title || item.description));

    if (items.length > 0) {
      experiences = {
        eyebrow: eventsPage?.title || "Gatherings",
        title: eventsPage?.excerpt?.replace(/\.$/, "") || "Private Events",
        items,
      };
    }
  } else if (
    isHomeSectionEnabled(capabilities, "features") &&
    (featuresSection?.content.items?.length ?? 0) > 0
  ) {
    const featureCta = featuresSection?.content.buttonHref
      ? resolveSafeCta(
          basePath,
          featuresSection.content.buttonHref,
          pick(featuresSection.content.buttonLabel, lang, "en"),
          capabilities,
          TEMPLATE3_PATH_ALIASES,
          null
        )
      : null;

    const items: Template3ExperienceItem[] = (
      featuresSection?.content.items ?? []
    )
      .map((feat, idx) => {
        const title = pick(feat.title, lang, "en")?.trim() ?? "";
        const description = pick(feat.text, lang, "en")?.trim() ?? "";
        return {
          id: `experience-feature-${idx}`,
          title,
          eyebrow:
            pick(featuresSection?.content.subtitle, lang, "en") ??
            restaurantData.name,
          description,
          imageUrl: feat.imageUrl?.trim() || null,
          imageAlt: title || restaurantData.name,
          isIcon: true,
          cta: featureCta,
        };
      })
      .filter((item) => Boolean(item.title || item.description));

    if (items.length > 0) {
      experiences = {
        eyebrow:
          pick(featuresSection?.content.subtitle, lang, "en") ??
          restaurantData.name,
        title:
          pick(featuresSection?.content.title, lang, "en") ?? "What we offer",
        items,
      };
    }
  }

  // 5. Menu Banner
  let menuBanner: Template3HomeData["menuBanner"] = null;
  if (capabilities.hasMenuPage && capabilities.hasMenuItems) {
    const cuisineLabels = restaurantData.cuisines
      .slice(0, 3)
      .map(formatTagLabel);
    const eyebrowParts = [
      visibleBranches.length > 1
        ? `${visibleBranches.length} locations`
        : cities[0] || null,
      ...cuisineLabels.slice(0, 2),
    ].filter((part): part is string => Boolean(part));

    const dietarySummary =
      restaurantData.dietaryOptions.length > 0
        ? `Options available: ${restaurantData.dietaryOptions.map(formatTagLabel).join(", ")}.`
        : "";

    menuBanner = {
      eyebrow: eyebrowParts.join(" · ") || restaurantData.name,
      title: `Explore the ${restaurantData.name} menu`,
      description: rawDescription || dietarySummary,
      ctaLabel: "View full menu",
      ctaHref: joinBase(basePath, "/menu"),
      backgroundImageUrl:
        restaurantData.images?.[1]?.url?.trim() ||
        restaurantData.coverUrl?.trim() ||
        null,
    };
  }

  // 6. Testimonials
  const testimonials = buildTestimonialsData(
    [
      capabilities.hasEventsPage ? eventsPage : null,
      capabilities.hasAboutPage ? aboutPage : null,
    ],
    optionalMainBranch?.address.city ?? ""
  );

  // 7. Reserve / Visit Showcase
  const hasContactSection = isHomeSectionEnabled(capabilities, "contact");
  const hasSundaySection = isHomeSectionEnabled(capabilities, "custom-sunday");
  const branchSummaries = buildBranchSummaries(visibleBranches);

  let reserveShowcase: Template3ReserveShowcaseData | null = null;
  let consumedSundaySection = false;

  const sundayTitle = hasSundaySection
    ? (pick(sundaySection?.content.title, lang, "en")?.trim() ?? "")
    : "";
  const sundayBody = hasSundaySection
    ? (pick(sundaySection?.content.body, lang, "en")?.trim() ?? "")
    : "";
  const contactTitle = hasContactSection
    ? (pick(contactSection?.content.title, lang, "en")?.trim() ?? "")
    : "";

  const buildShowcaseImages = () => {
    const picked = pickDistinctImages(
      [
        ...(hasSundaySection && sundaySection?.content.imageUrl
          ? [
              {
                url: sundaySection.content.imageUrl,
                alt: sundayTitle || restaurantData.name,
              },
            ]
          : []),
        ...rawCarouselItems.map((item) => ({
          url: item.imageUrl,
          alt: item.title || restaurantData.name,
        })),
        ...[...(restaurantData.images ?? [])]
          .reverse()
          .map((img) => ({ url: img.url, alt: img.alt })),
        { url: restaurantData.coverUrl, alt: restaurantData.name },
      ],
      3,
      restaurantData.name
    );
    return {
      main: picked[0] ?? null,
      topInset: picked[1] ?? null,
      bottomInset: picked[2] ?? null,
    };
  };

  if (capabilities.hasReservations && chrome.reserveHref) {
    consumedSundaySection = hasSundaySection;
    const bookableNames = capabilities.bookableBranches
      .map((b) => b.name)
      .filter(Boolean);
    const cityPhrase =
      cities.length > 1
        ? `in ${cities.slice(0, 2).join(" & ")}`
        : cities.length === 1
          ? `in ${cities[0]}`
          : `at ${restaurantData.name}`;

    const bookingSentence =
      bookableNames.length > 1
        ? `Reserve your table online at ${bookableNames.join(" or ")}.`
        : bookableNames.length === 1
          ? `Reserve your table online at ${bookableNames[0]}.`
          : "";

    reserveShowcase = {
      mode: "reserve",
      eyebrow: [
        sundayTitle || "Reservations",
        visibleBranches.length > 1
          ? `${visibleBranches.length} locations`
          : cities[0] || null,
      ]
        .filter(Boolean)
        .join(" · "),
      title: `Join us at the table ${cityPhrase}`,
      description: [sundayBody, bookingSentence].filter(Boolean).join(" "),
      images: buildShowcaseImages(),
      primaryAction: {
        eyebrow: "Online reservations",
        label:
          (hasSundaySection
            ? pick(sundaySection?.content.buttonLabel, lang, "en")
            : undefined) || "Book a table",
        href: chrome.reserveHref,
        icon: "calendar",
      },
      secondaryAction: capabilities.hasContactPage
        ? {
            eyebrow:
              visibleBranches.length > 1
                ? `${visibleBranches.length} locations`
                : "Directions",
            label: "Hours & Locations",
            href: joinBase(basePath, "/contact"),
          }
        : branchSummaries.length > 0
          ? {
              eyebrow: "Opening times",
              label: "Hours & Address",
              href: "#footer",
            }
          : null,
      branches: branchSummaries,
    };
  } else if (
    (hasContactSection && visibleBranches.length > 0) ||
    hasSundaySection
  ) {
    consumedSundaySection = hasSundaySection;
    const cityPhrase =
      cities.length > 1
        ? `in ${cities.slice(0, 2).join(" & ")}`
        : cities.length === 1
          ? `in ${cities[0]}`
          : "";

    const resolvedVisitCta = capabilities.hasContactPage
      ? {
          eyebrow: "Find us",
          label: "Directions & Hours",
          href: joinBase(basePath, "/contact"),
          icon: "pin" as const,
        }
      : capabilities.hasMenuPage
        ? {
            eyebrow: "Menu",
            label: "View full menu",
            href: joinBase(basePath, "/menu"),
            icon: "menu" as const,
          }
        : null;

    const secondaryVisitAction =
      capabilities.hasContactPage && capabilities.hasMenuPage
        ? {
            eyebrow: "From our kitchen",
            label: "Explore our menu",
            href: joinBase(basePath, "/menu"),
          }
        : branchSummaries.length > 0
          ? {
              eyebrow: "Opening times",
              label: "Hours & Address",
              href: "#footer",
            }
          : null;

    reserveShowcase = {
      mode: "visit",
      eyebrow: [
        sundayTitle || null,
        visibleBranches.length > 1
          ? `${visibleBranches.length} locations`
          : cities[0] || restaurantData.name,
      ]
        .filter(Boolean)
        .join(" · "),
      title:
        contactTitle ||
        (cityPhrase
          ? `Visit us ${cityPhrase}`
          : sundayTitle || `Visit ${restaurantData.name}`),
      description:
        sundayBody ||
        rawDescription ||
        (branchSummaries[0]?.addressLine ?? ""),
      images: buildShowcaseImages(),
      primaryAction: resolvedVisitCta,
      secondaryAction: secondaryVisitAction,
      branches: branchSummaries,
    };
  }

  // 8. Additional Custom Sections
  const customSections: Template3CustomSectionData[] = [];
  for (const section of enabledSections) {
    if (section.type !== "custom") continue;
    if (consumedSundaySection && section.id === "custom-sunday") continue;

    const title = pick(section.content.title, lang, "en")?.trim() ?? "";
    const eyebrow = pick(section.content.subtitle, lang, "en")?.trim() ?? "";
    const body = pick(section.content.body, lang, "en")?.trim() ?? "";
    const imageUrl = section.content.imageUrl?.trim() || null;
    const rawHref = section.content.buttonHref?.trim();
    const rawLabel = pick(section.content.buttonLabel, lang, "en")?.trim();

    let cta: Template3CustomSectionData["cta"] = null;
    if (rawHref) {
      const resolved = resolveSafeCta(
        basePath,
        rawHref,
        rawLabel || "Learn more",
        capabilities,
        TEMPLATE3_PATH_ALIASES
      );
      if (resolved) {
        cta = {
          label: resolved.label,
          href: resolved.href,
          external: /^(https:|mailto:|tel:)/i.test(resolved.href),
        };
      }
    }

    if (title || body || imageUrl) {
      customSections.push({
        id: section.id,
        eyebrow: eyebrow || restaurantData.name,
        title,
        body,
        imageUrl,
        imageAlt: title || restaurantData.name,
        cta,
      });
    }
  }

  return {
    chrome,
    hero: {
      eyebrow: heroEyebrowParts.join(" · "),
      title:
        pick(heroSection?.content.title, lang, "en") ?? restaurantData.name,
      subtitle:
        pick(heroSection?.content.subtitle, lang, "en") ??
        summarizeText(restaurantData.description, 180),
      imageUrl: heroImageUrl,
      imageAlt: heroImageAlt,
      primaryCta,
      secondaryCta,
    },
    featuredDishes,
    videoStory,
    experiences,
    menuBanner,
    testimonials,
    customSections,
    reserveShowcase,
  };
}

export async function getTemplate3MenuPageData(siteCtx?: SiteContext): Promise<{
  chrome: Template3ChromeData;
  restaurant: UmarellaRestaurant;
  menus: UmarellaMenuItem[];
  showPrices: boolean;
  hasMenuItems: boolean;
} | null> {
  const { bundle, basePath } = await getTemplate3Bundle(siteCtx);
  if (!bundle.capabilities.hasMenuPage) {
    return null;
  }

  return {
    chrome: buildTemplate3Chrome(bundle, basePath),
    restaurant: bundle.restaurant,
    menus: bundle.menus.menus,
    showPrices: bundle.capabilities.showPrices,
    hasMenuItems: bundle.capabilities.hasMenuItems,
  };
}

export async function getTemplate3AboutData(
  siteCtx?: SiteContext
): Promise<Template3AboutData | null> {
  const { bundle, basePath } = await getTemplate3Bundle(siteCtx);
  const {
    site: siteData,
    restaurant: restaurantData,
    aboutPage,
    eventsPage,
    capabilities,
  } = bundle;

  if (!capabilities.hasAboutPage || !aboutPage) {
    return null;
  }

  const chrome = buildTemplate3Chrome(bundle, basePath);
  const optionalMainBranch = getOptionalMainBranch(restaurantData);
  const lang = optionalMainBranch?.defaultLocale || "en";
  const enabledSections = (siteData.website.sections ?? []).filter(
    (s) => s.enabled !== false
  );
  const aboutSection = enabledSections.find(
    (s) => s.id === "about" || s.type === "about"
  );
  const featuresSection = enabledSections.find(
    (s) => s.id === "features" || s.type === "features"
  );

  const candidatePages: (UmarellaPageDetail | null)[] = [
    aboutPage,
    capabilities.hasEventsPage ? eventsPage : null,
  ];

  // Note: About page already renders `aboutPage.content` in `intro`, so pass `includeAboutPageBody: false`
  // to avoid repeating identical copy in `videoStory`.
  const videoStory = isHomeSectionEnabled(capabilities, "about")
    ? buildVideoStoryData({
        restaurantData,
        aboutSection,
        aboutPage,
        eventsPage,
        capabilities,
        lang,
        includeAboutPageBody: false,
      })
    : null;

  const statsBlock = findBlockAcrossPages(candidatePages, "Stats");
  const stats: Template3StatItem[] = Array.isArray(statsBlock?.props.items)
    ? (statsBlock.props.items as { value?: string; label?: string }[])
        .map((item) => ({
          value: item.value?.trim() ?? "",
          label: item.label?.trim() ?? "",
        }))
        .filter((item) => Boolean(item.value || item.label))
    : [];

  const teamBlock = findBlockAcrossPages(candidatePages, "Team");
  const teamMembers: Template3TeamMember[] = Array.isArray(
    teamBlock?.props.members
  )
    ? (
        teamBlock.props.members as {
          name?: string;
          role?: string;
          imageUrl?: string | null;
        }[]
      )
        .filter((member) => Boolean(member.name?.trim()))
        .map((member) => {
          const name = member.name!.trim();
          return {
            name,
            role: member.role?.trim() ?? "",
            imageUrl: member.imageUrl?.trim() || null,
            initials: getInitials(name),
          };
        })
    : [];

  const strengthItems: Template3StrengthItem[] = isHomeSectionEnabled(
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

  const bannerImage =
    aboutPage.coverUrl?.trim() ||
    restaurantData.images?.[2]?.url?.trim() ||
    restaurantData.coverUrl?.trim() ||
    null;

  return {
    chrome,
    banner: {
      eyebrow: restaurantData.name,
      title: aboutPage.title || "About Us",
      subtitle:
        aboutPage.excerpt?.trim() ||
        stripHtml(restaurantData.description) ||
        "",
      imageUrl: bannerImage,
    },
    intro: {
      eyebrow: restaurantData.name,
      title:
        aboutPage.excerpt?.trim().replace(/\.$/, "") ||
        pick(aboutSection?.content.title, lang, "en") ||
        aboutPage.title ||
        `About ${restaurantData.name}`,
      excerpt: aboutPage.excerpt ?? "",
      contentHtml: aboutPage.content ?? "",
      stats,
    },
    videoStory,
    strengths:
      strengthItems.length > 0
        ? {
            eyebrow:
              pick(featuresSection?.content.subtitle, lang, "en") ??
              restaurantData.name,
            title:
              pick(featuresSection?.content.title, lang, "en") ??
              "What sets us apart",
            items: strengthItems,
          }
        : null,
    team:
      teamMembers.length > 0
        ? {
            eyebrow: "The Team",
            title:
              typeof teamBlock?.props.title === "string" &&
              teamBlock.props.title.trim()
                ? teamBlock.props.title.trim()
                : "Our People",
            members: teamMembers,
          }
        : null,
    testimonials: buildTestimonialsData(
      candidatePages,
      optionalMainBranch?.address.city ?? ""
    ),
  };
}

function buildBlogSidebar(
  posts: Template3BlogPostCard[]
): Template3BlogSidebarData {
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

async function buildBlogCardsFromBundle(
  bundle: UmarellaSiteBundle
): Promise<Template3BlogPostCard[]> {
  if (!bundle.capabilities.hasBlog) return [];
  const summaries = bundle.posts.data;
  const details = await Promise.all(
    summaries.map((summary) => fetchUmarellaPost(bundle.ctx, summary.slug))
  );

  return summaries.map((summary, idx) => {
    const detail = details[idx];
    return {
      slug: summary.slug,
      title: summary.title,
      excerpt: summary.excerpt,
      coverUrl: summary.coverUrl?.trim() || null,
      category: summary.category?.trim() || null,
      publishedAt: summary.publishedAt,
      author: detail?.author?.trim() || null,
      tags: detail?.tags ?? [],
    };
  });
}

export async function getTemplate3BlogIndexData(
  siteCtx?: SiteContext
): Promise<Template3BlogIndexData | null> {
  const { bundle, basePath } = await getTemplate3Bundle(siteCtx);
  if (!bundle.capabilities.hasBlog) {
    return null;
  }

  const chrome = buildTemplate3Chrome(bundle, basePath);
  const posts = await buildBlogCardsFromBundle(bundle);
  if (posts.length === 0) {
    return null;
  }

  const bannerImage =
    posts[0]?.coverUrl ||
    bundle.restaurant.images?.[0]?.url?.trim() ||
    bundle.restaurant.coverUrl?.trim() ||
    null;

  return {
    chrome,
    banner: {
      eyebrow: bundle.restaurant.name,
      title: "Journal",
      subtitle: stripHtml(bundle.restaurant.description),
      imageUrl: bannerImage,
    },
    posts,
    sidebar: buildBlogSidebar(posts),
  };
}

export async function getTemplate3BlogPostData(
  slug: string,
  siteCtx?: SiteContext
): Promise<{
  chrome: Template3ChromeData;
  bannerImageUrl: string | null;
  post: UmarellaPostDetail;
  prevPost: Template3BlogPostCard | null;
  nextPost: Template3BlogPostCard | null;
  sidebar: Template3BlogSidebarData;
} | null> {
  const { bundle, basePath } = await getTemplate3Bundle(siteCtx);
  if (!bundle.capabilities.hasBlog) {
    return null;
  }

  const [post, allPosts] = await Promise.all([
    fetchUmarellaPost(bundle.ctx, slug),
    buildBlogCardsFromBundle(bundle),
  ]);

  if (!post) return null;

  const chrome = buildTemplate3Chrome(bundle, basePath);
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
      bundle.restaurant.images?.[0]?.url?.trim() ||
      bundle.restaurant.coverUrl?.trim() ||
      null,
    post,
    prevPost,
    nextPost,
    sidebar: buildBlogSidebar(allPosts),
  };
}

export async function getTemplate3EventsData(
  siteCtx?: SiteContext
): Promise<Template3EventsData | null> {
  const { bundle, basePath } = await getTemplate3Bundle(siteCtx);
  const {
    restaurant: restaurantData,
    eventsPage,
    capabilities,
  } = bundle;

  if (!capabilities.hasEventsPage || !eventsPage) {
    return null;
  }

  const chrome = buildTemplate3Chrome(bundle, basePath);
  const optionalMainBranch = getOptionalMainBranch(restaurantData);
  const blocks = eventsPage.blocks ?? [];
  const allBlocks = collectAllBlocks(blocks);

  const heroBlock = allBlocks.find((b) => b.type === "Hero");
  const announcementBlock = allBlocks.find((b) => b.type === "Announcement");
  const statsBlock = allBlocks.find((b) => b.type === "Stats");
  const columnsBlock = allBlocks.find((b) => b.type === "Columns");
  const imageTextBlock = allBlocks.find((b) => b.type === "ImageText");
  const gridBlock = allBlocks.find((b) => b.type === "Grid");
  const galleryBlock = allBlocks.find((b) => b.type === "Gallery");
  const pricingBlock = allBlocks.find((b) => b.type === "Pricing");
  const tabsBlock = allBlocks.find((b) => b.type === "Tabs");
  const faqBlock = allBlocks.find((b) => b.type === "Faq");
  const bookingBlock = allBlocks.find((b) => b.type === "Booking");

  const stats: Template3StatItem[] = Array.isArray(statsBlock?.props.items)
    ? (statsBlock.props.items as { value?: string; label?: string }[])
        .map((item) => ({
          value: item.value?.trim() ?? "",
          label: item.label?.trim() ?? "",
        }))
        .filter((item) => Boolean(item.value || item.label))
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
    typeof roomText?.props.body === "string" ? roomText.props.body : "";
  const roomImageUrl =
    typeof roomImage?.props.imageUrl === "string" &&
    roomImage.props.imageUrl.trim()
      ? roomImage.props.imageUrl.trim()
      : null;

  const room: Template3EventsData["room"] =
    columnsBlock && (roomBodyHtml.trim() || roomImageUrl)
      ? {
          eyebrow: eventsPage.title || restaurantData.name,
          title:
            typeof roomHeading?.props.text === "string" &&
            roomHeading.props.text.trim()
              ? roomHeading.props.text.trim()
              : "The Space",
          bodyHtml: roomBodyHtml,
          imageUrl: roomImageUrl,
          imageAlt:
            typeof roomImage?.props.alt === "string" &&
            roomImage.props.alt.trim()
              ? roomImage.props.alt.trim()
              : eventsPage.title || restaurantData.name,
          caption:
            typeof roomImage?.props.caption === "string"
              ? roomImage.props.caption.trim()
              : "",
        }
      : null;

  const foodBodyHtml =
    typeof imageTextBlock?.props.body === "string"
      ? imageTextBlock.props.body
      : "";
  const foodImageUrl =
    typeof imageTextBlock?.props.imageUrl === "string" &&
    imageTextBlock.props.imageUrl.trim()
      ? imageTextBlock.props.imageUrl.trim()
      : null;
  const foodRawHref =
    typeof imageTextBlock?.props.buttonHref === "string"
      ? imageTextBlock.props.buttonHref
      : undefined;
  const foodRawLabel =
    typeof imageTextBlock?.props.buttonLabel === "string"
      ? imageTextBlock.props.buttonLabel
      : undefined;

  const foodToShare: Template3EventsData["foodToShare"] =
    imageTextBlock && (foodBodyHtml.trim() || foodImageUrl)
      ? {
          eyebrow: restaurantData.name,
          title:
            typeof imageTextBlock.props.title === "string" &&
            imageTextBlock.props.title.trim()
              ? imageTextBlock.props.title.trim()
              : "Dining",
          bodyHtml: foodBodyHtml,
          imageUrl: foodImageUrl,
          cta: foodRawHref
            ? resolveSafeCta(
                basePath,
                foodRawHref,
                foodRawLabel,
                capabilities,
                TEMPLATE3_PATH_ALIASES,
                null
              )
            : null,
        }
      : null;

  const occasions: string[] = Array.isArray(gridBlock?.props.items)
    ? (gridBlock.props.items as UmarellaBlock[])
        .map((b) =>
          typeof b.props.text === "string" ? b.props.text.trim() : ""
        )
        .filter(Boolean)
    : [];

  const gallery = Array.isArray(galleryBlock?.props.images)
    ? (galleryBlock.props.images as { imageUrl?: string; alt?: string }[])
        .filter((img) => Boolean(img.imageUrl?.trim()))
        .map((img, idx) => ({
          imageUrl: img.imageUrl!.trim(),
          alt: img.alt?.trim() || `${eventsPage.title} ${idx + 1}`,
        }))
    : [];

  const plans: Template3EventPricingPlan[] = Array.isArray(
    pricingBlock?.props.plans
  )
    ? (
        pricingBlock.props.plans as {
          title?: string;
          price?: number | null;
          period?: string;
          features?: string;
          buttonLabel?: string;
          featured?: boolean;
        }[]
      )
        .filter((plan) => Boolean(plan.title?.trim()))
        .map((plan) => ({
          title: plan.title!.trim(),
          priceMinor: typeof plan.price === "number" ? plan.price : null,
          period: plan.period?.trim() ?? "",
          features: (plan.features ?? "")
            .split("\n")
            .map((f) => f.trim())
            .filter(Boolean),
          buttonLabel: plan.buttonLabel?.trim() || "Inquire",
          featured: Boolean(plan.featured),
        }))
    : [];

  const pricingHeadingBlock = blocks.find(
    (b) => b.type === "Heading" && typeof b.props.text === "string"
  );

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

  const bannerImage =
    (typeof heroBlock?.props.imageUrl === "string" &&
      heroBlock.props.imageUrl.trim()) ||
    eventsPage.coverUrl?.trim() ||
    restaurantData.images?.[1]?.url?.trim() ||
    restaurantData.coverUrl?.trim() ||
    null;

  return {
    chrome,
    currency: optionalMainBranch?.currency || "EUR",
    showPrices: capabilities.showPrices,
    banner: {
      eyebrow: restaurantData.name,
      title:
        typeof heroBlock?.props.title === "string" &&
        heroBlock.props.title.trim()
          ? heroBlock.props.title.trim()
          : eventsPage.title || "Private Events",
      subtitle:
        typeof heroBlock?.props.subtitle === "string" &&
        heroBlock.props.subtitle.trim()
          ? heroBlock.props.subtitle.trim()
          : (eventsPage.excerpt?.trim() ?? ""),
      note:
        typeof heroBlock?.props.note === "string"
          ? heroBlock.props.note.trim()
          : "",
      imageUrl: bannerImage,
    },
    announcement:
      typeof announcementBlock?.props.text === "string" &&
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
    contentHtml: eventsPage.content ?? "",
    stats,
    room,
    foodToShare,
    occasions,
    gallery,
    pricing:
      plans.length > 0
        ? {
            title:
              typeof pricingHeadingBlock?.props.text === "string" &&
              pricingHeadingBlock.props.text.trim()
                ? pricingHeadingBlock.props.text.trim()
                : "Packages",
            plans,
          }
        : null,
    tabs,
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
    bookingBanner: {
      title:
        typeof bookingBlock?.props.title === "string" &&
        bookingBlock.props.title.trim()
          ? bookingBlock.props.title.trim()
          : `Plan an event with ${restaurantData.name}`,
      body:
        typeof bookingBlock?.props.body === "string" &&
        bookingBlock.props.body.trim()
          ? bookingBlock.props.body.trim()
          : (eventsPage.excerpt?.trim() ?? ""),
      reserveCta:
        capabilities.hasReservations && chrome.reserveHref
          ? {
              label:
                typeof bookingBlock?.props.buttonLabel === "string" &&
                bookingBlock.props.buttonLabel.trim()
                  ? bookingBlock.props.buttonLabel.trim()
                  : "Book a table",
              href: chrome.reserveHref,
            }
          : null,
    },
  };
}

export async function getTemplate3ContactData(siteCtx?: SiteContext): Promise<{
  chrome: Template3ChromeData;
  restaurant: UmarellaRestaurant;
  whatsapp: { phone: string; message?: string } | null;
  faq: { title: string; items: { question: string; answer: string }[] } | null;
} | null> {
  const { bundle, basePath } = await getTemplate3Bundle(siteCtx);
  const { site: siteData, restaurant, aboutPage, eventsPage, capabilities } =
    bundle;

  if (!capabilities.hasContactPage) {
    return null;
  }

  const chrome = buildTemplate3Chrome(bundle, basePath);
  const faqBlock = findBlockAcrossPages(
    [
      capabilities.hasEventsPage ? eventsPage : null,
      capabilities.hasAboutPage ? aboutPage : null,
    ],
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
    restaurant,
    whatsapp: siteData.website.integrations?.whatsapp?.phone
      ? siteData.website.integrations.whatsapp
      : null,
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

export async function getTemplate3ReservePageData(
  siteCtx?: SiteContext
): Promise<{
  chrome: Template3ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  bannerImage: string | null;
} | null> {
  const { bundle, basePath } = await getTemplate3Bundle(siteCtx);
  const { restaurant, capabilities } = bundle;

  if (!capabilities.hasReservations) {
    return null;
  }

  const chrome = buildTemplate3Chrome(bundle, basePath);
  const defaultBookableBranch =
    capabilities.bookableBranches.find((b) => b.isDefault) ??
    capabilities.bookableBranches[0];

  const fetchedAvailability = await fetchUmarellaAvailability(bundle.ctx);
  const initialAvailability: UmarellaAvailabilityResponse =
    fetchedAvailability ?? {
      date: "2026-12-18",
      timezone: defaultBookableBranch?.timezone || "UTC",
      partySize: defaultBookableBranch?.booking?.minPartySize ?? 2,
      durationMin: 90,
      slots: [],
    };

  const bannerImage =
    restaurant.images?.find((img) => img.kind === "COVER")?.url?.trim() ||
    restaurant.images?.[0]?.url?.trim() ||
    restaurant.coverUrl?.trim() ||
    null;

  return {
    chrome,
    restaurant,
    initialAvailability,
    bannerImage,
  };
}

export async function getTemplate3PrivacyData(
  siteCtx?: SiteContext
): Promise<Template3PrivacyData | null> {
  const { bundle, basePath } = await getTemplate3Bundle(siteCtx);
  const { restaurant, privacyPage, capabilities } = bundle;

  if (!capabilities.hasPrivacyPage || !privacyPage) {
    return null;
  }

  return {
    chrome: buildTemplate3Chrome(bundle, basePath),
    banner: {
      eyebrow: restaurant.name,
      title: privacyPage.title || "Privacy Policy",
      subtitle: privacyPage.excerpt?.trim() ?? "",
      imageUrl:
        privacyPage.coverUrl?.trim() ||
        restaurant.coverUrl?.trim() ||
        null,
    },
    contentHtml: privacyPage.content ?? "",
  };
}

export async function getTemplate3Metadata(
  path: string[] = [],
  siteCtx?: SiteContext,
  useDefaultContext = false
): Promise<Metadata> {
  const reqCtx = useDefaultContext
    ? DEFAULT_UMARELLA_CONTEXT
    : siteCtx
      ? contextFromSiteContext(siteCtx)
      : await getUmarellaRequestContext();

  const bundle = await fetchUmarellaBundle(reqCtx);
  const { site, restaurant, aboutPage, eventsPage, privacyPage, capabilities } =
    bundle;
  const optionalMainBranch = getOptionalMainBranch(restaurant);
  const lang = optionalMainBranch?.defaultLocale || "en";

  const siteTitle =
    pick(site.website.seo?.title, lang, "en")?.trim() || restaurant.name;
  const siteDescription =
    pick(site.website.seo?.description, lang, "en")?.trim() ||
    stripHtml(restaurant.description) ||
    undefined;

  const [first, second] = path;

  if (!first) {
    // Only use site.website.seo.title if it actually matches this restaurant name (fake-tenants shares demo seo block unless overridden)
    const seoTitleMatchesBrand = siteTitle
      .toLowerCase()
      .includes(restaurant.name.toLowerCase());
    const cities = getUniqueCities(capabilities.visibleBranches);
    const dynamicHomeTitle = seoTitleMatchesBrand
      ? siteTitle
      : cities.length > 0
        ? `${restaurant.name} · ${cities[0]}`
        : restaurant.name;

    return {
      title: dynamicHomeTitle,
      description: stripHtml(restaurant.description) || siteDescription,
    };
  }

  if (first === "menu") {
    return {
      title: `Menu · ${restaurant.name}`,
      description: stripHtml(restaurant.description) || siteDescription,
    };
  }

  if (first === "about" && capabilities.hasAboutPage && aboutPage) {
    return {
      title: `${aboutPage.seo?.title || aboutPage.title || "About"} · ${restaurant.name}`,
      description:
        aboutPage.seo?.description ||
        aboutPage.excerpt ||
        stripHtml(restaurant.description) ||
        undefined,
    };
  }

  if (
    (first === "private-events" || first === "events") &&
    capabilities.hasEventsPage &&
    eventsPage
  ) {
    return {
      title: `${eventsPage.seo?.title || eventsPage.title || "Private Events"} · ${restaurant.name}`,
      description:
        eventsPage.seo?.description ||
        eventsPage.excerpt ||
        stripHtml(restaurant.description) ||
        undefined,
    };
  }

  if (first === "contact") {
    return {
      title: `Contact · ${restaurant.name}`,
      description: stripHtml(restaurant.description) || siteDescription,
    };
  }

  if (first === "reserve" || first === "book") {
    return {
      title: `Reservations · ${restaurant.name}`,
      description: stripHtml(restaurant.description) || siteDescription,
    };
  }

  if (first === "privacy" && capabilities.hasPrivacyPage && privacyPage) {
    return {
      title: `${privacyPage.seo?.title || privacyPage.title || "Privacy"} · ${restaurant.name}`,
      description: privacyPage.seo?.description || privacyPage.excerpt || undefined,
    };
  }

  if (first === "blog") {
    if (second && capabilities.hasBlog) {
      const post = await fetchUmarellaPost(reqCtx, second);
      if (post) {
        return {
          title: `${post.seo?.title || post.title} · ${restaurant.name}`,
          description: post.seo?.description || post.excerpt || undefined,
        };
      }
    }
    return {
      title: `Journal · ${restaurant.name}`,
      description: stripHtml(restaurant.description) || siteDescription,
    };
  }

  return {
    title: restaurant.name,
    description: stripHtml(restaurant.description) || siteDescription,
  };
}
