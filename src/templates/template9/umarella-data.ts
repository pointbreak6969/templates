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
  UmarellaRestaurant,
  UmarellaSiteResponse,
} from "@/shared/umarella-types";
import {
  TEMPLATE9_BASE_PATH,
  TEMPLATE9_DEMO_IMAGES,
  TEMPLATE9_PATH_ALIASES,
  type Template9AboutData,
  type Template9BlogIndexData,
  type Template9BlogPostCard,
  type Template9BlogSidebarData,
  type Template9BranchSummary,
  type Template9ChefMember,
  type Template9ChromeData,
  type Template9EventPricingPlan,
  type Template9EventsData,
  type Template9HighlightType,
  type Template9HomeData,
  type Template9HomeEventCard,
  type Template9MenuCategory,
  type Template9MenuItemRow,
  type Template9NavItem,
  type Template9TestimonialItem,
} from "./data";

const FALLBACK_CHEFS: Template9ChefMember[] = [
  {
    name: "Fred Bill",
    role: "Executive Chef",
    bio: "Leads the seasonal tasting menu and open-hearth grill with classical precision.",
    imageUrl: TEMPLATE9_DEMO_IMAGES.food[0],
    initials: "FB",
  },
  {
    name: "Adam Billiard",
    role: "Chef de Cuisine",
    bio: "Crafts handmade pastas, stocks, and market-driven plates sourced from local farms.",
    imageUrl: TEMPLATE9_DEMO_IMAGES.food[1],
    initials: "AB",
  },
  {
    name: "Justin Stuard",
    role: "Pastry & Garde Manger",
    bio: "Balances bright botanical starters with warm, heritage-inspired desserts.",
    imageUrl: TEMPLATE9_DEMO_IMAGES.food[2],
    initials: "JS",
  },
];

const FALLBACK_TESTIMONIALS: Template9TestimonialItem[] = [
  {
    id: "t9-testimonial-0",
    name: "Nathan Myhrvold",
    role: "Culinary Guest",
    quote:
      "Cooking is an art, and every plate here shows quiet mastery of technique, warmth, and seasonal ingredients.",
  },
  {
    id: "t9-testimonial-1",
    name: "Elena Costa",
    role: "Weekend Dinner",
    quote:
      "Candlelit tables, unhurried pacing, and wood-fired flavours that linger long after the final espresso.",
  },
  {
    id: "t9-testimonial-2",
    name: "Marco Almeida",
    role: "Private Dining Guest",
    quote:
      "Attentive hospitality from the opening aperitivo to dessert. Easily one of our favourite dining rooms.",
  },
  {
    id: "t9-testimonial-3",
    name: "Claire Bernard",
    role: "Anniversary Evening",
    quote:
      "Every course feels thoughtful and deeply comforting—refined craft without ever losing its soul.",
  },
];

const DEFAULT_HIGHLIGHTS: Omit<Template9HighlightType, "iconUrl">[] = [
  {
    title: "Fruits",
    description:
      "Sun-ripened orchard produce, bright citrus dressings, and crisp seasonal garnishes.",
  },
  {
    title: "Seafood",
    description:
      "Daily coastal catch prepared over gentle embers with herbs and cold-pressed olive oil.",
  },
  {
    title: "Vegetables",
    description:
      "Harvested at peak freshness from partner growers and roasted to bring out natural sweetness.",
  },
  {
    title: "Meat",
    description:
      "Heritage cuts seared over oak fire and rested with slow-reduced natural jus.",
  },
];

const DEMO_EVENT_PRICING: Template9EventPricingPlan[] = [
  {
    title: "Aperitivo & Drinks",
    priceMinor: 2200,
    period: "per person",
    features: ["Two hours", "Curated wine & cocktails", "Chef canapés"],
  },
  {
    title: "Signature Dinner",
    priceMinor: 4800,
    period: "per person",
    features: [
      "Three-course seasonal menu",
      "Sommelier pairing",
      "Dedicated service",
    ],
    highlighted: true,
  },
  {
    title: "Full Dining Room",
    priceMinor: null,
    period: "",
    features: ["Exclusive evening hire", "Custom tasting menu"],
  },
];

const FALLBACK_HOME_EVENTS: Omit<Template9HomeEventCard, "ctaHref">[] = [
  {
    title: "Kitchen Workshops",
    meta: "Seasonal Sessions",
    description:
      "Step behind the pass with our chefs to learn handmade pasta shaping, stock reductions, and wood-fire plating.",
    ctaLabel: "Read More",
  },
  {
    title: "Supper & Wine Pairings",
    meta: "Friday Evenings",
    description:
      "An intimate candlelit tasting table pairing five seasonal courses with cellar selections from small estates.",
    ctaLabel: "Read More",
  },
  {
    title: "Private Celebrations",
    meta: "By Reservation",
    description:
      "Host birthdays, rehearsal dinners, and milestone gatherings in our warm private dining room with bespoke menus.",
    ctaLabel: "Read More",
  },
];

function resolveBasePath(siteCtx?: SiteContext): string {
  return siteCtx ? siteCtx.basePath : TEMPLATE9_BASE_PATH;
}

async function resolveBundle(siteCtx?: SiteContext): Promise<UmarellaSiteBundle> {
  const ctx = siteCtx ?? demoContext(TEMPLATE9_BASE_PATH);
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
  if (words.length === 0) return "F";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

function buildNavItems(
  basePath: string,
  siteData: UmarellaSiteResponse,
  capabilities: SiteCapabilities,
  lang: string
): Template9NavItem[] {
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
    const manualItems: Template9NavItem[] = [];
    for (const candidate of candidates) {
      if (!isInternalHrefAllowed(candidate.href, capabilities, basePath)) {
        continue;
      }
      const resolved = siteHref(
        basePath,
        candidate.href,
        TEMPLATE9_PATH_ALIASES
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

  const autoCandidates: Template9NavItem[] = [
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
            label: "Events",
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
): Template9ChromeData {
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
  const branches: Template9BranchSummary[] = capabilities.visibleBranches.map(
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
      ? [{ label: "About", href: joinBase(basePath, "/about") }]
      : []),
    ...(capabilities.hasMenuPage
      ? [{ label: "Menu", href: joinBase(basePath, "/menu") }]
      : []),
    ...(reserveHref ? [{ label: "Reservation", href: reserveHref }] : []),
    ...(capabilities.hasEventsPage
      ? [{ label: "Events", href: joinBase(basePath, "/private-events") }]
      : []),
    ...(capabilities.hasBlog
      ? [{ label: "Blog", href: joinBase(basePath, "/blog") }]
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
    reserveLabel: "Reservation",
    hasContactPage: capabilities.hasContactPage,
    hasMenuPage: capabilities.hasMenuPage,
    hasAboutPage: capabilities.hasAboutPage,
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
): Promise<Template9BlogPostCard[]> {
  if (summaries.length === 0) return [];
  const details = await Promise.all(
    summaries.map((summary) => fetchUmarellaPost(reqCtx, summary.slug))
  );

  return summaries.map((summary, idx) => {
    const detail = details[idx];
    const demoCover =
      TEMPLATE9_DEMO_IMAGES.food[idx % TEMPLATE9_DEMO_IMAGES.food.length];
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
  posts: Template9BlogPostCard[]
): Template9BlogSidebarData {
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
): { title: string; members: Template9ChefMember[] } {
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
          TEMPLATE9_DEMO_IMAGES.food[idx % TEMPLATE9_DEMO_IMAGES.food.length]
        ),
        initials: getInitials(name),
      };
    });

  return {
    title:
      typeof block?.props.title === "string" && block.props.title.trim()
        ? block.props.title.trim()
        : "Our Culinary Team",
    members:
      members.length > 0 ? members : siteCtx?.live ? [] : FALLBACK_CHEFS,
  };
}

function buildTestimonialsFromBlock(
  block: UmarellaBlock | undefined,
  city: string,
  siteCtx?: SiteContext
): Template9TestimonialItem[] {
  const raw = Array.isArray(block?.props.items)
    ? (block.props.items as { quote?: string; name?: string; role?: string }[])
    : [];

  const items = raw
    .filter((item) => Boolean(item.quote?.trim()))
    .map((item, idx) => {
      const name = item.name?.trim() || "Guest";
      const customRole =
        typeof item.role === "string" ? item.role.trim() : "";
      return {
        id: `t9-testimonial-${idx}`,
        name,
        role:
          customRole || (idx === 0 && city ? `${city} Guest` : "Dining Guest"),
        quote: item.quote?.trim() ?? "",
      };
    });

  if (items.length > 0) return items;
  return siteCtx?.live ? [] : FALLBACK_TESTIMONIALS;
}

function classifyMenuCategoryIcon(
  title: string,
  index: number
): "drinks" | "dishes" {
  const lower = title.toLowerCase();
  if (
    /drink|beverage|wine|cocktail|bar|juice|coffee|tea|beer|aperitif/.test(
      lower
    )
  ) {
    return "drinks";
  }
  return index % 2 === 0 ? "drinks" : "dishes";
}

function buildMenuCategories(
  menus: UmarellaMenuItem[],
  branchId: string,
  showPrices: boolean,
  demoImages: boolean
): Template9MenuCategory[] {
  const exact = menus.filter((item) => item.branchId === branchId);
  const pool = exact.length > 0 ? exact : menus;
  const groups = groupMenuItems(pool);

  return groups.map((group, groupIdx) => ({
    id: group.id,
    title: group.title,
    iconKind: classifyMenuCategoryIcon(group.title, groupIdx),
    items: group.items.map((item, itemIdx) => {
      const priceMinor = item.offer
        ? item.offer.salePriceMinor
        : item.price.amountMinor;
      const demoImage =
        TEMPLATE9_DEMO_IMAGES.food[
          (groupIdx * 2 + itemIdx) % TEMPLATE9_DEMO_IMAGES.food.length
        ];
      const offerLabel = item.offer
        ? item.offer.label ||
          (item.offer.kind === "PERCENT"
            ? `${item.offer.value}% Off`
            : "Special Offer")
        : null;

      const row: Template9MenuItemRow = {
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

function pickFeaturedDishes(
  categories: Template9MenuCategory[],
  limit = 6
): Template9MenuItemRow[] {
  const picked: Template9MenuItemRow[] = [];
  const seen = new Set<string>();
  let round = 0;

  while (picked.length < limit) {
    let addedInRound = false;
    for (const category of categories) {
      const item = category.items[round];
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        picked.push(item);
        addedInRound = true;
        if (picked.length === limit) break;
      }
    }
    if (!addedInRound) break;
    round += 1;
  }

  return picked;
}

function buildHighlights(
  restaurant: UmarellaRestaurant,
  categories: Template9MenuCategory[]
): Template9HighlightType[] {
  const labels = (restaurant.cuisines ?? []).map(formatTagLabel).filter(Boolean);
  const categoryTitles = categories.map((cat) => cat.title).filter(Boolean);
  const candidateTitles =
    labels.length >= 4
      ? labels.slice(0, 4)
      : [...labels, ...categoryTitles].slice(0, 4);

  return DEFAULT_HIGHLIGHTS.map((item, idx) => ({
    title: candidateTitles[idx] || item.title,
    description: item.description,
    iconUrl: TEMPLATE9_DEMO_IMAGES.icons.types[idx],
  }));
}

function buildHomeEvents(
  bundle: UmarellaSiteBundle,
  chrome: Template9ChromeData,
  basePath: string,
  siteCtx?: SiteContext
): Template9HomeData["events"] {
  const { eventsPage, capabilities } = bundle;
  const eventsHref = capabilities.hasEventsPage
    ? joinBase(basePath, "/private-events")
    : chrome.reserveHref || joinBase(basePath, "/contact");

  const cards: Template9HomeEventCard[] = [];

  if (eventsPage && capabilities.hasEventsPage) {
    const allBlocks = collectAllBlocks(eventsPage.blocks ?? []);
    const carouselBlock = allBlocks.find((block) => block.type === "Carousel");
    const gridBlock = allBlocks.find((block) => block.type === "Grid");
    const pricingBlock = allBlocks.find((block) => block.type === "Pricing");

    const carouselItems = Array.isArray(carouselBlock?.props.items)
      ? (carouselBlock.props.items as { title?: string; text?: string }[])
      : [];
    const gridItems = Array.isArray(gridBlock?.props.items)
      ? (gridBlock.props.items as UmarellaBlock[])
      : [];

    if (gridItems.length > 0) {
      for (let i = 0; i < Math.min(3, gridItems.length); i += 1) {
        const rawText = gridItems[i]?.props.text;
        const title =
          (typeof rawText === "string" && rawText.trim()) ||
          carouselItems[i]?.title?.trim();
        if (title) {
          cards.push({
            title,
            meta: "Private Dining",
            description:
              carouselItems[i]?.text?.trim() ||
              "Tailored seasonal menus and attentive dining-room hospitality for your guests.",
            ctaLabel: "Read More",
            ctaHref: eventsHref,
          });
        }
      }
    }

    if (cards.length === 0 && Array.isArray(pricingBlock?.props.plans)) {
      const plans = pricingBlock.props.plans as {
        title?: string;
        features?: string;
      }[];
      for (const plan of plans.slice(0, 3)) {
        if (!plan.title?.trim()) continue;
        cards.push({
          title: plan.title.trim(),
          meta: "Curated Package",
          description:
            (plan.features ?? "")
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
              .join(" · ") || "Bespoke group dining arrangement.",
          ctaLabel: "Read More",
          ctaHref: eventsHref,
        });
      }
    }
  }

  const finalCards =
    cards.length > 0
      ? cards
      : FALLBACK_HOME_EVENTS.map((ev) => ({
          ...ev,
          ctaHref: eventsHref,
        }));

  return {
    title: "Upcoming Events",
    subtitle:
      eventsPage?.excerpt?.trim() ||
      `Seasonal gatherings, wine tastings, and private dining moments hosted at ${bundle.restaurant.name}.`,
    backgroundImageUrl: imageFor(
      siteCtx,
      eventsPage?.coverUrl ||
        bundle.restaurant.images?.[2]?.url ||
        bundle.restaurant.coverUrl,
      TEMPLATE9_DEMO_IMAGES.eventsBg
    ),
    items: finalCards,
  };
}

export async function getTemplate9HomeData(
  siteCtx?: SiteContext
): Promise<Template9HomeData> {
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
  const eventsBlocks = collectAllBlocks(eventsPage?.blocks ?? []);
  const aboutBlocks = collectAllBlocks(aboutPage?.blocks ?? []);
  const allBlocks = [...eventsBlocks, ...aboutBlocks];

  const liveSlideCandidates = [
    heroSection?.content.imageUrl,
    restaurant.coverUrl,
    ...(restaurant.images ?? []).map((img) => img.url),
  ]
    .map((url) => url?.trim() ?? "")
    .filter(Boolean);

  const uniqueLiveSlides = Array.from(new Set(liveSlideCandidates)).slice(0, 3);
  const slides = siteCtx?.live
    ? uniqueLiveSlides
    : [...TEMPLATE9_DEMO_IMAGES.slides];

  const menuCategories = buildMenuCategories(
    menusData.menus,
    mainBranch.id,
    capabilities.showPrices,
    !siteCtx?.live
  );
  const featuredItems = pickFeaturedDishes(menuCategories, 6);

  const rawAboutBody =
    pick(aboutSection?.content.body, lang, "en")?.trim() ||
    stripHtml(restaurant.description) ||
    summarizeText(aboutPage?.content, 360);

  const aboutParagraphs = rawAboutBody
    ? rawAboutBody
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  const testimonials = buildTestimonialsFromBlock(
    allBlocks.find((block) => block.type === "Testimonials"),
    mainBranch.address.city,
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

  const hours = formatBranchHours(mainBranch);
  const cuisinesSubtitle = (restaurant.cuisines ?? [])
    .map(formatTagLabel)
    .join(", ");

  const accentTarget = chrome.reserveHref
    ? { label: "Reserve a Table", href: chrome.reserveHref }
    : capabilities.hasMenuPage
      ? { label: "Explore Menu", href: joinBase(basePath, "/menu") }
      : null;

  return {
    chrome,
    restaurant: {
      slug: restaurant.slug,
      name: restaurant.name,
      branches: chrome.footer.branches,
    },
    hero: {
      brandName: restaurant.name,
      subtitlePrefix:
        pick(heroSection?.content.subtitle, lang, "en")?.trim() ||
        `Crafted in ${mainBranch.address.city || "the kitchen"}`,
      subtitleAccent: accentTarget?.label || restaurant.name,
      accentHref: accentTarget?.href ?? null,
      slides,
    },
    about:
      isHomeSectionEnabled(capabilities, "about") && aboutParagraphs.length > 0
        ? {
            title:
              pick(aboutSection?.content.title, lang, "en")?.trim() ||
              "About Us",
            paragraphs: aboutParagraphs.slice(0, 2),
            imageUrl: imageFor(
              siteCtx,
              aboutSection?.content.imageUrl || restaurant.images?.[1]?.url,
              TEMPLATE9_DEMO_IMAGES.about
            ),
            cta: capabilities.hasAboutPage
              ? { label: "Get in touch", href: joinBase(basePath, "/about") }
              : capabilities.hasContactPage
                ? {
                    label: "Get in touch",
                    href: joinBase(basePath, "/contact"),
                  }
                : null,
          }
        : null,
    testimonials,
    featured:
      capabilities.hasMenuPage && featuredItems.length > 0
        ? {
            title: "Featured Dishes",
            subtitle:
              cuisinesSubtitle ||
              `Seasonal plates and wood-fired specialties from ${restaurant.name}.`,
            items: featuredItems,
          }
        : null,
    highlights: {
      backgroundImageUrl: imageFor(
        siteCtx,
        restaurant.images?.[2]?.url || restaurant.coverUrl,
        TEMPLATE9_DEMO_IMAGES.typesBg
      ),
      items: buildHighlights(restaurant, menuCategories),
    },
    menu:
      capabilities.hasMenuPage && menuCategories.length > 0
        ? {
            title: "Food Menu",
            subtitle:
              cuisinesSubtitle ||
              `Explore dishes and drinks prepared daily at ${restaurant.name}.`,
            categories: menuCategories.slice(0, 4),
            href: joinBase(basePath, "/menu"),
          }
        : null,
    events: buildHomeEvents(bundle, chrome, basePath, siteCtx),
    reservation: {
      title: "Reserve a Table",
      subtitle: `Join ${restaurant.name} for dinner, celebrations, or an evening at the bar.`,
      address,
      phone: mainBranch.phone?.trim() || null,
      email: mainBranch.email?.trim() || null,
      hoursSummary: hours[0] ? `${hours[0].label}: ${hours[0].value}` : null,
      reserveHref: chrome.reserveHref,
    },
  };
}

export async function getTemplate9ChromeData(
  siteCtx?: SiteContext
): Promise<Template9ChromeData> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  return buildChromeFromBundle(bundle, basePath);
}

export async function getTemplate9MenuPageData(siteCtx?: SiteContext) {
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
    .join(", ");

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
      TEMPLATE9_DEMO_IMAGES.breadcrumb
    ),
    bannerSubtitle:
      stripHtml(bundle.restaurant.description) || cuisinesSubtitle,
    heading: {
      eyebrow: "Food Menu",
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

export async function getTemplate9AboutData(
  siteCtx?: SiteContext
): Promise<Template9AboutData | null> {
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

  const videoBlock = blocks.find((block) => block.type === "Video");
  const videoEmbedUrl =
    (typeof videoBlock?.props.embedUrl === "string" &&
      videoBlock.props.embedUrl.trim()) ||
    (!siteCtx?.live ? "https://www.youtube.com/embed/pBFQdxA-apI" : "");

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
      title: aboutPage.title || "About Us",
      subtitle:
        aboutPage.excerpt?.trim() || stripHtml(restaurantData.description),
      imageUrl: imageFor(
        siteCtx,
        aboutPage.coverUrl || restaurantData.coverUrl,
        TEMPLATE9_DEMO_IMAGES.breadcrumb
      ),
    },
    story: {
      eyebrow: "Our Story",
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
        TEMPLATE9_DEMO_IMAGES.about
      ),
    },
    video: videoEmbedUrl
      ? {
          backgroundImageUrl: imageFor(
            siteCtx,
            restaurantData.images?.[2]?.url || restaurantData.coverUrl,
            TEMPLATE9_DEMO_IMAGES.slides[2]
          ),
          embedUrl: videoEmbedUrl,
          caption:
            (typeof videoBlock?.props.caption === "string" &&
              videoBlock.props.caption.trim()) ||
            `Inside ${restaurantData.name}`,
        }
      : null,
    chefs: {
      eyebrow: "Kitchen Team",
      title: chefs.title,
      members: chefs.members,
    },
    testimonials: buildTestimonialsFromBlock(
      blocks.find((block) => block.type === "Testimonials"),
      mainBranch.address.city,
      siteCtx
    ),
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

export async function getTemplate9EventsData(
  siteCtx?: SiteContext
): Promise<Template9EventsData | null> {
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
    TEMPLATE9_DEMO_IMAGES.about
  );
  const roomHeadingText =
    (typeof roomHeading?.props.text === "string" &&
      roomHeading.props.text.trim()) ||
    eventsPage.title ||
    "Private Dining";

  const room: Template9EventsData["room"] = roomBodyHtml
    ? {
        eyebrow: "Celebrations",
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
              TEMPLATE9_DEMO_IMAGES.gallery[
                idx % TEMPLATE9_DEMO_IMAGES.gallery.length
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
    : TEMPLATE9_DEMO_IMAGES.gallery.map((imageUrl, idx) => ({
        imageUrl,
        caption: ["Private Dining", "Wedding", "Corporate", "Tasting"][idx % 4],
      }));

  const plans: Template9EventPricingPlan[] = Array.isArray(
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
        TEMPLATE9_PATH_ALIASES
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
        TEMPLATE9_DEMO_IMAGES.breadcrumb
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
          body: "Tell us the date, party size, and menu preferences.",
          buttonLabel: resolvedBooking.label,
          buttonHref: resolvedBooking.href,
        }
      : null,
  };
}

export async function getTemplate9BlogIndexData(
  siteCtx?: SiteContext
): Promise<Template9BlogIndexData | null> {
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
      title: "Journal & Stories",
      subtitle: `Stories, seasonal dishes, and kitchen notes from ${bundle.restaurant.name}.`,
      imageUrl: imageFor(
        siteCtx,
        bundle.restaurant.coverUrl || bundle.restaurant.images?.[0]?.url,
        TEMPLATE9_DEMO_IMAGES.breadcrumb
      ),
    },
    posts,
    sidebar: buildBlogSidebar(posts),
  };
}

export async function getTemplate9BlogPostData(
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
      TEMPLATE9_DEMO_IMAGES.breadcrumb
    ),
    post,
    prevPost,
    nextPost,
    sidebar: buildBlogSidebar(allPosts),
  };
}

export async function getTemplate9ContactData(siteCtx?: SiteContext) {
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
      TEMPLATE9_DEMO_IMAGES.breadcrumb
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

export async function getTemplate9PrivacyPageData(siteCtx?: SiteContext) {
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
      TEMPLATE9_DEMO_IMAGES.breadcrumb
    ),
  };
}

export async function getTemplate9ReservePageData(siteCtx?: SiteContext) {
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
    TEMPLATE9_DEMO_IMAGES.bookingBg
  );

  return { chrome, restaurant, initialAvailability, bannerImage };
}

export async function getTemplate9Metadata(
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
      description:
        post.seo?.description || post.excerpt || defaultDescription,
    };
  }

  return {};
}

export type { UmarellaAvailabilityResponse };
