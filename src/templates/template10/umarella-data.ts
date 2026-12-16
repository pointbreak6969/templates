import type { Metadata } from "next";
import { demoContext, joinBase, type SiteContext } from "@/shared/site-context";
import {
  findBlockAcrossPages,
  isHomeSectionEnabled,
  isInternalHrefAllowed,
  resolveSafeCta,
  type SiteCapabilities,
} from "@/shared/umarella-capabilities";
import {
  contextFromSiteContext,
  fetchUmarellaAvailability,
  fetchUmarellaBundle,
  fetchUmarellaPost,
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
  resolveWebsiteSeo,
  siteHref,
  stripHtml,
  summarizeText,
} from "@/shared/umarella-helpers";
import { buildRestaurantFooterData } from "@/shared/restaurant-footer";
import type {
  UmarellaAvailabilityResponse,
  UmarellaBlock,
  UmarellaMenuItem,
  UmarellaNavItem,
  UmarellaPostSummary,
  UmarellaSiteResponse,
} from "@/shared/umarella-types";
import {
  TEMPLATE10_BASE_PATH,
  TEMPLATE10_DEMO_IMAGES,
  TEMPLATE10_PATH_ALIASES,
  type Template10AboutData,
  type Template10BlogIndexData,
  type Template10BlogPostCard,
  type Template10BlogSidebarData,
  type Template10BranchSummary,
  type Template10ChefMember,
  type Template10ChromeData,
  type Template10EventPricingPlan,
  type Template10EventsData,
  type Template10HomeData,
  type Template10MenuCategory,
  type Template10MenuItemRow,
  type Template10NavItem,
} from "./data";

const FALLBACK_CHEFS: Template10ChefMember[] = [
  {
    name: "Marco Bellini",
    role: "Executive Chef",
    bio: "Guides the daily market menu with coastal simplicity, open-hearth cooking, and bright seasonal ingredients.",
    imageUrl: TEMPLATE10_DEMO_IMAGES.catchMorning,
    initials: "MB",
  },
  {
    name: "Elena Rossi",
    role: "Head Sommelier",
    bio: "Curates maritime whites, aged cellared vintages, and artisanal coastal producers.",
    imageUrl: TEMPLATE10_DEMO_IMAGES.strip[1],
    initials: "ER",
  },
  {
    name: "Luca Ferri",
    role: "Chef de Cuisine",
    bio: "Crafts handmade pastas, delicate crudi, and long-simmered broths rooted in regional tradition.",
    imageUrl: TEMPLATE10_DEMO_IMAGES.strip[3],
    initials: "LF",
  },
];

const DEMO_EVENT_PRICING: Template10EventPricingPlan[] = [
  {
    title: "Aperitivo in the Cellar",
    priceMinor: 2800,
    period: "per person",
    features: ["Two hours", "Cellar pours & spritzes", "Raw bar & cicchetti"],
  },
  {
    title: "Harbor Tasting Dinner",
    priceMinor: 5600,
    period: "per person",
    features: [
      "Four-course coastal menu",
      "Sommelier wine pairing",
      "Dedicated table service",
    ],
    highlighted: true,
  },
  {
    title: "Private Dining Room",
    priceMinor: null,
    period: "",
    features: ["Exclusive alcove seating", "Bespoke seasonal menu"],
  },
];

function resolveBasePath(siteCtx?: SiteContext): string {
  return siteCtx ? siteCtx.basePath : TEMPLATE10_BASE_PATH;
}

async function resolveBundle(siteCtx?: SiteContext): Promise<UmarellaSiteBundle> {
  const ctx = siteCtx ?? demoContext(TEMPLATE10_BASE_PATH);
  return fetchUmarellaBundle(contextFromSiteContext(ctx));
}

function imageFor(
  siteCtx: SiteContext | undefined,
  liveUrl: string | null | undefined,
  demoUrl: string
): string {
  if (!siteCtx?.live) return demoUrl;
  return liveUrl?.trim() || "";
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "C";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

function splitIntoTwoParagraphs(text: string, fallbackRight: string): [string, string] {
  const cleaned = text.trim();
  if (!cleaned) return ["", fallbackRight];

  const blocks = cleaned
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (blocks.length >= 2) {
    return [blocks[0], blocks.slice(1).join(" ")];
  }

  const sentences = cleaned.match(/[^.!?]+[.!?]+/g) ?? [cleaned];
  if (sentences.length >= 2) {
    const mid = Math.ceil(sentences.length / 2);
    return [
      sentences.slice(0, mid).join(" ").trim(),
      sentences.slice(mid).join(" ").trim(),
    ];
  }

  return [cleaned, fallbackRight];
}

function buildNavItems(
  basePath: string,
  siteData: UmarellaSiteResponse,
  capabilities: SiteCapabilities,
  lang: string
): Template10NavItem[] {
  const homeHref = joinBase(basePath, "/");
  const headerConfig = siteData.website.navigation?.header;

  if (
    headerConfig?.mode === "MANUAL" &&
    Array.isArray(headerConfig.items) &&
    headerConfig.items.length > 0
  ) {
    const candidates: { label: string; href: string }[] = [];
    const visit = (item: UmarellaNavItem) => {
      const label = pick(item.label, lang, "en")?.trim();
      if (label && item.href) candidates.push({ label, href: item.href });
      for (const child of item.children ?? []) visit(child);
    };
    for (const top of headerConfig.items) visit(top);

    const seenHrefs = new Set<string>();
    const manualItems: Template10NavItem[] = [];
    for (const candidate of candidates) {
      if (!isInternalHrefAllowed(candidate.href, capabilities, basePath)) {
        continue;
      }
      const resolved = siteHref(
        basePath,
        candidate.href,
        TEMPLATE10_PATH_ALIASES
      );
      if (!resolved || seenHrefs.has(resolved)) continue;
      seenHrefs.add(resolved);
      manualItems.push({
        id: `nav-${manualItems.length}-${candidate.label
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")}`,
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
      manualItems.push({ id: "contact", label: "Contact", href: contactHref });
    }

    if (manualItems.length > 0) return manualItems;
  }

  const autoCandidates: Template10NavItem[] = [
    { id: "home", label: "Home", href: homeHref },
    ...(capabilities.hasAboutPage
      ? [{ id: "about", label: "Our Story", href: joinBase(basePath, "/about") }]
      : []),
    ...(capabilities.hasMenuPage
      ? [{ id: "menu", label: "Menu", href: joinBase(basePath, "/menu") }]
      : []),
    ...(capabilities.hasEventsPage
      ? [
          {
            id: "events",
            label: "Events",
            href: joinBase(basePath, "/private-events"),
          },
        ]
      : []),
    ...(capabilities.hasBlog
      ? [{ id: "blog", label: "Journal", href: joinBase(basePath, "/blog") }]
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
): Template10ChromeData {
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
            label: socialLabels[key.toLowerCase()] ?? formatTagLabel(key),
            href: url as string,
          }));

  const mainHours = formatBranchHours(mainBranch);
  const branches: Template10BranchSummary[] = capabilities.visibleBranches.map(
    (branch) => {
      const hours = formatBranchHours(branch);
      return {
        id: branch.id,
        name: branch.name,
        slug: branch.slug,
        city: branch.address.city,
        addressLine: [
          branch.address.line1,
          branch.address.line2,
          branch.address.city,
        ]
          .filter(Boolean)
          .join(", "),
        hoursSummary: hours[0]
          ? `${hours[0].label}: ${hours[0].value}`
          : "See contact for hours",
        bookable: Boolean(
          branch.booking.enabled && capabilities.hasReservations
        ),
      };
    }
  );

  const reserveHref = capabilities.hasReservations
    ? joinBase(basePath, "/reserve")
    : null;

  const quickLinks: { label: string; href: string }[] = [
    ...(capabilities.hasAboutPage
      ? [{ label: "Our Story", href: joinBase(basePath, "/about") }]
      : []),
    ...(capabilities.hasMenuPage
      ? [{ label: "Menu", href: joinBase(basePath, "/menu") }]
      : []),
    ...(reserveHref ? [{ label: "Book a Table", href: reserveHref }] : []),
    ...(capabilities.hasEventsPage
      ? [{ label: "Events", href: joinBase(basePath, "/private-events") }]
      : []),
    ...(capabilities.hasBlog
      ? [{ label: "Journal", href: joinBase(basePath, "/blog") }]
      : []),
    ...(capabilities.hasContactPage
      ? [{ label: "Contact", href: joinBase(basePath, "/contact") }]
      : []),
    ...(capabilities.hasPrivacyPage
      ? [{ label: "Privacy", href: joinBase(basePath, "/privacy") }]
      : []),
  ];

  const cityLine = [mainBranch.address.postalCode, mainBranch.address.city]
    .filter(Boolean)
    .join(" ");

  const rawTagline =
    pick(footerConfig?.text, lang, "en")?.trim() ||
    summarizeText(restaurantData.description, 130) ||
    restaurantData.name;

  return {
    brandName: restaurantData.name,
    basePath,
    homeHref,
    reserveHref,
    reserveLabel: "Reserve",
    hasContactPage: capabilities.hasContactPage,
    hasMenuPage: capabilities.hasMenuPage,
    hasAboutPage: capabilities.hasAboutPage,
    hasEventsPage: capabilities.hasEventsPage,
    hasBlog: capabilities.hasBlog,
    showPrices: capabilities.showPrices,
    navItems,
    restaurantFooter: buildRestaurantFooterData({
      basePath,
      siteData,
      restaurant: restaurantData,
      posts: bundle.posts.data,
      capabilities,
      hasGallerySection: false,
    }),
    footer: {
      tagline: rawTagline,
      hours: mainHours.slice(0, 4),
      location: {
        branchName: mainBranch.name || restaurantData.name,
        addressLine1: mainBranch.address.line1,
        addressLine2: mainBranch.address.line2 ?? null,
        cityLine,
        phone: mainBranch.phone?.trim() || null,
        email: mainBranch.email?.trim() || null,
      },
      branches,
      quickLinks,
      socials,
      copyright: `© ${
        siteData.website.publishedAt?.slice(0, 4) ?? "2026"
      } ${restaurantData.name}. All rights reserved.`,
    },
  };
}

async function buildBlogCardsFromSummaries(
  reqCtx: UmarellaRequestContext,
  summaries: UmarellaPostSummary[],
  siteCtx?: SiteContext
): Promise<Template10BlogPostCard[]> {
  if (summaries.length === 0) return [];
  const details = await Promise.all(
    summaries.map((summary) => fetchUmarellaPost(reqCtx, summary.slug))
  );

  return summaries.map((summary, idx) => {
    const detail = details[idx];
    const demoCover =
      TEMPLATE10_DEMO_IMAGES.strip[idx % TEMPLATE10_DEMO_IMAGES.strip.length];
    return {
      slug: summary.slug,
      title: summary.title,
      excerpt: summary.excerpt ?? "",
      coverUrl: imageFor(siteCtx, summary.coverUrl, demoCover),
      category: summary.category?.trim() || null,
      publishedAt: summary.publishedAt || null,
      author: detail?.author?.trim() || null,
      tags: detail?.tags ?? [],
    };
  });
}

function buildBlogSidebar(
  posts: Template10BlogPostCard[]
): Template10BlogSidebarData {
  const categoryCounts = new Map<string, number>();
  const tagSet = new Set<string>();

  for (const postItem of posts) {
    if (postItem.category) {
      categoryCounts.set(
        postItem.category,
        (categoryCounts.get(postItem.category) ?? 0) + 1
      );
    }
    for (const tag of postItem.tags) tagSet.add(tag);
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

function buildChefsFromBlock(
  block: UmarellaBlock | undefined,
  siteCtx?: SiteContext
): { title: string; members: Template10ChefMember[] } {
  const rawMembers = Array.isArray(block?.props.members)
    ? (block.props.members as {
        name?: string;
        role?: string;
        bio?: string;
        text?: string;
        imageUrl?: string | null;
      }[])
    : [];

  const members = rawMembers
    .filter((member) => Boolean(member.name?.trim()))
    .map((member, idx) => {
      const name = member.name?.trim() ?? "";
      return {
        name,
        role: member.role?.trim() ?? "",
        bio:
          (typeof member.bio === "string" && member.bio.trim()) ||
          (typeof member.text === "string" && member.text.trim()) ||
          "",
        imageUrl: imageFor(
          siteCtx,
          member.imageUrl,
          TEMPLATE10_DEMO_IMAGES.strip[idx % TEMPLATE10_DEMO_IMAGES.strip.length]
        ),
        initials: getInitials(name),
      };
    });

  return {
    title:
      typeof block?.props.title === "string" && block.props.title.trim()
        ? block.props.title.trim()
        : "The People Behind the Kitchen",
    members:
      members.length > 0 ? members : siteCtx?.live ? [] : FALLBACK_CHEFS,
  };
}

function buildMenuCategories(
  menus: UmarellaMenuItem[],
  branchId: string,
  showPrices: boolean,
  demoImages: boolean
): Template10MenuCategory[] {
  const exact = menus.filter((item) => item.branchId === branchId);
  const pool = exact.length > 0 ? exact : menus;
  const groups = groupMenuItems(pool);

  return groups.map((group, groupIdx) => ({
    id: group.id,
    title: group.title,
    items: group.items.map((item, itemIdx) => {
      const priceMinor = item.offer
        ? item.offer.salePriceMinor
        : item.price.amountMinor;
      const demoImage =
        TEMPLATE10_DEMO_IMAGES.strip[
          (groupIdx * 2 + itemIdx) % TEMPLATE10_DEMO_IMAGES.strip.length
        ];
      const offerLabel = item.offer
        ? item.offer.label ||
          (item.offer.kind === "PERCENT"
            ? `${item.offer.value}% Off`
            : "Special Offer")
        : null;

      const row: Template10MenuItemRow = {
        id: item.id,
        name: item.name,
        description: item.description ?? "",
        imageUrl: demoImages ? demoImage : item.imageUrl?.trim() || null,
        priceLabel: showPrices
          ? formatMoney(
              { amountMinor: priceMinor, currency: item.price.currency },
              "en-GB",
              showPrices
            )
          : "",
        offerLabel,
        dietary: item.dietary ?? [],
      };
      return row;
    }),
  }));
}

export async function getTemplate10HomeData(
  siteCtx?: SiteContext
): Promise<Template10HomeData> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  const {
    site: siteData,
    restaurant,
    menus: menusData,
    aboutPage,
    eventsPage,
    capabilities,
  } = bundle;

  const chrome = buildChromeFromBundle(bundle, basePath);
  const mainBranch = getMainBranch(restaurant);
  const lang = mainBranch.defaultLocale || "en";
  const enabledSections = (siteData.website.sections ?? []).filter(
    (section) => section.enabled !== false
  );
  const findSection = (idOrType: string) =>
    enabledSections.find(
      (section) => section.id === idOrType || section.type === idOrType
    );

  const heroSection = findSection("hero");
  const aboutSection = findSection("about");
  const menuSection = findSection("menu");
  const featuresSection = findSection("features");
  const customSundaySection =
    findSection("custom-sunday") ?? findSection("custom");

  const menuCategories = buildMenuCategories(
    menusData.menus,
    mainBranch.id,
    capabilities.showPrices,
    !siteCtx?.live
  );
  const firstDish = menuCategories[0]?.items[0] ?? null;

  const cuisinesSubtitle = (restaurant.cuisines ?? [])
    .map(formatTagLabel)
    .join(" · ");

  const rawAboutBody =
    pick(aboutSection?.content.body, lang, "en")?.trim() ||
    stripHtml(restaurant.description) ||
    summarizeText(aboutPage?.content, 360);

  const [introLeft, introRight] = splitIntoTwoParagraphs(
    rawAboutBody,
    `${restaurant.name} brings together market-fresh ingredients, unhurried hospitality, and an intimate dining room in ${mainBranch.address.city || "town"}.`
  );

  const aboutPageText =
    stripHtml(aboutPage?.content) ||
    stripHtml(restaurant.description) ||
    rawAboutBody;
  const [heritageLeft, heritageRight] = splitIntoTwoParagraphs(
    aboutPageText,
    `From morning market selections to evening service around the table, every detail at ${restaurant.name} reflects a deep respect for craft and place.`
  );

  // Build 5-photo strip for demo vs live
  const liveImagesPool = [
    ...(restaurant.images ?? []).map((img) => ({
      imageUrl: img.url?.trim() ?? "",
      alt: img.alt?.trim() || restaurant.name,
    })),
    ...menusData.menus
      .filter((item) => Boolean(item.imageUrl?.trim()))
      .map((item) => ({
        imageUrl: item.imageUrl!.trim(),
        alt: item.name,
      })),
  ].filter((item) => Boolean(item.imageUrl));

  const uniqueLiveStrip: { imageUrl: string; alt: string }[] = [];
  const seenStripUrls = new Set<string>();
  for (const item of liveImagesPool) {
    if (seenStripUrls.has(item.imageUrl)) continue;
    seenStripUrls.add(item.imageUrl);
    uniqueLiveStrip.push(item);
    if (uniqueLiveStrip.length === 5) break;
  }

  const stripAltLabels = [
    "Fresh seasonal crudo",
    "The wine cellar collection",
    "Raw oysters on ice",
    "Handmade coastal pasta",
    "Evening table service",
  ];
  const galleryStrip = siteCtx?.live
    ? uniqueLiveStrip
    : TEMPLATE10_DEMO_IMAGES.strip.map((imageUrl, idx) => ({
        imageUrl,
        alt: stripAltLabels[idx] ?? restaurant.name,
      }));

  // Events home card data from eventsPage blocks
  const eventsBlocks = collectAllBlocks(eventsPage?.blocks ?? []);
  const carouselBlock = eventsBlocks.find((block) => block.type === "Carousel");
  const carouselItems = Array.isArray(carouselBlock?.props.items)
    ? (carouselBlock.props.items as {
        title?: string;
        text?: string;
        imageUrl?: string;
      }[])
    : [];
  const firstCarouselEvent = carouselItems[0];

  const sourcingFeature = featuresSection?.content.items?.[1];
  const eventsHref = capabilities.hasEventsPage
    ? joinBase(basePath, "/private-events")
    : chrome.reserveHref || joinBase(basePath, "/contact");

  return {
    chrome,
    restaurant: {
      slug: restaurant.slug,
      name: restaurant.name,
      branches: chrome.footer.branches,
    },
    hero: {
      eyebrow:
        pick(heroSection?.content.subtitle, lang, "en")?.trim() ||
        cuisinesSubtitle ||
        mainBranch.address.city ||
        "Dining Room & Cellar",
      titleLine1: "Welcome to",
      titleLine2: restaurant.name,
      imageUrl: imageFor(
        siteCtx,
        heroSection?.content.imageUrl ||
          restaurant.coverUrl ||
          restaurant.images?.[0]?.url,
        TEMPLATE10_DEMO_IMAGES.hero
      ),
    },
    intro: {
      eyebrow:
        cuisinesSubtitle || mainBranch.address.city || "Our Dining Room",
      title:
        pick(aboutSection?.content.title, lang, "en")?.trim() ||
        `The Table on the Harbor in ${mainBranch.address.city || "Town"}`,
      leftParagraph: introLeft,
      rightParagraph: introRight,
      galleryStrip,
    },
    heritage: {
      eyebrow: "Our Heritage",
      title: aboutPage?.excerpt?.trim() || "From Old Town Cellar to Table",
      leftParagraph: heritageLeft,
      rightParagraph: heritageRight,
      leftPhoto: {
        imageUrl: imageFor(
          siteCtx,
          restaurant.images?.[1]?.url || aboutSection?.content.imageUrl,
          TEMPLATE10_DEMO_IMAGES.harborBoats
        ),
        caption:
          restaurant.images?.[1]?.alt?.trim() ||
          mainBranch.address.city ||
          "The harbor neighborhood",
      },
      rightPhoto: {
        imageUrl: imageFor(
          siteCtx,
          restaurant.images?.[2]?.url || restaurant.coverUrl,
          TEMPLATE10_DEMO_IMAGES.diningInterior
        ),
        caption: restaurant.images?.[2]?.alt?.trim() || "The dining room",
      },
    },
    menuBanner: capabilities.hasMenuPage
      ? {
          title:
            pick(menuSection?.content.title, lang, "en")?.trim() ||
            `${restaurant.name}'s Menu`,
          cta: {
            label:
              pick(heroSection?.content.buttonLabel, lang, "en")?.trim() ||
              "View Menu",
            href: joinBase(basePath, "/menu"),
          },
          imageUrl: imageFor(
            siteCtx,
            menuSection?.content.imageUrl ||
              restaurant.coverUrl ||
              restaurant.images?.[0]?.url,
            TEMPLATE10_DEMO_IMAGES.menuBanner
          ),
        }
      : null,
    sourcing: {
      eyebrow:
        pick(featuresSection?.content.subtitle, lang, "en")?.trim() ||
        "Daily Market Selection",
      title:
        pick(sourcingFeature?.title, lang, "en")?.trim() ||
        "The Catch Selected Every Morning",
      description:
        pick(sourcingFeature?.text, lang, "en")?.trim() ||
        "What arrives fresh from the boats and local growers each morning guides our daily menu and cellar pairings.",
      cta: capabilities.hasMenuPage
        ? { label: "Explore Menu", href: joinBase(basePath, "/menu") }
        : { label: "Our Story", href: joinBase(basePath, "/about") },
      imageUrl: imageFor(
        siteCtx,
        firstDish?.imageUrl || restaurant.images?.[3]?.url || restaurant.coverUrl,
        TEMPLATE10_DEMO_IMAGES.catchMorning
      ),
      caption: firstDish?.name || mainBranch.name,
    },
    diningShowcase: {
      imageUrl: imageFor(
        siteCtx,
        restaurant.images?.[4]?.url ||
          restaurant.images?.[0]?.url ||
          restaurant.coverUrl,
        TEMPLATE10_DEMO_IMAGES.diningWide
      ),
      alt: `${restaurant.name} sunlit dining room`,
    },
    events:
      capabilities.hasEventsPage || isHomeSectionEnabled(capabilities, "events")
        ? {
            sectionEyebrow: "Calendar & Cellar",
            sectionTitle: `${restaurant.name}'s Events`,
            eyebrow: eventsPage?.title || "Evening Tastings",
            title:
              firstCarouselEvent?.title?.trim() ||
              "A different kind of evening",
            description:
              firstCarouselEvent?.text?.trim() ||
              eventsPage?.excerpt?.trim() ||
              `Join ${restaurant.name} for seasonal cellar tastings, oyster & champagne evenings, and intimate gatherings.`,
            primaryCta: {
              label: "Discover Events",
              href: eventsHref,
            },
            secondaryCta: chrome.reserveHref
              ? { label: "Book a Table", href: chrome.reserveHref }
              : capabilities.hasContactPage
                ? { label: "Contact Us", href: joinBase(basePath, "/contact") }
                : null,
            posterImageUrl: imageFor(
              siteCtx,
              eventsPage?.coverUrl ||
                firstCarouselEvent?.imageUrl ||
                restaurant.images?.[5]?.url,
              TEMPLATE10_DEMO_IMAGES.eventPoster
            ),
            posterAlt: `${restaurant.name} tasting event poster`,
          }
        : null,
    privateCellar:
      capabilities.hasReservations || capabilities.hasEventsPage
        ? {
            eyebrow: "Private Dining",
            title:
              pick(customSundaySection?.content.title, lang, "en")?.trim() ||
              "A corner of the cellar, just for you",
            description:
              pick(customSundaySection?.content.body, lang, "en")?.trim() ||
              "An intimate draped alcove in our stone cellar for milestone dinners, wine tastings, and unhurried evenings.",
            cta: {
              label:
                pick(customSundaySection?.content.buttonLabel, lang, "en")?.trim() ||
                (chrome.reserveHref ? "Book Now" : "Inquire"),
              href:
                chrome.reserveHref ||
                (capabilities.hasEventsPage
                  ? joinBase(basePath, "/private-events")
                  : joinBase(basePath, "/contact")),
            },
            imageUrl: imageFor(
              siteCtx,
              customSundaySection?.content.imageUrl ||
                restaurant.images?.[6]?.url ||
                restaurant.images?.[2]?.url,
              TEMPLATE10_DEMO_IMAGES.cellarCorner
            ),
          }
        : null,
  };
}

export async function getTemplate10ChromeData(
  siteCtx?: SiteContext
): Promise<Template10ChromeData> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  return buildChromeFromBundle(bundle, basePath);
}

export async function getTemplate10MenuPageData(siteCtx?: SiteContext) {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasMenuPage) return null;

  const chrome = buildChromeFromBundle(bundle, basePath);
  const mainBranch = getMainBranch(bundle.restaurant);
  const lang = mainBranch.defaultLocale || "en";
  const menuSection = (bundle.site.website.sections ?? []).find(
    (section) =>
      section.enabled !== false &&
      (section.id === "menu" || section.type === "menu")
  );
  const cuisinesSubtitle = (bundle.restaurant.cuisines ?? [])
    .map(formatTagLabel)
    .join(" · ");

  return {
    chrome,
    restaurant: bundle.restaurant,
    categories: buildMenuCategories(
      bundle.menus.menus,
      mainBranch.id,
      bundle.capabilities.showPrices,
      !siteCtx?.live
    ),
    bannerImage: imageFor(
      siteCtx,
      bundle.restaurant.coverUrl || bundle.restaurant.images?.[0]?.url,
      TEMPLATE10_DEMO_IMAGES.hero
    ),
    bannerSubtitle:
      stripHtml(bundle.restaurant.description) || cuisinesSubtitle,
    heading: {
      eyebrow: "The Kitchen & Cellar",
      title:
        pick(menuSection?.content.title, lang, "en")?.trim() ||
        "Seasonal Dining Menu",
    },
    bottomCta:
      bundle.capabilities.hasReservations && chrome.reserveHref
        ? { label: "Reserve a Table", href: chrome.reserveHref }
        : bundle.capabilities.hasContactPage
          ? { label: "Contact Us", href: joinBase(basePath, "/contact") }
          : null,
  };
}

export async function getTemplate10AboutData(
  siteCtx?: SiteContext
): Promise<Template10AboutData | null> {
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
    (section) => section.enabled !== false
  );
  const aboutSection = sections.find(
    (section) => section.id === "about" || section.type === "about"
  );
  const blocks = collectAllBlocks([
    ...(aboutPage.blocks ?? []),
    ...(eventsPage?.blocks ?? []),
  ]);

  const chefs = buildChefsFromBlock(
    blocks.find((block) => block.type === "Team"),
    siteCtx
  );

  const address = [
    mainBranch.address.line1,
    mainBranch.address.line2,
    [mainBranch.address.postalCode, mainBranch.address.city]
      .filter(Boolean)
      .join(" "),
  ]
    .filter(Boolean)
    .join(", ");

  return {
    chrome,
    banner: {
      title: aboutPage.title || "Our Story",
      subtitle:
        aboutPage.excerpt?.trim() || stripHtml(restaurantData.description),
      imageUrl: imageFor(
        siteCtx,
        aboutPage.coverUrl || restaurantData.coverUrl,
        TEMPLATE10_DEMO_IMAGES.diningWide
      ),
    },
    story: {
      eyebrow: "Our Heritage",
      title:
        pick(aboutSection?.content.title, lang, "en")?.trim() ||
        `Inside ${restaurantData.name}`,
      excerpt: aboutPage.excerpt?.trim() ?? "",
      contentHtml:
        aboutPage.content?.trim() ||
        (pick(aboutSection?.content.body, lang, "en") ?? ""),
      imageUrl: imageFor(
        siteCtx,
        aboutSection?.content.imageUrl ||
          aboutPage.coverUrl ||
          restaurantData.coverUrl,
        TEMPLATE10_DEMO_IMAGES.diningInterior
      ),
    },
    chefs: {
      eyebrow: "Kitchen & Cellar",
      title: chefs.title,
      members: chefs.members,
    },
    contactBanner: {
      title: "Visit Our Dining Room",
      address,
      hours: formatBranchHours(mainBranch).slice(0, 3),
      phone: mainBranch.phone?.trim() || null,
      email: mainBranch.email?.trim() || null,
      cta:
        capabilities.hasReservations && chrome.reserveHref
          ? { label: "Reserve a Table", href: chrome.reserveHref }
          : capabilities.hasContactPage
            ? { label: "Contact Us", href: joinBase(basePath, "/contact") }
            : null,
    },
  };
}

export async function getTemplate10EventsData(
  siteCtx?: SiteContext
): Promise<Template10EventsData | null> {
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

  const heroBlock = allBlocks.find((block) => block.type === "Hero");
  const announcementBlock = allBlocks.find(
    (block) => block.type === "Announcement"
  );
  const columnsBlock = allBlocks.find((block) => block.type === "Columns");
  const gridBlock = allBlocks.find((block) => block.type === "Grid");
  const carouselBlock = allBlocks.find((block) => block.type === "Carousel");
  const galleryBlock = allBlocks.find((block) => block.type === "Gallery");
  const pricingBlock = allBlocks.find((block) => block.type === "Pricing");
  const tabsBlock = allBlocks.find((block) => block.type === "Tabs");
  const faqBlock = allBlocks.find((block) => block.type === "Faq");
  const bookingBlock = allBlocks.find((block) => block.type === "Booking");

  const firstColumn = Array.isArray(columnsBlock?.props.first)
    ? (columnsBlock.props.first as UmarellaBlock[])
    : [];
  const secondColumn = Array.isArray(columnsBlock?.props.second)
    ? (columnsBlock.props.second as UmarellaBlock[])
    : [];
  const roomHeading = firstColumn.find((block) => block.type === "Heading");
  const roomText = firstColumn.find((block) => block.type === "Text");
  const roomImage = secondColumn.find((block) => block.type === "Image");

  const roomBodyHtml =
    (typeof roomText?.props.body === "string" && roomText.props.body.trim()) ||
    eventsPage.content?.trim() ||
    "";
  const roomImageUrl = imageFor(
    siteCtx,
    (typeof roomImage?.props.imageUrl === "string" &&
      roomImage.props.imageUrl.trim()) ||
      eventsPage.coverUrl ||
      restaurantData.images?.[1]?.url,
    TEMPLATE10_DEMO_IMAGES.cellarCorner
  );
  const roomHeadingText =
    (typeof roomHeading?.props.text === "string" &&
      roomHeading.props.text.trim()) ||
    eventsPage.title ||
    "Private Cellar";

  const room: Template10EventsData["room"] = roomBodyHtml
    ? {
        eyebrow: "Private Dining",
        title: roomHeadingText,
        bodyHtml: roomBodyHtml,
        imageUrl: roomImageUrl,
      }
    : null;

  const carouselItems = Array.isArray(carouselBlock?.props.items)
    ? (carouselBlock.props.items as {
        title?: string;
        text?: string;
        imageUrl?: string;
      }[])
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
            imageUrl: imageFor(
              siteCtx,
              carouselItems[idx]?.imageUrl ||
                restaurantData.images?.[idx]?.url ||
                restaurantData.coverUrl,
              TEMPLATE10_DEMO_IMAGES.strip[
                idx % TEMPLATE10_DEMO_IMAGES.strip.length
              ]
            ),
          };
        })
        .filter((item) => Boolean(item.title))
    : [];

  const gallery = siteCtx?.live
    ? Array.isArray(galleryBlock?.props.images)
      ? (galleryBlock.props.images as { imageUrl?: string; alt?: string }[])
          .map((item) => ({
            imageUrl: item.imageUrl?.trim() ?? "",
            caption: item.alt?.trim() ?? "",
          }))
          .filter((item) => Boolean(item.imageUrl))
      : []
    : TEMPLATE10_DEMO_IMAGES.strip.map((imageUrl, idx) => ({
        imageUrl,
        caption: [
          "Raw Bar",
          "The Cellar",
          "Oyster Service",
          "Tasting Table",
        ][idx % 4],
      }));

  const plans: Template10EventPricingPlan[] = Array.isArray(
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
    : siteCtx?.live
      ? []
      : DEMO_EVENT_PRICING;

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

  const fallbackCta =
    capabilities.hasReservations && chrome.reserveHref
      ? { label: "Reserve a Table", href: chrome.reserveHref }
      : capabilities.hasContactPage
        ? { label: "Contact Us", href: joinBase(basePath, "/contact") }
        : null;
  const bookingCta = bookingBlock
    ? resolveSafeCta(
        basePath,
        typeof bookingBlock.props.buttonHref === "string"
          ? bookingBlock.props.buttonHref
          : "/reserve",
        typeof bookingBlock.props.buttonLabel === "string"
          ? bookingBlock.props.buttonLabel
          : "Reserve a Table",
        capabilities,
        TEMPLATE10_PATH_ALIASES
      )
    : null;

  const resolvedBooking = bookingCta
    ? { label: bookingCta.label, href: bookingCta.href }
    : fallbackCta;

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
      imageUrl: imageFor(
        siteCtx,
        (typeof heroBlock?.props.imageUrl === "string" &&
          heroBlock.props.imageUrl.trim()) ||
          eventsPage.coverUrl ||
          restaurantData.coverUrl,
        TEMPLATE10_DEMO_IMAGES.diningWide
      ),
    },
    announcement:
      announcementBlock &&
      typeof announcementBlock.props.text === "string" &&
      announcementBlock.props.text.trim()
        ? {
            text: announcementBlock.props.text.trim(),
            buttonLabel:
              (typeof announcementBlock.props.buttonLabel === "string" &&
                announcementBlock.props.buttonLabel.trim()) ||
              "Ask about dates",
          }
        : null,
    room,
    occasions,
    gallery,
    pricing: { title: "Event Packages", plans },
    tabs,
    faq: {
      title:
        (typeof faqBlock?.props.title === "string" &&
          faqBlock.props.title.trim()) ||
        "Questions",
      items: faqItems,
    },
    bookingBanner: resolvedBooking
      ? {
          title: resolvedBooking.label,
          body: "Tell us your preferred date, party size, and menu wishes.",
          buttonLabel: resolvedBooking.label,
          buttonHref: resolvedBooking.href,
        }
      : null,
  };
}

export async function getTemplate10BlogIndexData(
  siteCtx?: SiteContext
): Promise<Template10BlogIndexData | null> {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasBlog) return null;

  const chrome = buildChromeFromBundle(bundle, resolveBasePath(siteCtx));
  const posts = await buildBlogCardsFromSummaries(
    bundle.ctx,
    bundle.posts.data,
    siteCtx
  );

  return {
    chrome,
    banner: {
      title: "Journal & Cellar Notes",
      subtitle: `Stories, seasonal catches, and notes from ${bundle.restaurant.name}.`,
      imageUrl: imageFor(
        siteCtx,
        bundle.restaurant.coverUrl || bundle.restaurant.images?.[0]?.url,
        TEMPLATE10_DEMO_IMAGES.diningWide
      ),
    },
    posts,
    sidebar: buildBlogSidebar(posts),
  };
}

export async function getTemplate10BlogPostData(
  slug: string,
  siteCtx?: SiteContext
) {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasBlog) return null;

  const [post, allPosts] = await Promise.all([
    fetchUmarellaPost(bundle.ctx, slug),
    buildBlogCardsFromSummaries(bundle.ctx, bundle.posts.data, siteCtx),
  ]);
  if (!post) return null;

  const chrome = buildChromeFromBundle(bundle, resolveBasePath(siteCtx));
  const currentIndex = allPosts.findIndex((entry) => entry.slug === slug);
  const prevPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;
  const nextPost =
    currentIndex >= 0 && currentIndex < allPosts.length - 1
      ? allPosts[currentIndex + 1]
      : null;

  return {
    chrome,
    bannerImageUrl: imageFor(
      siteCtx,
      post.coverUrl?.trim() ||
        bundle.restaurant.coverUrl ||
        bundle.restaurant.images?.[0]?.url,
      TEMPLATE10_DEMO_IMAGES.diningWide
    ),
    post,
    prevPost,
    nextPost,
    sidebar: buildBlogSidebar(allPosts),
  };
}

export async function getTemplate10ContactData(siteCtx?: SiteContext) {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasContactPage) return null;

  const chrome = buildChromeFromBundle(bundle, resolveBasePath(siteCtx));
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
    bannerImage: imageFor(
      siteCtx,
      bundle.restaurant.coverUrl || bundle.restaurant.images?.[0]?.url,
      TEMPLATE10_DEMO_IMAGES.diningWide
    ),
    whatsapp: bundle.site.website.integrations?.whatsapp ?? null,
    faq:
      faqItems.length > 0
        ? {
            title:
              (typeof faqBlock?.props.title === "string" &&
                faqBlock.props.title.trim()) ||
              "Questions",
            items: faqItems,
          }
        : null,
  };
}

export async function getTemplate10PrivacyPageData(siteCtx?: SiteContext) {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasPrivacyPage || !bundle.privacyPage) return null;

  const chrome = buildChromeFromBundle(bundle, resolveBasePath(siteCtx));
  const { privacyPage, restaurant } = bundle;

  return {
    chrome,
    title: privacyPage.title || "Privacy Policy",
    excerpt: privacyPage.excerpt?.trim() ?? "",
    contentHtml: privacyPage.content ?? "",
    bannerImage: imageFor(
      siteCtx,
      privacyPage.coverUrl || restaurant.coverUrl,
      TEMPLATE10_DEMO_IMAGES.diningWide
    ),
  };
}

export async function getTemplate10ReservePageData(siteCtx?: SiteContext) {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasReservations) return null;

  const initialAvailability = await fetchUmarellaAvailability(bundle.ctx);
  if (!initialAvailability) return null;

  const chrome = buildChromeFromBundle(bundle, resolveBasePath(siteCtx));
  const { restaurant } = bundle;
  const bannerImage = imageFor(
    siteCtx,
    restaurant.images?.find((image) => image.kind === "COVER")?.url ||
      restaurant.coverUrl ||
      restaurant.images?.[0]?.url,
    TEMPLATE10_DEMO_IMAGES.hero
  );

  return { chrome, restaurant, initialAvailability, bannerImage };
}

export async function getTemplate10Metadata(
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
  const resolvedHomeSeo = resolveWebsiteSeo(siteData.website.seo, "home", lang, "en");
  const rawSeoTitle = resolvedHomeSeo.title?.trim();
  const rawSeoDesc = resolvedHomeSeo.description?.trim();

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
      title: `${aboutPage.seo?.title || aboutPage.title || "Our Story"} · ${restaurant.name}`,
      description:
        aboutPage.seo?.description || aboutPage.excerpt || defaultDescription,
    };
  }

  if ((first === "private-events" || first === "events") && path.length === 1) {
    if (!capabilities.hasEventsPage || !eventsPage) return {};
    return {
      title: `${eventsPage.seo?.title || eventsPage.title || "Events"} · ${restaurant.name}`,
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
      title: `Reserve · ${restaurant.name}`,
      description: defaultDescription,
    };
  }

  if (first === "blog" && path.length === 1) {
    if (!capabilities.hasBlog) return {};
    return {
      title: `Journal · ${restaurant.name}`,
      description: defaultDescription,
    };
  }

  if (first === "blog" && second && path.length === 2) {
    if (!capabilities.hasBlog) return {};
    const post = await fetchUmarellaPost(ctx, second);
    if (!post) return {};
    return {
      title: `${post.seo?.title || post.title} · ${restaurant.name}`,
      description:
        post.seo?.description || post.excerpt || defaultDescription,
    };
  }

  return {};
}

export type { UmarellaAvailabilityResponse };
