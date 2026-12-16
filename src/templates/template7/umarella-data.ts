import type { Metadata } from "next";
import { demoContext, joinBase, type SiteContext } from "@/shared/site-context";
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
  fetchUmarellaAvailability,
  fetchUmarellaBundle,
  fetchUmarellaPost,
  type UmarellaRequestContext,
  type UmarellaSiteBundle,
} from "@/shared/umarella-client";
import {
  buildDoormatFooterData,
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
  TEMPLATE7_BASE_PATH,
  TEMPLATE7_DEMO_IMAGES,
  TEMPLATE7_PATH_ALIASES,
  type Template7AboutData,
  type Template7BlogIndexData,
  type Template7BlogPostCard,
  type Template7BlogSidebarData,
  type Template7BranchSummary,
  type Template7ChromeData,
  type Template7CtaLink,
  type Template7EventItem,
  type Template7EventPricingPlan,
  type Template7EventsData,
  type Template7HomeData,
  type Template7MenuCategory,
  type Template7MenuItemRow,
  type Template7NavItem,
  type Template7ServiceIcon,
  type Template7ServiceItem,
  type Template7StatItem,
  type Template7TeamMember,
  type Template7TestimonialItem,
} from "./data";

const SERVICE_ICONS: Template7ServiceIcon[] = [
  "chef",
  "utensils",
  "wine",
  "party",
  "sandwich",
  "truck",
  "chair",
  "coffee",
];

const FALLBACK_SERVICES: Omit<Template7ServiceItem, "id">[] = [
  {
    title: "Wedding Services",
    text: "Elegant menus and full-service coordination for your wedding day.",
    icon: "chef",
    imageUrl: TEMPLATE7_DEMO_IMAGES.background,
  },
  {
    title: "Corporate Catering",
    text: "Working lunches, launches and conferences delivered on schedule.",
    icon: "utensils",
    imageUrl: TEMPLATE7_DEMO_IMAGES.background,
  },
  {
    title: "Cocktail Reception",
    text: "Canapés, bar service and a team that keeps the room moving.",
    icon: "wine",
    imageUrl: TEMPLATE7_DEMO_IMAGES.background,
  },
  {
    title: "Bento Catering",
    text: "Neat individual boxes for off-site teams and celebrations.",
    icon: "sandwich",
    imageUrl: TEMPLATE7_DEMO_IMAGES.background,
  },
  {
    title: "Pub Party",
    text: "Relaxed private hire with sharing platters and drinks.",
    icon: "party",
    imageUrl: TEMPLATE7_DEMO_IMAGES.background,
  },
  {
    title: "Home Delivery",
    text: "Restaurant-quality catering dropped at your door, ready to serve.",
    icon: "truck",
    imageUrl: TEMPLATE7_DEMO_IMAGES.background,
  },
  {
    title: "Sit-down Catering",
    text: "Full table service with a dedicated waiting team.",
    icon: "chair",
    imageUrl: TEMPLATE7_DEMO_IMAGES.background,
  },
  {
    title: "Buffet Catering",
    text: "Generous buffets built around your guests and the season.",
    icon: "coffee",
    imageUrl: TEMPLATE7_DEMO_IMAGES.background,
  },
];

const FALLBACK_STATS: Template7StatItem[] = [
  { value: "689", label: "Happy Customers" },
  { value: "107", label: "Expert Chefs" },
  { value: "253", label: "Events Complete" },
];

const FALLBACK_FEATURES = [
  "Fresh and Fast food Delivery",
  "24/7 Customer Support",
  "Easy Customization Options",
  "Delicious Deals for Delicious Meals",
];

const FALLBACK_TEAM: Template7TeamMember[] = [
  {
    name: "Henry",
    role: "Decoration Chef",
    bio: "Builds the tablescape and keeps every detail on brief.",
    imageUrl: TEMPLATE7_DEMO_IMAGES.team[0],
    initials: "H",
  },
  {
    name: "James Born",
    role: "Executive Chef",
    bio: "Plans the menu around the season, the venue and your guests.",
    imageUrl: TEMPLATE7_DEMO_IMAGES.team[1],
    initials: "JB",
  },
  {
    name: "Martin Hill",
    role: "Kitchen Porter",
    bio: "Keeps the kitchen moving from first prep to final plate.",
    imageUrl: TEMPLATE7_DEMO_IMAGES.team[2],
    initials: "MH",
  },
  {
    name: "Adam Smith",
    role: "Head Chef",
    bio: "Leads service and makes sure the room is fed on time.",
    imageUrl: TEMPLATE7_DEMO_IMAGES.team[3],
    initials: "AS",
  },
];

const FALLBACK_TESTIMONIALS: Template7TestimonialItem[] = [
  {
    id: "t7-testimonial-0",
    name: "Elena Costa",
    role: "Wedding Guest",
    quote:
      "The team handled every course and every guest with the same care. We didn't have to think about a thing.",
    initials: "EC",
    imageUrl: TEMPLATE7_DEMO_IMAGES.testimonials[0],
  },
  {
    id: "t7-testimonial-1",
    name: "Mark Reid",
    role: "Corporate Host",
    quote:
      "Forty guests, a tight schedule and a menu made for the occasion. CaterServ made it look easy.",
    initials: "MR",
    imageUrl: TEMPLATE7_DEMO_IMAGES.testimonials[1],
  },
  {
    id: "t7-testimonial-2",
    name: "Sofia Alves",
    role: "Private Dinner",
    quote:
      "The food was beautiful, plentiful and full of flavour. Our guests are still talking about it.",
    initials: "SA",
    imageUrl: TEMPLATE7_DEMO_IMAGES.testimonials[2],
  },
  {
    id: "t7-testimonial-3",
    name: "Rui Pereira",
    role: "Cocktail Reception",
    quote:
      "From the first tasting to the last plate, everyone was friendly, flexible and precise.",
    initials: "RP",
    imageUrl: TEMPLATE7_DEMO_IMAGES.testimonials[3],
  },
];

function resolveBasePath(siteCtx?: SiteContext): string {
  return siteCtx ? siteCtx.basePath : TEMPLATE7_BASE_PATH;
}

async function resolveBundle(siteCtx?: SiteContext): Promise<UmarellaSiteBundle> {
  const ctx = siteCtx ?? demoContext(TEMPLATE7_BASE_PATH);
  return fetchUmarellaBundle(contextFromSiteContext(ctx));
}

/** Demo routes use the CaterServ assets; live previews only use API images. */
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

function buildNavItems(
  basePath: string,
  siteData: UmarellaSiteResponse,
  capabilities: SiteCapabilities,
  lang: string
): Template7NavItem[] {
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
    const manualItems: Template7NavItem[] = [];
    for (const candidate of candidates) {
      if (!isInternalHrefAllowed(candidate.href, capabilities, basePath)) {
        continue;
      }
      const resolved = siteHref(
        basePath,
        candidate.href,
        TEMPLATE7_PATH_ALIASES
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

  const autoCandidates: Template7NavItem[] = [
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
    ...(capabilities.hasReservations
      ? [
          {
            id: "reserve",
            label: "Reservation",
            href: joinBase(basePath, "/reserve"),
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
  basePath: string,
  siteCtx?: SiteContext
): Template7ChromeData {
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
  const branches: Template7BranchSummary[] = capabilities.visibleBranches.map(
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

  const doormat = buildDoormatFooterData(
    basePath,
    siteData,
    restaurantData,
    bundle.posts.data,
    {
      hasReservations: capabilities.hasReservations,
      hasMenuPage: capabilities.hasMenuPage,
      hasAboutPage: capabilities.hasAboutPage,
      hasEventsPage: capabilities.hasEventsPage,
      hasPrivacyPage: capabilities.hasPrivacyPage,
      hasContactPage: capabilities.hasContactPage,
      hasBlog: capabilities.hasBlog,
      hasGallerySection:
        isHomeSectionEnabled(capabilities, "gallery") &&
        capabilities.hasGalleryImages,
    }
  );

  const footerColumns = [...doormat.topColumns, ...doormat.bottomColumns].map(
    (col) => ({
      title: col.title,
      links: col.items.map((item) => ({ label: item.label, href: item.href })),
    })
  );

  const apiGallery = pickDistinctImages(
    (restaurantData.images ?? [])
      .filter((img) => img.kind !== "COVER")
      .map((img) => ({ url: img.url, alt: img.alt })),
    8,
    restaurantData.name
  );
  const footerGalleryThumbs = siteCtx?.live
    ? apiGallery
    : TEMPLATE7_DEMO_IMAGES.menu.slice(0, 6).map((src, idx) => ({
        src,
        alt: `${restaurantData.name} dish ${idx + 1}`,
      }));

  const reserveHref = capabilities.hasReservations
    ? joinBase(basePath, "/reserve")
    : null;

  const cityLine = [mainBranch.address.postalCode, mainBranch.address.city]
    .filter(Boolean)
    .join(" ");

  const rawTagline =
    pick(footerConfig?.text, lang, "en")?.trim() ||
    summarizeText(restaurantData.description, 130) ||
    restaurantData.name;

  return {
    brandName: restaurantData.name,
    logoUrl:
      siteData.website.theme?.logoUrl?.trim() ||
      restaurantData.logoUrl?.trim() ||
      null,
    basePath,
    homeHref,
    reserveHref,
    reserveLabel: "Book Now",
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
      columns: footerColumns,
      galleryThumbs: footerGalleryThumbs,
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
): Promise<Template7BlogPostCard[]> {
  if (summaries.length === 0) return [];
  const details = await Promise.all(
    summaries.map((summary) => fetchUmarellaPost(reqCtx, summary.slug))
  );

  return summaries.map((summary, idx) => {
    const detail = details[idx];
    const demoCover =
      TEMPLATE7_DEMO_IMAGES.blog[idx % TEMPLATE7_DEMO_IMAGES.blog.length];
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

function buildBlogSidebar(posts: Template7BlogPostCard[]): Template7BlogSidebarData {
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

function buildStatsFromBlocks(
  blocks: UmarellaBlock[],
  useFallback: boolean
): Template7StatItem[] {
  const statsBlock = blocks.find((block) => block.type === "Stats");
  const stats: Template7StatItem[] = Array.isArray(statsBlock?.props.items)
    ? (statsBlock.props.items as { value?: string; label?: string }[])
        .map((item) => ({
          value: item.value?.trim() ?? "",
          label: item.label?.trim() ?? "",
        }))
        .filter((item) => Boolean(item.value && item.label))
    : [];
  if (stats.length > 0) return stats.slice(0, 3);
  return useFallback ? FALLBACK_STATS : [];
}

function buildServices(
  featuresSection:
    | { content: { items?: { title?: Record<string, string>; text?: Record<string, string> }[] } }
    | undefined,
  lang: string,
  useFallback: boolean
): Template7ServiceItem[] {
  const rawItems = featuresSection?.content.items ?? [];
  const mapped: Template7ServiceItem[] = rawItems
    .map((item, idx) => ({
      id: `t7-service-${idx}`,
      title: pick(item.title, lang, "en")?.trim() ?? "",
      text: pick(item.text, lang, "en")?.trim() ?? "",
      icon: SERVICE_ICONS[idx % SERVICE_ICONS.length],
      imageUrl: TEMPLATE7_DEMO_IMAGES.background,
    }))
    .filter((item) => Boolean(item.title));

  if (mapped.length === 0) {
    return useFallback
      ? FALLBACK_SERVICES.map((item, idx) => ({
          id: `t7-service-${idx}`,
          ...item,
          imageUrl: TEMPLATE7_DEMO_IMAGES.background,
        }))
      : [];
  }

  if (!useFallback) return mapped.slice(0, 8);

  const result = [...mapped];
  for (const fallback of FALLBACK_SERVICES) {
    if (result.length >= 8) break;
    if (result.some((item) => item.title === fallback.title)) continue;
    result.push({
      id: `t7-service-${result.length}`,
      ...fallback,
      imageUrl: TEMPLATE7_DEMO_IMAGES.background,
    });
  }
  return result.slice(0, 8);
}

function buildTeamFromBlock(
  block: UmarellaBlock | undefined,
  siteCtx?: SiteContext
): { title: string; members: Template7TeamMember[] } {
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
          TEMPLATE7_DEMO_IMAGES.team[idx % TEMPLATE7_DEMO_IMAGES.team.length]
        ),
        initials: getInitials(name),
      };
    });

  return {
    title:
      typeof block?.props.title === "string" && block.props.title.trim()
        ? block.props.title.trim()
        : "We have experienced chef Team",
    members:
      members.length > 0 ? members : siteCtx?.live ? [] : FALLBACK_TEAM,
  };
}

function buildTestimonialsFromBlock(
  block: UmarellaBlock | undefined,
  city: string,
  siteCtx?: SiteContext
): Template7TestimonialItem[] {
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
        id: `t7-testimonial-${idx}`,
        name,
        role: customRole || (idx === 0 && city ? `${city} Guest` : "Dining Guest"),
        quote: item.quote?.trim() ?? "",
        initials: getInitials(name),
        imageUrl: imageFor(
          siteCtx,
          null,
          TEMPLATE7_DEMO_IMAGES.testimonials[
            idx % TEMPLATE7_DEMO_IMAGES.testimonials.length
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
): Template7MenuCategory[] {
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
        TEMPLATE7_DEMO_IMAGES.menu[
          (groupIdx * 2 + itemIdx) % TEMPLATE7_DEMO_IMAGES.menu.length
        ];
      const offerLabel = item.offer
        ? item.offer.label ||
          (item.offer.kind === "PERCENT"
            ? `${item.offer.value}% Off`
            : "Special Offer")
        : null;

      const row: Template7MenuItemRow = {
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

function buildEventsGallery(
  blocks: UmarellaBlock[],
  restaurant: UmarellaRestaurant,
  siteCtx?: SiteContext
): { categories: string[]; items: Template7EventItem[] } {
  const categories = ["All Events", "Wedding", "Corporate", "Cocktail", "Buffet"];
  const galleryBlock = blocks.find((block) => block.type === "Gallery");
  const carouselBlock = blocks.find((block) => block.type === "Carousel");

  const carouselItems = Array.isArray(carouselBlock?.props.items)
    ? (carouselBlock.props.items as {
        title?: string;
        imageUrl?: string;
      }[])
    : [];

  const rawImages: { imageUrl: string; title: string }[] = [];
  if (Array.isArray(galleryBlock?.props.images)) {
    for (const image of galleryBlock.props.images as {
      imageUrl?: string;
      alt?: string;
    }[]) {
      if (image.imageUrl?.trim()) {
        rawImages.push({
          imageUrl: image.imageUrl.trim(),
          title: image.alt?.trim() || "Celebration",
        });
      }
    }
  }
  for (const item of carouselItems) {
    if (item.imageUrl?.trim()) {
      rawImages.push({
        imageUrl: item.imageUrl.trim(),
        title: item.title?.trim() || "Celebration",
      });
    }
  }
  if (rawImages.length === 0) {
    for (const image of restaurant.images ?? []) {
      if (image.url?.trim()) {
        rawImages.push({ imageUrl: image.url.trim(), title: image.alt });
      }
    }
  }

  const items: Template7EventItem[] = siteCtx?.live
    ? rawImages.slice(0, 8).map((entry, idx) => ({
        id: `t7-event-${idx}`,
        title: entry.title,
        category: categories[idx % (categories.length - 1) + 1],
        imageUrl: entry.imageUrl,
      }))
    : TEMPLATE7_DEMO_IMAGES.events.map((imageUrl, idx) => ({
          id: `t7-event-${idx}`,
          title: ["Wedding", "Corporate", "Cocktail", "Buffet"][
            idx % 4
          ],
          category: ["Wedding", "Corporate", "Cocktail", "Buffet"][idx % 4],
          imageUrl,
        }));

  return { categories, items };
}

const DEMO_EVENT_PRICING: Template7EventPricingPlan[] = [
  {
    title: "Drinks",
    priceMinor: 1800,
    period: "per person",
    features: ["Two hours", "Wine and beer", "Snacks"],
  },
  {
    title: "Dinner",
    priceMinor: 3900,
    period: "per person",
    features: ["Three courses", "Wine included", "Your own waiter"],
    highlighted: true,
  },
  {
    title: "The Whole House",
    priceMinor: null,
    period: "",
    features: ["All seats", "Menu made with you"],
  },
];

export async function getTemplate7HomeData(
  siteCtx?: SiteContext
): Promise<Template7HomeData> {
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

  const chrome = buildChromeFromBundle(bundle, basePath, siteCtx);
  const blogCards = capabilities.hasBlog
    ? await buildBlogCardsFromSummaries(ctx, postsData.data, siteCtx)
    : [];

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
  const featuresSection = findSection("features");
  const eventsBlocks = collectAllBlocks(eventsPage?.blocks ?? []);
  const aboutBlocks = collectAllBlocks(aboutPage?.blocks ?? []);
  const allBlocks = [...eventsBlocks, ...aboutBlocks];

  const reserveHref = capabilities.hasReservations
    ? joinBase(basePath, "/reserve")
    : null;
  const primaryCta: Template7CtaLink | null = reserveHref
    ? { label: "Book Now", href: reserveHref }
    : capabilities.hasContactPage
      ? { label: "Book Now", href: joinBase(basePath, "/contact") }
      : null;
  const secondaryCta: Template7CtaLink | null = capabilities.hasAboutPage
    ? { label: "Know More", href: joinBase(basePath, "/about") }
    : capabilities.hasMenuPage
      ? { label: "Know More", href: joinBase(basePath, "/menu") }
      : null;

  const services = isHomeSectionEnabled(capabilities, "features")
    ? buildServices(featuresSection, lang, !siteCtx?.live)
    : siteCtx?.live
      ? []
      : FALLBACK_SERVICES.map((item, idx) => ({
          id: `t7-service-${idx}`,
          ...item,
        }));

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
    (!siteCtx?.live ? "https://www.youtube.com/embed/DWRcNpR6Kdc" : "");

  const features = (featuresSection?.content.items ?? [])
    .map((item) => pick(item.title, lang, "en")?.trim() ?? "")
    .filter(Boolean);
  const featureList =
    features.length > 0 ? features.slice(0, 4) : FALLBACK_FEATURES;

  const aboutBody =
    pick(aboutSection?.content.body, lang, "en")?.trim() ||
    stripHtml(restaurant.description) ||
    summarizeText(aboutPage?.content, 260);

  const team = buildTeamFromBlock(
    allBlocks.find((block) => block.type === "Team"),
    siteCtx
  );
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
    hasReservations: capabilities.hasReservations,
    hero: {
      eyebrow: `Welcome to ${restaurant.name}`,
      title:
        pick(heroSection?.content.title, lang, "en")?.trim() ||
        "Book Our Team For Your Dream Event",
      brand: restaurant.name,
      body:
        pick(heroSection?.content.subtitle, lang, "en")?.trim() ||
        stripHtml(restaurant.description) ||
        "Full-service catering for weddings, offices and celebrations.",
      imageUrl: imageFor(
        siteCtx,
        heroSection?.content.imageUrl ||
          restaurant.coverUrl ||
          restaurant.images?.[0]?.url,
        TEMPLATE7_DEMO_IMAGES.hero
      ),
      primaryCta,
      secondaryCta,
    },
    about:
      isHomeSectionEnabled(capabilities, "about") && aboutBody
        ? {
            eyebrow: "About Us",
            title:
              pick(aboutSection?.content.title, lang, "en")?.trim() ||
              "Trusted by 200 + satisfied clients",
            body: aboutBody,
            features: featureList,
            imageUrl: imageFor(
              siteCtx,
              aboutSection?.content.imageUrl || restaurant.coverUrl,
              TEMPLATE7_DEMO_IMAGES.about
            ),
            cta: capabilities.hasAboutPage
              ? { label: "About Us", href: joinBase(basePath, "/about") }
              : null,
          }
        : null,
    stats: buildStatsFromBlocks(allBlocks, !siteCtx?.live),
    video: videoEmbedUrl
      ? {
          backgroundImageUrl: imageFor(
            siteCtx,
            restaurant.images?.[2]?.url || restaurant.coverUrl,
            TEMPLATE7_DEMO_IMAGES.fact
          ),
          embedUrl: videoEmbedUrl,
          caption:
            (typeof videoBlock?.props.caption === "string" &&
              videoBlock.props.caption.trim()) ||
            `${restaurant.name} events`,
        }
      : null,
    services,
    events: buildEventsGallery(eventsBlocks, restaurant, siteCtx),
    menu:
      capabilities.hasMenuPage && menuCategories.length > 0
        ? {
            categories: menuCategories,
            href: joinBase(basePath, "/menu"),
          }
        : null,
    team: {
      eyebrow: "Our Team",
      title: team.title,
      members: team.members,
    },
    testimonials: {
      eyebrow: "Testimonial",
      title: "What Our Customers Says!",
      items: testimonials,
    },
    blog:
      capabilities.hasBlog && blogCards.length > 0
        ? {
            eyebrow: "Our Blog",
            title: "Be First Who Read News",
            posts: blogCards.slice(0, 3),
          }
        : null,
    book: {
      eyebrow: "Book Us",
      title: "Where you want Our Services",
      imageUrl: imageFor(
        siteCtx,
        restaurant.coverUrl || restaurant.images?.[0]?.url,
        TEMPLATE7_DEMO_IMAGES.background
      ),
      branches: chrome.footer.branches,
    },
  };
}

export async function getTemplate7ChromeData(
  siteCtx?: SiteContext
): Promise<Template7ChromeData> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  return buildChromeFromBundle(bundle, basePath, siteCtx);
}

export async function getTemplate7MenuPageData(siteCtx?: SiteContext) {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasMenuPage) return null;

  const chrome = buildChromeFromBundle(bundle, basePath, siteCtx);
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
      bundle.restaurant.coverUrl ||
        bundle.restaurant.images?.[0]?.url,
      TEMPLATE7_DEMO_IMAGES.about
    ),
    bannerSubtitle:
      stripHtml(bundle.restaurant.description) || cuisinesSubtitle,
    heading: {
      eyebrow: "Our Menu",
      title:
        pick(menuSection?.content.title, lang, "en")?.trim() ||
        "Most Popular Food in the World",
    },
    bottomCta:
      bundle.capabilities.hasReservations &&
      chrome.reserveHref
        ? { label: "Reserve a table", href: chrome.reserveHref }
        : bundle.capabilities.hasContactPage
          ? { label: "Contact us", href: joinBase(basePath, "/contact") }
          : null,
  };
}

export async function getTemplate7AboutData(
  siteCtx?: SiteContext
): Promise<Template7AboutData | null> {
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

  const chrome = buildChromeFromBundle(bundle, basePath, siteCtx);
  const mainBranch = getMainBranch(restaurantData);
  const lang = mainBranch.defaultLocale || "en";
  const sections = (siteData.website.sections ?? []).filter(
    (section) => section.enabled !== false
  );
  const aboutSection = sections.find(
    (section) => section.id === "about" || section.type === "about"
  );
  const featuresSection = sections.find(
    (section) => section.id === "features" || section.type === "features"
  );
  const blocks = collectAllBlocks([...(aboutPage.blocks ?? []), ...(eventsPage?.blocks ?? [])]);

  const gallery = siteCtx?.live
    ? pickDistinctImages(
        (restaurantData.images ?? []).map((image) => ({
          url: image.url,
          alt: image.alt,
        })),
        6,
        restaurantData.name
      )
    : TEMPLATE7_DEMO_IMAGES.events.slice(0, 6).map((src, idx) => ({
        src,
        alt: `${restaurantData.name} event ${idx + 1}`,
      }));

  return {
    chrome,
    banner: {
      title: aboutPage.title || "About Us",
      subtitle:
        aboutPage.excerpt?.trim() || stripHtml(restaurantData.description),
      imageUrl: imageFor(
        siteCtx,
        aboutPage.coverUrl || restaurantData.coverUrl,
        TEMPLATE7_DEMO_IMAGES.about
      ),
    },
    story: {
      eyebrow: "About Us",
      title:
        pick(aboutSection?.content.title, lang, "en")?.trim() ||
        "Trusted by 200 + satisfied clients",
      excerpt: aboutPage.excerpt?.trim() ?? "",
      contentHtml:
        aboutPage.content?.trim() ||
        (pick(aboutSection?.content.body, lang, "en") ?? ""),
      imageUrl: imageFor(
        siteCtx,
        aboutSection?.content.imageUrl ||
          aboutPage.coverUrl ||
          restaurantData.coverUrl,
        TEMPLATE7_DEMO_IMAGES.about
      ),
    },
    stats: buildStatsFromBlocks(blocks, !siteCtx?.live),
    services: buildServices(featuresSection, lang, !siteCtx?.live),
    team: {
      eyebrow: "Our Team",
      title: buildTeamFromBlock(
        blocks.find((block) => block.type === "Team"),
        siteCtx
      ).title,
      members: buildTeamFromBlock(
        blocks.find((block) => block.type === "Team"),
        siteCtx
      ).members,
    },
    testimonials: {
      eyebrow: "Testimonial",
      title: "What Our Customers Says!",
      items: buildTestimonialsFromBlock(
        blocks.find((block) => block.type === "Testimonials"),
        mainBranch.address.city,
        siteCtx
      ),
    },
    gallery,
    cta:
      capabilities.hasReservations && chrome.reserveHref
        ? { label: "Book Your Event", href: chrome.reserveHref }
        : capabilities.hasContactPage
          ? { label: "Contact Us", href: joinBase(basePath, "/contact") }
          : null,
  };
}

export async function getTemplate7EventsData(
  siteCtx?: SiteContext
): Promise<Template7EventsData | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  const {
    restaurant: restaurantData,
    eventsPage,
    capabilities,
  } = bundle;

  if (!capabilities.hasEventsPage || !eventsPage) return null;

  const chrome = buildChromeFromBundle(bundle, basePath, siteCtx);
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

  const stats = buildStatsFromBlocks(allBlocks, !siteCtx?.live);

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
    TEMPLATE7_DEMO_IMAGES.about
  );
  const roomHeadingText =
    (typeof roomHeading?.props.text === "string" &&
      roomHeading.props.text.trim()) ||
    eventsPage.title ||
    "Private Dining";

  const room: Template7EventsData["room"] = roomBodyHtml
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
              TEMPLATE7_DEMO_IMAGES.events[
                idx % TEMPLATE7_DEMO_IMAGES.events.length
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
    : TEMPLATE7_DEMO_IMAGES.events.map((imageUrl, idx) => ({
        imageUrl,
        caption: ["Wedding", "Corporate", "Cocktail", "Buffet"][idx % 4],
      }));

  const plans: Template7EventPricingPlan[] = Array.isArray(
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
        TEMPLATE7_PATH_ALIASES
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
        "Events",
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
        TEMPLATE7_DEMO_IMAGES.events[0]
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
    stats,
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
          body: "Tell us the date and how many of you.",
          buttonLabel: resolvedBooking.label,
          buttonHref: resolvedBooking.href,
        }
      : null,
  };
}

export async function getTemplate7BlogIndexData(
  siteCtx?: SiteContext
): Promise<Template7BlogIndexData | null> {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasBlog) return null;

  const chrome = buildChromeFromBundle(
    bundle,
    resolveBasePath(siteCtx),
    siteCtx
  );
  const posts = await buildBlogCardsFromSummaries(
    bundle.ctx,
    bundle.posts.data,
    siteCtx
  );

  return {
    chrome,
    banner: {
      title: "Our Blog",
      subtitle: `Stories, seasonal menus, and events from ${bundle.restaurant.name}.`,
      imageUrl:
        posts[0]?.coverUrl ||
        imageFor(
          siteCtx,
          bundle.restaurant.coverUrl ||
            bundle.restaurant.images?.[0]?.url,
          TEMPLATE7_DEMO_IMAGES.blog[0]
        ),
    },
    posts,
    sidebar: buildBlogSidebar(posts),
  };
}

export async function getTemplate7BlogPostData(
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

  const chrome = buildChromeFromBundle(
    bundle,
    resolveBasePath(siteCtx),
    siteCtx
  );
  const currentIndex = allPosts.findIndex((entry) => entry.slug === slug);
  const prevPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;
  const nextPost =
    currentIndex >= 0 && currentIndex < allPosts.length - 1
      ? allPosts[currentIndex + 1]
      : null;

  return {
    chrome,
    bannerImageUrl:
      post.coverUrl?.trim() ||
      imageFor(
        siteCtx,
        bundle.restaurant.coverUrl ||
          bundle.restaurant.images?.[0]?.url,
        TEMPLATE7_DEMO_IMAGES.blog[0]
      ),
    post,
    prevPost,
    nextPost,
    sidebar: buildBlogSidebar(allPosts),
  };
}

export async function getTemplate7ContactData(siteCtx?: SiteContext) {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasContactPage) return null;

  const chrome = buildChromeFromBundle(
    bundle,
    resolveBasePath(siteCtx),
    siteCtx
  );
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
      bundle.restaurant.coverUrl ||
        bundle.restaurant.images?.[0]?.url,
      TEMPLATE7_DEMO_IMAGES.background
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

export async function getTemplate7PrivacyPageData(siteCtx?: SiteContext) {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasPrivacyPage || !bundle.privacyPage) return null;

  const chrome = buildChromeFromBundle(
    bundle,
    resolveBasePath(siteCtx),
    siteCtx
  );
  const { privacyPage, restaurant } = bundle;

  return {
    chrome,
    title: privacyPage.title || "Privacy Policy",
    excerpt: privacyPage.excerpt?.trim() ?? "",
    contentHtml: privacyPage.content ?? "",
    bannerImage: imageFor(
      siteCtx,
      privacyPage.coverUrl || restaurant.coverUrl,
      TEMPLATE7_DEMO_IMAGES.background
    ),
  };
}

export async function getTemplate7ReservePageData(siteCtx?: SiteContext) {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasReservations) return null;

  const initialAvailability =
    await fetchUmarellaAvailability(bundle.ctx);
  if (!initialAvailability) return null;

  const chrome = buildChromeFromBundle(
    bundle,
    resolveBasePath(siteCtx),
    siteCtx
  );
  const { restaurant } = bundle;
  const bannerImage = imageFor(
    siteCtx,
    restaurant.images?.find((image) => image.kind === "COVER")?.url ||
      restaurant.coverUrl ||
      restaurant.images?.[0]?.url,
    TEMPLATE7_DEMO_IMAGES.background
  );

  return { chrome, restaurant, initialAvailability, bannerImage };
}

export async function getTemplate7Metadata(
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
