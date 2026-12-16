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
  TEMPLATE8_BASE_PATH,
  TEMPLATE8_DEMO_IMAGES,
  TEMPLATE8_PATH_ALIASES,
  type Template8AboutData,
  type Template8BlogIndexData,
  type Template8BlogPostCard,
  type Template8BlogSidebarData,
  type Template8BranchSummary,
  type Template8ChefMember,
  type Template8ChromeData,
  type Template8CtaLink,
  type Template8EventPricingPlan,
  type Template8EventsData,
  type Template8HomeData,
  type Template8MenuCategory,
  type Template8MenuItemRow,
  type Template8NavItem,
  type Template8TestimonialItem,
} from "./data";

const FALLBACK_CHEFS: Template8ChefMember[] = [
  {
    name: "Fred Bill",
    role: "Executive Chef",
    bio: "Leads the seasonal tasting menu and wood-fired grill with precision and restraint.",
    imageUrl: TEMPLATE8_DEMO_IMAGES.chefs[0],
    initials: "FB",
  },
  {
    name: "Adam Billiard",
    role: "Chef de Cuisine",
    bio: "Crafts handmade pastas, sauces, and market-driven plates sourced from coastal farms.",
    imageUrl: TEMPLATE8_DEMO_IMAGES.chefs[1],
    initials: "AB",
  },
  {
    name: "Justin Stuard",
    role: "Pastry & Grill Chef",
    bio: "Balances smoky open-flame courses with refined classic desserts.",
    imageUrl: TEMPLATE8_DEMO_IMAGES.chefs[2],
    initials: "JS",
  },
];

const FALLBACK_TESTIMONIALS: Template8TestimonialItem[] = [
  {
    id: "t8-testimonial-0",
    name: "Mosan Cameron",
    role: "Tasting Menu Guest",
    quote:
      "Warm candlelight, unhurried pacing, and every plate arriving straight from the pass with crisp balance and real depth.",
    initials: "MC",
    imageUrl: TEMPLATE8_DEMO_IMAGES.clients[0],
  },
  {
    id: "t8-testimonial-1",
    name: "Elena Costa",
    role: "Weekend Dinner",
    quote:
      "The roasted marrow and seasonal starters set the tone immediately. Easily one of the finest dining rooms in town.",
    initials: "EC",
    imageUrl: TEMPLATE8_DEMO_IMAGES.clients[1],
  },
  {
    id: "t8-testimonial-2",
    name: "Marco Almeida",
    role: "Private Table",
    quote:
      "Attentive service from arrival to espresso. The wine pairings elevated every course without feeling formal.",
    initials: "MA",
    imageUrl: TEMPLATE8_DEMO_IMAGES.clients[2],
  },
  {
    id: "t8-testimonial-3",
    name: "Claire Bernard",
    role: "Anniversary Evening",
    quote:
      "Intimate tables, thoughtful flavours, and a kitchen that clearly cares about every detail on the plate.",
    initials: "CB",
    imageUrl: TEMPLATE8_DEMO_IMAGES.clients[0],
  },
];

const DEMO_EVENT_PRICING: Template8EventPricingPlan[] = [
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
    features: ["Three-course seasonal menu", "Sommelier pairing", "Dedicated service"],
    highlighted: true,
  },
  {
    title: "Full Dining Room",
    priceMinor: null,
    period: "",
    features: ["Exclusive evening hire", "Custom tasting menu"],
  },
];

function resolveBasePath(siteCtx?: SiteContext): string {
  return siteCtx ? siteCtx.basePath : TEMPLATE8_BASE_PATH;
}

async function resolveBundle(siteCtx?: SiteContext): Promise<UmarellaSiteBundle> {
  const ctx = siteCtx ?? demoContext(TEMPLATE8_BASE_PATH);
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
  if (words.length === 0) return "B";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

function buildNavItems(
  basePath: string,
  siteData: UmarellaSiteResponse,
  capabilities: SiteCapabilities,
  lang: string
): Template8NavItem[] {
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
    const manualItems: Template8NavItem[] = [];
    for (const candidate of candidates) {
      if (!isInternalHrefAllowed(candidate.href, capabilities, basePath)) {
        continue;
      }
      const resolved = siteHref(
        basePath,
        candidate.href,
        TEMPLATE8_PATH_ALIASES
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

  const autoCandidates: Template8NavItem[] = [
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
): Template8ChromeData {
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
  const branches: Template8BranchSummary[] = capabilities.visibleBranches.map(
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
    reserveLabel: "Book a Table",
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
): Promise<Template8BlogPostCard[]> {
  if (summaries.length === 0) return [];
  const details = await Promise.all(
    summaries.map((summary) => fetchUmarellaPost(reqCtx, summary.slug))
  );

  return summaries.map((summary, idx) => {
    const detail = details[idx];
    const demoCover =
      TEMPLATE8_DEMO_IMAGES.blog[idx % TEMPLATE8_DEMO_IMAGES.blog.length];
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

function buildBlogSidebar(posts: Template8BlogPostCard[]): Template8BlogSidebarData {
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
): { title: string; members: Template8ChefMember[] } {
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
          TEMPLATE8_DEMO_IMAGES.chefs[idx % TEMPLATE8_DEMO_IMAGES.chefs.length]
        ),
        initials: getInitials(name),
      };
    });

  return {
    title:
      typeof block?.props.title === "string" && block.props.title.trim()
        ? block.props.title.trim()
        : "Our Experience Chefs",
    members:
      members.length > 0 ? members : siteCtx?.live ? [] : FALLBACK_CHEFS,
  };
}

function buildTestimonialsFromBlock(
  block: UmarellaBlock | undefined,
  city: string,
  siteCtx?: SiteContext
): Template8TestimonialItem[] {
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
        id: `t8-testimonial-${idx}`,
        name,
        role: customRole || (idx === 0 && city ? `${city} Guest` : "Dining Guest"),
        quote: item.quote?.trim() ?? "",
        initials: getInitials(name),
        imageUrl: imageFor(
          siteCtx,
          null,
          TEMPLATE8_DEMO_IMAGES.clients[
            idx % TEMPLATE8_DEMO_IMAGES.clients.length
          ]
        ),
      };
    });

  if (items.length > 0) return items;
  return siteCtx?.live ? [] : FALLBACK_TESTIMONIALS;
}

function buildMenuCategories(
  menus: UmarellaMenuItem[],
  branchId: string,
  showPrices: boolean,
  demoImages: boolean
): Template8MenuCategory[] {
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
        TEMPLATE8_DEMO_IMAGES.food[
          (groupIdx * 2 + itemIdx) % TEMPLATE8_DEMO_IMAGES.food.length
        ];
      const offerLabel = item.offer
        ? item.offer.label ||
          (item.offer.kind === "PERCENT"
            ? `${item.offer.value}% Off`
            : "Special Offer")
        : null;

      const row: Template8MenuItemRow = {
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

function buildContactBanner(
  restaurant: UmarellaRestaurant,
  chrome: Template8ChromeData,
  basePath: string,
  capabilities: SiteCapabilities,
  siteCtx?: SiteContext
): Template8HomeData["contactBanner"] {
  const mainBranch = getMainBranch(restaurant);
  const hours = formatBranchHours(mainBranch);
  const address = [
    mainBranch.address.line1,
    mainBranch.address.line2,
    [mainBranch.address.postalCode, mainBranch.address.city]
      .filter(Boolean)
      .join(" "),
  ]
    .filter(Boolean)
    .join(", ");

  const cta: Template8CtaLink | null =
    capabilities.hasReservations && chrome.reserveHref
      ? { label: "Book a Table", href: chrome.reserveHref }
      : capabilities.hasContactPage
        ? { label: "Contact Us", href: joinBase(basePath, "/contact") }
        : null;

  return {
    title: "Contact Us",
    backgroundImageUrl: imageFor(
      siteCtx,
      restaurant.images?.[1]?.url || restaurant.coverUrl,
      TEMPLATE8_DEMO_IMAGES.contactBg
    ),
    address,
    hours: hours.slice(0, 3),
    phone: mainBranch.phone?.trim() || null,
    email: mainBranch.email?.trim() || null,
    cta,
  };
}

export async function getTemplate8HomeData(
  siteCtx?: SiteContext
): Promise<Template8HomeData> {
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

  const primaryCta: Template8CtaLink | null = chrome.reserveHref
    ? { label: "Book a Table", href: chrome.reserveHref }
    : capabilities.hasMenuPage
      ? { label: "Explore Menu", href: joinBase(basePath, "/menu") }
      : null;

  const menuCategories = buildMenuCategories(
    menusData.menus,
    mainBranch.id,
    capabilities.showPrices,
    !siteCtx?.live
  );

  const videoBlock = allBlocks.find((block) => block.type === "Video");
  const videoEmbedUrl =
    (typeof videoBlock?.props.embedUrl === "string" &&
      videoBlock.props.embedUrl.trim()) ||
    (!siteCtx?.live ? "https://www.youtube.com/embed/pBFQdxA-apI" : "");

  const rawAboutBody =
    pick(aboutSection?.content.body, lang, "en")?.trim() ||
    stripHtml(restaurant.description) ||
    summarizeText(aboutPage?.content, 320);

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
        "Expensive but the best",
      title:
        pick(heroSection?.content.title, lang, "en")?.trim() ||
        `Modern restaurant in the heart of ${mainBranch.address.city || "the city"}`,
      imageUrl: imageFor(
        siteCtx,
        heroSection?.content.imageUrl ||
          restaurant.coverUrl ||
          restaurant.images?.[0]?.url,
        TEMPLATE8_DEMO_IMAGES.bannerBg
      ),
      primaryCta,
    },
    about:
      isHomeSectionEnabled(capabilities, "about") && aboutParagraphs.length > 0
        ? {
            eyebrow: "About Us",
            title:
              pick(aboutSection?.content.title, lang, "en")?.trim() ||
              `Delicious food provider at ${restaurant.name}`,
            paragraphs: aboutParagraphs.slice(0, 2),
            imageUrl: imageFor(
              siteCtx,
              aboutSection?.content.imageUrl || restaurant.images?.[1]?.url,
              TEMPLATE8_DEMO_IMAGES.about
            ),
            cta: capabilities.hasAboutPage
              ? { label: "Learn More", href: joinBase(basePath, "/about") }
              : null,
          }
        : null,
    menu:
      capabilities.hasMenuPage && menuCategories.length > 0
        ? {
            eyebrow: "Popular Menu",
            title: "Delicious Food Menu",
            categories: menuCategories,
            href: joinBase(basePath, "/menu"),
          }
        : null,
    video: videoEmbedUrl
      ? {
          backgroundImageUrl: imageFor(
            siteCtx,
            restaurant.images?.[2]?.url || restaurant.coverUrl,
            TEMPLATE8_DEMO_IMAGES.introVideoBg
          ),
          embedUrl: videoEmbedUrl,
          caption:
            (typeof videoBlock?.props.caption === "string" &&
              videoBlock.props.caption.trim()) ||
            `Inside ${restaurant.name}`,
        }
      : null,
    testimonials: {
      eyebrow: "Testimonials",
      title: "What They Said",
      items: testimonials,
    },
    contactBanner: buildContactBanner(
      restaurant,
      chrome,
      basePath,
      capabilities,
      siteCtx
    ),
  };
}

export async function getTemplate8ChromeData(
  siteCtx?: SiteContext
): Promise<Template8ChromeData> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  return buildChromeFromBundle(bundle, basePath);
}

export async function getTemplate8MenuPageData(siteCtx?: SiteContext) {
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
      TEMPLATE8_DEMO_IMAGES.breadcrumb
    ),
    bannerSubtitle:
      stripHtml(bundle.restaurant.description) || cuisinesSubtitle,
    heading: {
      eyebrow: "Popular Menu",
      title:
        pick(menuSection?.content.title, lang, "en")?.trim() ||
        "Delicious Food Menu",
    },
    bottomCta:
      bundle.capabilities.hasReservations && chrome.reserveHref
        ? { label: "Book a Table", href: chrome.reserveHref }
        : bundle.capabilities.hasContactPage
          ? { label: "Contact Us", href: joinBase(basePath, "/contact") }
          : null,
  };
}

export async function getTemplate8AboutData(
  siteCtx?: SiteContext
): Promise<Template8AboutData | null> {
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

  return {
    chrome,
    banner: {
      title: aboutPage.title || "About Us",
      subtitle:
        aboutPage.excerpt?.trim() || stripHtml(restaurantData.description),
      imageUrl: imageFor(
        siteCtx,
        aboutPage.coverUrl || restaurantData.coverUrl,
        TEMPLATE8_DEMO_IMAGES.breadcrumb
      ),
    },
    story: {
      eyebrow: "About Us",
      title:
        pick(aboutSection?.content.title, lang, "en")?.trim() ||
        `Delicious food provider at ${restaurantData.name}`,
      excerpt: aboutPage.excerpt?.trim() ?? "",
      contentHtml:
        aboutPage.content?.trim() ||
        (pick(aboutSection?.content.body, lang, "en") ?? ""),
      imageUrl: imageFor(
        siteCtx,
        aboutSection?.content.imageUrl ||
          aboutPage.coverUrl ||
          restaurantData.coverUrl,
        TEMPLATE8_DEMO_IMAGES.about
      ),
    },
    video: videoEmbedUrl
      ? {
          backgroundImageUrl: imageFor(
            siteCtx,
            restaurantData.images?.[2]?.url || restaurantData.coverUrl,
            TEMPLATE8_DEMO_IMAGES.introVideoBg
          ),
          embedUrl: videoEmbedUrl,
          caption:
            (typeof videoBlock?.props.caption === "string" &&
              videoBlock.props.caption.trim()) ||
            `Inside ${restaurantData.name}`,
        }
      : null,
    chefs: {
      eyebrow: "Team Member",
      title: chefs.title,
      members: chefs.members,
    },
    testimonials: {
      eyebrow: "Testimonials",
      title: "What They Said",
      items: buildTestimonialsFromBlock(
        blocks.find((block) => block.type === "Testimonials"),
        mainBranch.address.city,
        siteCtx
      ),
    },
    contactBanner: buildContactBanner(
      restaurantData,
      chrome,
      basePath,
      capabilities,
      siteCtx
    ),
  };
}

export async function getTemplate8EventsData(
  siteCtx?: SiteContext
): Promise<Template8EventsData | null> {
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
    TEMPLATE8_DEMO_IMAGES.about
  );
  const roomHeadingText =
    (typeof roomHeading?.props.text === "string" &&
      roomHeading.props.text.trim()) ||
    eventsPage.title ||
    "Private Dining";

  const room: Template8EventsData["room"] = roomBodyHtml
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
              TEMPLATE8_DEMO_IMAGES.gallery[
                idx % TEMPLATE8_DEMO_IMAGES.gallery.length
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
    : TEMPLATE8_DEMO_IMAGES.gallery.map((imageUrl, idx) => ({
        imageUrl,
        caption: ["Private Dining", "Wedding", "Corporate", "Tasting"][idx % 4],
      }));

  const plans: Template8EventPricingPlan[] = Array.isArray(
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
      ? { label: "Book a Table", href: chrome.reserveHref }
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
          : "Book a table",
        capabilities,
        TEMPLATE8_PATH_ALIASES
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
        TEMPLATE8_DEMO_IMAGES.breadcrumb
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
    pricing: { title: "Packages", plans },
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

export async function getTemplate8BlogIndexData(
  siteCtx?: SiteContext
): Promise<Template8BlogIndexData | null> {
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
      title: "Our Blog",
      subtitle: `Stories, seasonal dishes, and kitchen notes from ${bundle.restaurant.name}.`,
      imageUrl: imageFor(
        siteCtx,
        bundle.restaurant.coverUrl || bundle.restaurant.images?.[0]?.url,
        TEMPLATE8_DEMO_IMAGES.breadcrumb
      ),
    },
    posts,
    sidebar: buildBlogSidebar(posts),
  };
}

export async function getTemplate8BlogPostData(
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
      TEMPLATE8_DEMO_IMAGES.breadcrumb
    ),
    post,
    prevPost,
    nextPost,
    sidebar: buildBlogSidebar(allPosts),
  };
}

export async function getTemplate8ContactData(siteCtx?: SiteContext) {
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
      TEMPLATE8_DEMO_IMAGES.breadcrumb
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

export async function getTemplate8PrivacyPageData(siteCtx?: SiteContext) {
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
      TEMPLATE8_DEMO_IMAGES.breadcrumb
    ),
  };
}

export async function getTemplate8ReservePageData(siteCtx?: SiteContext) {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasReservations) return null;

  const initialAvailability =
    await fetchUmarellaAvailability(bundle.ctx);
  if (!initialAvailability) return null;

  const chrome = buildChromeFromBundle(bundle, resolveBasePath(siteCtx));
  const { restaurant } = bundle;
  const bannerImage = imageFor(
    siteCtx,
    restaurant.images?.find((image) => image.kind === "COVER")?.url ||
      restaurant.coverUrl ||
      restaurant.images?.[0]?.url,
    TEMPLATE8_DEMO_IMAGES.bookingBg
  );

  return { chrome, restaurant, initialAvailability, bannerImage };
}

export async function getTemplate8Metadata(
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
      description: post.seo?.description || post.excerpt || defaultDescription,
    };
  }

  return {};
}

export type { UmarellaAvailabilityResponse };
