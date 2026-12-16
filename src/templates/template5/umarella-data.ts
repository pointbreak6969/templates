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
  TEMPLATE5_BASE_PATH,
  TEMPLATE5_PATH_ALIASES,
  type Template5AboutData,
  type Template5BlogIndexData,
  type Template5BlogPostCard,
  type Template5BlogSidebarData,
  type Template5BranchSummary,
  type Template5ChromeData,
  type Template5CtaLink,
  type Template5CustomSectionData,
  type Template5EventPricingPlan,
  type Template5EventsData,
  type Template5HeroSlide,
  type Template5MenuDishItem,
  type Template5MenuTabGroup,
  type Template5NavItem,
  type Template5PillarItem,
  type Template5ServiceCard,
  type Template5StatItem,
  type Template5TeamMember,
  type Template5TestimonialItem,
} from "./data";

function resolveBasePath(siteCtx?: SiteContext): string {
  return siteCtx ? siteCtx.basePath : TEMPLATE5_BASE_PATH;
}

async function resolveBundle(siteCtx?: SiteContext): Promise<UmarellaSiteBundle> {
  const ctx = siteCtx ?? demoContext(TEMPLATE5_BASE_PATH);
  return fetchUmarellaBundle(contextFromSiteContext(ctx));
}

function getRestaurantInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "R";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

function toCtaLink(
  cta: { label: string; href: string } | null
): Template5CtaLink | null {
  return cta ? { label: cta.label, href: cta.href } : null;
}

function buildNavItems(
  basePath: string,
  siteData: UmarellaSiteResponse,
  capabilities: SiteCapabilities,
  lang: string
): Template5NavItem[] {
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
    const manualItems: Template5NavItem[] = [];

    for (const candidate of candidates) {
      if (!isInternalHrefAllowed(candidate.href, capabilities, basePath)) {
        continue;
      }
      const resolved = siteHref(
        basePath,
        candidate.href,
        TEMPLATE5_PATH_ALIASES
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

  const autoCandidates: Template5NavItem[] = [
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
): Template5ChromeData {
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
  const branches: Template5BranchSummary[] = capabilities.visibleBranches.map(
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
        bookable: Boolean(branch.booking.enabled && capabilities.hasReservations),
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

  const footerColumns = [
    ...doormat.topColumns,
    ...doormat.bottomColumns,
  ].map((col) => ({
    title: col.title,
    links: col.items.map((item) => ({ label: item.label, href: item.href })),
  }));

  const cityLine = [mainBranch.address.postalCode, mainBranch.address.city]
    .filter(Boolean)
    .join(" ");

  const footerGalleryThumbs = pickDistinctImages(
    (restaurantData.images ?? [])
      .filter((img) => img.kind !== "COVER")
      .map((img) => ({ url: img.url, alt: img.alt })),
    6,
    restaurantData.name
  );

  const reserveHref = capabilities.hasReservations
    ? joinBase(basePath, "/reserve")
    : null;

  const headerAction: Template5CtaLink | null = reserveHref
    ? { label: "Reserve Table", href: reserveHref }
    : capabilities.hasMenuPage
      ? { label: "View Menu", href: joinBase(basePath, "/menu") }
      : capabilities.hasContactPage
        ? { label: "Contact Us", href: joinBase(basePath, "/contact") }
        : null;

  const rawTagline =
    pick(footerConfig?.text, lang, "en")?.trim() ||
    summarizeText(restaurantData.description, 120) ||
    restaurantData.name;

  return {
    brandName: restaurantData.name,
    logoUrl: siteData.website.theme?.logoUrl?.trim() || restaurantData.logoUrl?.trim() || null,
    basePath,
    homeHref,
    reserveHref,
    reserveLabel: "Reserve Table",
    headerAction,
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
      copyright: `© ${siteData.website.publishedAt?.slice(0, 4) ?? "2026"} ${restaurantData.name}. All rights reserved.`,
    },
  };
}

function buildMenuDishItem(
  item: UmarellaMenuItem,
  showPrices: boolean,
  menuHref: string | null
): Template5MenuDishItem {
  const offerPrice = item.offer
    ? formatMoney(
        {
          amountMinor: item.offer.salePriceMinor,
          currency: item.price.currency,
        },
        "en-GB",
        showPrices
      )
    : "";
  const regularPrice = formatMoney(item.price, "en-GB", showPrices);

  return {
    id: item.id,
    name: item.name,
    description: item.description?.trim() ?? "",
    price: item.offer ? offerPrice : regularPrice,
    originalPrice: item.offer && regularPrice ? regularPrice : null,
    offerLabel: item.offer?.label ?? null,
    imageUrl: item.imageUrl?.trim() || null,
    imageAlt: item.name,
    featured: item.featured,
    soldOut: item.soldOut,
    dietaryTags: (item.dietary ?? []).slice(0, 2).map(formatTagLabel),
    href: menuHref,
  };
}

async function buildBlogCardsFromSummaries(
  reqCtx: UmarellaRequestContext,
  summaries: UmarellaPostSummary[]
): Promise<Template5BlogPostCard[]> {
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

function buildBlogSidebar(
  posts: Template5BlogPostCard[]
): Template5BlogSidebarData {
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

function buildTestimonialsFromBlock(
  block: UmarellaBlock | undefined,
  city: string,
  images: UmarellaRestaurant["images"]
): Template5TestimonialItem[] {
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
        id: `t5-testimonial-${idx}`,
        name,
        role: customRole || fallbackRole,
        quote: item.quote?.trim() ?? "",
        initials: getRestaurantInitials(name),
        imageUrl: images?.[idx]?.url?.trim() || null,
      };
    });
}

function buildTeamFromBlock(block: UmarellaBlock | undefined): {
  title: string;
  members: Template5TeamMember[];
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
        : "Our Culinary Team",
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

function buildBottomCta(
  basePath: string,
  restaurantName: string,
  capabilities: SiteCapabilities,
  options?: { excludeMenu?: boolean }
): Template5CtaLink | null {
  if (capabilities.hasReservations) {
    return {
      label: `Book a Table at ${restaurantName}`,
      href: joinBase(basePath, "/reserve"),
    };
  }
  if (!options?.excludeMenu && capabilities.hasMenuPage) {
    return {
      label: "Explore Our Menu",
      href: joinBase(basePath, "/menu"),
    };
  }
  if (capabilities.hasContactPage) {
    return {
      label: "Contact Us",
      href: joinBase(basePath, "/contact"),
    };
  }
  return null;
}

export interface Template5HomeData {
  chrome: Template5ChromeData;
  restaurant: UmarellaRestaurant;
  hasReservations: boolean;
  initialAvailability: UmarellaAvailabilityResponse | null;
  heroSlides: Template5HeroSlide[];
  aboutHighlights: {
    eyebrow: string;
    title: string;
    body: string;
    pillars: Template5PillarItem[];
    imageUrl: string;
    imageAlt: string;
  } | null;
  menuShowcase: {
    eyebrow: string;
    title: string;
    backgroundImageUrl: string;
    tabs: Template5MenuTabGroup[];
    menuHref: string | null;
  } | null;
  storySplit: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
    imageUrl: string;
    imageAlt: string;
    cta: Template5CtaLink | null;
  } | null;
  bookingBanner: {
    eyebrow: string;
    title: string;
    backgroundImageUrl: string;
    reserveHref: string;
  } | null;
  services: {
    eyebrow: string;
    title: string;
    items: Template5ServiceCard[];
  } | null;
  newsletterBanner: {
    eyebrow: string;
    title: string;
    body: string;
    backgroundImageUrl: string;
  } | null;
  customSections: Template5CustomSectionData[];
  blogSection: {
    eyebrow: string;
    title: string;
    posts: Template5BlogPostCard[];
  } | null;
}

export async function getTemplate5HomeData(
  siteCtx?: SiteContext
): Promise<Template5HomeData> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  const {
    ctx,
    site: siteData,
    restaurant,
    menus: menusData,
    posts: postsData,
    aboutPage,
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
    8,
    restaurant.name
  );

  const cuisinesLabel = (restaurant.cuisines ?? [])
    .slice(0, 3)
    .map(formatTagLabel)
    .join(" · ");

  const heroDefaultCta = capabilities.hasReservations
    ? { label: "Reservation", href: joinBase(basePath, "/reserve") }
    : capabilities.hasMenuPage
      ? { label: "View Menu", href: joinBase(basePath, "/menu") }
      : capabilities.hasContactPage
        ? { label: "Contact Us", href: joinBase(basePath, "/contact") }
        : null;

  const heroSafeCta = heroSection?.content.buttonHref
    ? toCtaLink(
        resolveSafeCta(
          basePath,
          heroSection.content.buttonHref,
          pick(heroSection.content.buttonLabel, lang, "en"),
          capabilities,
          TEMPLATE5_PATH_ALIASES,
          heroDefaultCta
        )
      )
    : heroDefaultCta;

  const slide1ImageUrl =
    heroSection?.content.imageUrl?.trim() ||
    restaurant.coverUrl?.trim() ||
    distinctGallery[0]?.src ||
    "";

  const heroSlides: Template5HeroSlide[] = [
    {
      id: "hero-1",
      eyebrow:
        cuisinesLabel ||
        [formatTagLabel(restaurant.type), mainBranch.address.city]
          .filter(Boolean)
          .join(" · ") ||
        "Discover Your Taste",
      title: pick(heroSection?.content.title, lang, "en") ?? restaurant.name,
      subtitle:
        pick(heroSection?.content.subtitle, lang, "en") ??
        summarizeText(restaurant.description, 175),
      imageUrl: slide1ImageUrl,
      imageAlt: distinctGallery[0]?.alt ?? restaurant.name,
      cta: heroSafeCta,
    },
  ];

  const secondImage =
    distinctGallery.find((img) => img.src !== slide1ImageUrl) ?? null;
  if (secondImage) {
    heroSlides.push({
      id: "hero-2",
      eyebrow:
        [restaurant.name, mainBranch.address.city].filter(Boolean).join(" · ") ||
        "Seasonal Dining",
      title:
        cuisinesLabel
          ? `${cuisinesLabel} Crafted Fresh`
          : `Experience ${restaurant.name}`,
      subtitle:
        summarizeText(restaurant.description, 175) ||
        "Thoughtfully prepared dishes served in a warm setting.",
      imageUrl: secondImage.src,
      imageAlt: secondImage.alt,
      cta: heroSafeCta,
    });
  }

  // Section 2: About Highlights (2x2 icon grid + right image, inspired by allfood-master about-low-area)
  const rawFeatures = (featuresSection?.content.items ?? [])
    .map((item) => ({
      title: pick(item.title, lang, "en")?.trim() ?? "",
      text: pick(item.text, lang, "en")?.trim() ?? "",
    }))
    .filter((item) => Boolean(item.title || item.text));

  const fallbackHighlights: string[] = [];
  if (restaurant.cuisines.length > 0) {
    fallbackHighlights.push(
      `${restaurant.cuisines.slice(0, 3).map(formatTagLabel).join(", ")} cuisine`
    );
  }
  if (restaurant.dietaryOptions.length > 0) {
    fallbackHighlights.push(
      `${restaurant.dietaryOptions.slice(0, 3).map(formatTagLabel).join(", ")} options`
    );
  }
  if (restaurant.facilities.length > 0) {
    fallbackHighlights.push(
      restaurant.facilities.slice(0, 2).map(formatTagLabel).join(" & ")
    );
  }
  const branchHours = formatBranchHours(mainBranch);
  if (branchHours[0]) {
    fallbackHighlights.push(`${branchHours[0].label}: ${branchHours[0].value}`);
  }

  const iconOrder: Template5PillarItem["icon"][] = [
    "utensils",
    "chef",
    "sparkles",
    "clock",
  ];
  const pillars: Template5PillarItem[] =
    rawFeatures.length > 0
      ? rawFeatures.slice(0, 4).map((item, idx) => ({
          id: `pillar-${idx}`,
          icon: iconOrder[idx % iconOrder.length],
          text: item.text || item.title,
        }))
      : fallbackHighlights.slice(0, 4).map((text, idx) => ({
          id: `pillar-${idx}`,
          icon: iconOrder[idx % iconOrder.length],
          text,
        }));

  const aboutBody =
    pick(aboutSection?.content.body, lang, "en")?.trim() ||
    stripHtml(restaurant.description) ||
    "";
  const aboutHighlights: Template5HomeData["aboutHighlights"] =
    isHomeSectionEnabled(capabilities, "about") &&
    (aboutBody || pillars.length > 0)
      ? {
          eyebrow:
            pick(aboutSection?.content.subtitle, lang, "en") ??
            "Discover Your Taste",
          title:
            pick(aboutSection?.content.title, lang, "en") ??
            `Welcome to ${restaurant.name}`,
          body: aboutBody,
          pillars,
          imageUrl:
            aboutSection?.content.imageUrl?.trim() ||
            distinctGallery[1]?.src ||
            restaurant.coverUrl?.trim() ||
            "",
          imageAlt: distinctGallery[1]?.alt ?? restaurant.name,
        }
      : null;

  // Section 3: Tabbed Offered Menu Mosaic
  const menuHref = capabilities.hasMenuPage
    ? joinBase(basePath, "/menu")
    : null;
  let menuShowcase: Template5HomeData["menuShowcase"] = null;

  if (isHomeSectionEnabled(capabilities, "menu") && capabilities.hasMenuItems) {
    const mainDishes = menusData.menus.filter(
      (item) => item.branchId === mainBranch.id
    );
    const pool = mainDishes.length > 0 ? mainDishes : menusData.menus;
    const grouped = groupMenuItems(pool);

    const tabs: Template5MenuTabGroup[] = [];
    const featuredItems = pool.filter((item) => item.featured && !item.soldOut);
    if (featuredItems.length > 0) {
      tabs.push({
        id: "tab-special",
        title: "Special",
        dishes: featuredItems
          .slice(0, 4)
          .map((item) =>
            buildMenuDishItem(item, capabilities.showPrices, menuHref)
          ),
      });
    }

    for (const group of grouped.slice(0, 4)) {
      if (group.items.length === 0) continue;
      tabs.push({
        id: `tab-${group.id}`,
        title: group.title,
        dishes: group.items
          .slice(0, 4)
          .map((item) =>
            buildMenuDishItem(item, capabilities.showPrices, menuHref)
          ),
      });
    }

    if (tabs.length > 0) {
      menuShowcase = {
        eyebrow:
          pick(menuSection?.content.subtitle, lang, "en") ?? "Our Offered Menu",
        title:
          pick(menuSection?.content.title, lang, "en") ??
          "Signature Dishes & Seasonal Courses",
        backgroundImageUrl:
          distinctGallery[2]?.src || restaurant.coverUrl?.trim() || "",
        tabs: tabs.slice(0, 4),
        menuHref,
      };
    }
  }

  // Section 4: About-2 Story Split (left image, right copy + Learn More)
  const aboutPageText =
    aboutPage?.excerpt?.trim() || stripHtml(aboutPage?.content);
  const storyParagraphs = (aboutPageText || aboutBody)
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 2);

  const storyCta = capabilities.hasAboutPage
    ? { label: "Learn More", href: joinBase(basePath, "/about") }
    : capabilities.hasEventsPage
      ? { label: "Private Events", href: joinBase(basePath, "/private-events") }
      : capabilities.hasMenuPage
        ? { label: "Explore Menu", href: joinBase(basePath, "/menu") }
        : null;

  const storyImageUrl =
    aboutPage?.coverUrl?.trim() ||
    distinctGallery[3]?.src ||
    distinctGallery[0]?.src ||
    restaurant.coverUrl?.trim() ||
    "";

  const storySplit: Template5HomeData["storySplit"] =
    storyParagraphs.length > 0 && storyImageUrl
      ? {
          eyebrow: aboutPage?.title || "About Our Restaurant",
          title:
            pick(aboutSection?.content.title, lang, "en") ??
            `Crafted with Care at ${restaurant.name}`,
          paragraphs: storyParagraphs,
          imageUrl: storyImageUrl,
          imageAlt: restaurant.name,
          cta: storyCta,
        }
      : null;

  // Section 5: Inline "Book A Table" Strip (capability-gated)
  const bookingBanner: Template5HomeData["bookingBanner"] =
    capabilities.hasReservations
      ? {
          eyebrow: restaurant.name,
          title: "Book A Table",
          backgroundImageUrl:
            distinctGallery[4]?.src ||
            restaurant.coverUrl?.trim() ||
            "",
          reserveHref: joinBase(basePath, "/reserve"),
        }
      : null;

  // Section 6: Our Best Services (3-card grid)
  const services: Template5HomeData["services"] =
    isHomeSectionEnabled(capabilities, "features") && rawFeatures.length > 0
      ? {
          eyebrow:
            pick(featuresSection?.content.subtitle, lang, "en") ??
            "Services We Offer",
          title:
            pick(featuresSection?.content.title, lang, "en") ??
            "Our Best Services",
          items: rawFeatures.slice(0, 3).map((item, idx) => ({
            id: `service-${idx}`,
            icon: idx === 0 ? "chef" : idx === 1 ? "utensils" : "sparkles",
            title: item.title || restaurant.name,
            text: item.text,
            highlighted: idx === 1,
          })),
        }
      : null;

  // Section 7: Newsletter / Updates Banner
  const newsletterBanner: Template5HomeData["newsletterBanner"] = {
    eyebrow: "Stay Updated",
    title: `Seasonal Menus & Events from ${restaurant.name}`,
    body:
      summarizeText(restaurant.description, 150) ||
      "Join our list for seasonal menu releases, chef tastings, and private dining dates.",
    backgroundImageUrl:
      distinctGallery[5]?.src ||
      distinctGallery[2]?.src ||
      restaurant.coverUrl?.trim() ||
      "",
  };

  // Optional custom CMS sections
  const customSections: Template5CustomSectionData[] = customSectionsRaw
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
              TEMPLATE5_PATH_ALIASES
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

  // Section 8: Recent Blog News
  const blogSection: Template5HomeData["blogSection"] =
    capabilities.hasBlog && blogCards.length > 0
      ? {
          eyebrow: "Our New Blog News",
          title: "Our Recent News",
          posts: blogCards.slice(0, 3),
        }
      : null;

  return {
    chrome,
    restaurant,
    hasReservations: capabilities.hasReservations,
    initialAvailability,
    heroSlides,
    aboutHighlights,
    menuShowcase,
    storySplit,
    bookingBanner,
    services,
    newsletterBanner,
    customSections,
    blogSection,
  };
}

export async function getTemplate5ChromeData(
  siteCtx?: SiteContext
): Promise<Template5ChromeData> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  return buildChromeFromBundle(bundle, basePath);
}

export async function getTemplate5MenuPageData(siteCtx?: SiteContext): Promise<{
  chrome: Template5ChromeData;
  restaurant: UmarellaRestaurant;
  menus: UmarellaMenuItem[];
  bannerImage: string;
  bannerSubtitle: string;
  heading: { eyebrow: string; title: string };
  bottomCta: Template5CtaLink | null;
} | null> {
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
    bannerImage:
      bundle.restaurant.coverUrl?.trim() ||
      bundle.restaurant.images?.[0]?.url?.trim() ||
      "",
    bannerSubtitle:
      stripHtml(bundle.restaurant.description) || cuisinesSubtitle,
    heading: {
      eyebrow:
        pick(menuSection?.content.subtitle, lang, "en") ?? "Our Offered Menu",
      title: pick(menuSection?.content.title, lang, "en") ?? "Menu",
    },
    bottomCta: buildBottomCta(
      basePath,
      bundle.restaurant.name,
      bundle.capabilities,
      { excludeMenu: true }
    ),
  };
}

export async function getTemplate5AboutData(
  siteCtx?: SiteContext
): Promise<Template5AboutData | null> {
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
  const stats: Template5StatItem[] = Array.isArray(statsBlock?.props.items)
    ? (statsBlock.props.items as { value?: string; label?: string }[])
        .map((item) => ({
          value: item.value?.trim() ?? "",
          label: item.label?.trim() ?? "",
        }))
        .filter((item) => Boolean(item.value && item.label))
    : [];

  const pillars: Template5ServiceCard[] = isHomeSectionEnabled(
    capabilities,
    "features"
  )
    ? (featuresSection?.content.items ?? [])
        .map((item, idx) => ({
          id: `about-pillar-${idx}`,
          icon: (idx === 0
            ? "chef"
            : idx === 1
              ? "utensils"
              : "sparkles") as Template5ServiceCard["icon"],
          title: pick(item.title, lang, "en")?.trim() ?? "",
          text: pick(item.text, lang, "en")?.trim() ?? "",
          highlighted: idx === 1,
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
      title: aboutPage.title || "About Us",
      subtitle:
        aboutPage.excerpt?.trim() || stripHtml(restaurantData.description),
      imageUrl:
        aboutPage.coverUrl?.trim() ||
        restaurantData.images?.[0]?.url?.trim() ||
        restaurantData.coverUrl?.trim() ||
        "",
    },
    story: {
      eyebrow: aboutPage.title || "About Our Restaurant",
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
        restaurantData.images?.[1]?.url?.trim() ||
        restaurantData.coverUrl?.trim() ||
        "",
      stats,
    },
    pillars: {
      eyebrow:
        pick(featuresSection?.content.subtitle, lang, "en") ??
        "Services We Offer",
      title:
        pick(featuresSection?.content.title, lang, "en") ??
        "Our Best Services",
      items: pillars,
    },
    team: {
      eyebrow: "Culinary Team",
      title: team.title,
      members: team.members,
    },
    testimonials: {
      eyebrow: "Guest Voices",
      title: "What Our Guests Say",
      items: testimonials,
    },
    cta: buildBottomCta(basePath, restaurantData.name, capabilities),
  };
}

export async function getTemplate5ReservePageData(
  siteCtx?: SiteContext
): Promise<{
  chrome: Template5ChromeData;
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
    restaurant.coverUrl?.trim() ||
    restaurant.images?.[0]?.url?.trim() ||
    "";

  return {
    chrome,
    restaurant,
    initialAvailability,
    bannerImage,
  };
}

export async function getTemplate5BlogIndexData(
  siteCtx?: SiteContext
): Promise<Template5BlogIndexData | null> {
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
      title: "Journal & News",
      subtitle: `Stories, seasonal updates, and notes from ${bundle.restaurant.name}.`,
      imageUrl:
        posts[0]?.coverUrl ||
        bundle.restaurant.coverUrl?.trim() ||
        bundle.restaurant.images?.[0]?.url?.trim() ||
        "",
    },
    posts,
    sidebar: buildBlogSidebar(posts),
  };
}

export async function getTemplate5BlogPostData(
  slug: string,
  siteCtx?: SiteContext
) {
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
      bundle.restaurant.coverUrl?.trim() ||
      bundle.restaurant.images?.[0]?.url?.trim() ||
      "",
    post,
    prevPost,
    nextPost,
    sidebar: buildBlogSidebar(allPosts),
  };
}

export async function getTemplate5EventsData(
  siteCtx?: SiteContext
): Promise<Template5EventsData | null> {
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

  const stats: Template5StatItem[] = Array.isArray(statsBlock?.props.items)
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

  const room: Template5EventsData["room"] =
    roomBodyHtml || roomImageUrl
      ? {
          eyebrow: roomHeadingText,
          title: eventsPage.excerpt?.trim() || roomHeadingText,
          bodyHtml: roomBodyHtml,
          imageUrl: roomImageUrl,
        }
      : null;

  let foodToShare: Template5EventsData["foodToShare"] = null;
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
            TEMPLATE5_PATH_ALIASES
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
              restaurantData.images?.[idx]?.url?.trim() ||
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

  const plans: Template5EventPricingPlan[] = Array.isArray(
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
        TEMPLATE5_PATH_ALIASES
      )
    : null;

  let bookingBanner: Template5EventsData["bookingBanner"] = null;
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
      title: fallbackCta.label,
      body: "",
      buttonLabel: fallbackCta.label,
      buttonHref: fallbackCta.href,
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

export async function getTemplate5ContactData(siteCtx?: SiteContext) {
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
    bannerImage:
      bundle.restaurant.coverUrl?.trim() ||
      bundle.restaurant.images?.[0]?.url?.trim() ||
      "",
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

export async function getTemplate5PrivacyPageData(siteCtx?: SiteContext) {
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

export async function getTemplate5Metadata(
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
