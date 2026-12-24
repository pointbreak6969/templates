import type { Metadata } from "next";
import { demoContext, joinBase, type SiteContext } from "@/shared/site-context";
import {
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
  fetchUmarellaPosts,
  fetchUmarellaRestaurant,
  type UmarellaSiteBundle,
} from "@/shared/umarella-client";
import {
  buildDoormatFooterData,
  collectAllBlocks,
  collectTestimonials,
  formatBranchHours,
  formatMoney,
  formatTagLabel,
  getMainBranch,
  pick,
  resolveWebsiteSeo,
  siteHref,
  stripHtml,
} from "@/shared/umarella-helpers";
import { buildRestaurantFooterData } from "@/shared/restaurant-footer";
import type {
  UmarellaBlock,
  UmarellaMenuItem,
  UmarellaNavItem,
  UmarellaPageDetail,
  UmarellaPostsResponse,
  UmarellaRestaurant,
  UmarellaSiteResponse,
} from "@/shared/umarella-types";
import type {
  Template2AboutPageData,
  Template2AboutSectionData,
  Template2BlogPageData,
  Template2BlogPostPageData,
  Template2ChromeData,
  Template2CustomSectionItem,
  Template2EventPackage,
  Template2EventsPageData,
  Template2EventSpaceCard,
  Template2GalleryData,
  Template2GalleryItem,
  Template2HeroDish,
  Template2HomeData,
  Template2MenuBranch,
  Template2MenuCardItem,
  Template2MenuCategoryKey,
  Template2MenuCategorySection,
  Template2MenuPageData,
  Template2NavItem,
  Template2PopularDish,
  Template2PopularDishesData,
  Template2ReservePageData,
} from "./data";

export const TEMPLATE2_BASE_PATH = "/templates/template2";
export const TEMPLATE2_PATH_ALIASES: Record<string, string> = {
  "/book": "/reserve",
};

const TEMPLATE2_DEMO_DISH_IMAGES: Record<string, string> = {
  "greek salad": "/template2/dish-greek-salad.jpg",
  "charred octopus": "/template2/dish-charred-octopus.jpg",
  "chorizo flambé": "/template2/dish-chorizo-flambe.jpg",
  "bread, butter and olives": "/template2/gallery-bread.jpg",
  "ribeye 300g": "/template2/dish-ribeye.jpg",
  "mushroom risotto": "/template2/dish-mushroom-risotto.jpg",
};

const TEMPLATE2_DEMO_GALLERY: { src: string; alt: string; aspect: Template2GalleryItem["aspect"] }[] = [
  { src: "/template2/gallery-table.jpg", alt: "A table set for dinner", aspect: "landscape" },
  { src: "/template2/gallery-plating.jpg", alt: "Finishing at the pass", aspect: "landscape" },
  { src: "/template2/gallery-bar.jpg", alt: "Wine and cocktails at the bar", aspect: "landscape" },
  { src: "/template2/gallery-corner.jpg", alt: "The corner banquette", aspect: "landscape" },
  { src: "/template2/gallery-bread.jpg", alt: "Wood-fired sourdough and olives", aspect: "landscape" },
  { src: "/template2/sunday-lunch.jpg", alt: "Sunday lunch at the table", aspect: "landscape" },
  { src: "/template2/about-hearth.jpg", alt: "The chef at the charcoal grill", aspect: "portrait" },
  { src: "/template2/hero-dining.jpg", alt: "The dining room before service", aspect: "landscape" },
];

function resolveBasePath(siteCtx: SiteContext = demoContext(TEMPLATE2_BASE_PATH)): string {
  return siteCtx?.basePath ?? TEMPLATE2_BASE_PATH;
}

async function resolveBundle(
  siteCtx: SiteContext = demoContext(TEMPLATE2_BASE_PATH)
): Promise<UmarellaSiteBundle> {
  return fetchUmarellaBundle(contextFromSiteContext(siteCtx));
}

/* ------------------------------------------------------------------ chrome */

function buildNavItems(
  basePath: string,
  siteData: UmarellaSiteResponse,
  capabilities: SiteCapabilities,
  lang: string
): Template2NavItem[] {
  const seen = new Set<string>();
  const navItems: Template2NavItem[] = [];

  const push = (
    id: string,
    label: string | undefined,
    href: string | undefined
  ) => {
    if (!href || !label) return;
    if (!isInternalHrefAllowed(href, capabilities, basePath)) return;
    const resolved = siteHref(basePath, href, TEMPLATE2_PATH_ALIASES);
    if (!resolved || seen.has(resolved)) return;
    seen.add(resolved);
    navItems.push({ id, label, href: resolved });
  };

  const headerConfig = siteData.website.navigation?.header;
  const manualItems =
    headerConfig?.mode === "MANUAL" && Array.isArray(headerConfig.items)
      ? headerConfig.items
      : null;

  if (manualItems && manualItems.length > 0) {
    const visit = (item: UmarellaNavItem) => {
      const label =
        item.href === "/about"
          ? "About Us"
          : pick(item.label, lang, "en")?.trim();
      push(`nav-${navItems.length}`, label, item.href);
      for (const child of item.children ?? []) {
        const childLabel =
          child.href === "/about"
            ? "About Us"
            : pick(child.label, lang, "en")?.trim();
        push(`nav-${navItems.length}`, childLabel, child.href);
      }
    };
    for (const item of manualItems) visit(item);
  }

  if (navItems.length === 0) {
    push("nav-home", "Home", "/");
    if (capabilities.hasMenuPage) push("nav-menu", "Menu", "/menu");
    if (capabilities.hasAboutPage) push("nav-about", "About Us", "/about");
    if (capabilities.hasEventsPage) {
      push("nav-events", "Private Events", "/private-events");
    }
    if (capabilities.hasBlog) push("nav-blog", "Journal", "/blog");
    if (capabilities.hasContactPage) push("nav-contact", "Contact", "/contact");
  }

  if (
    capabilities.hasReservations &&
    siteData.website.navigation?.ctas?.book !== false
  ) {
    push("nav-reservations", "Reservations", "/reserve");
  }

  if (
    capabilities.hasContactPage &&
    siteData.website.navigation?.ctas?.contact !== false
  ) {
    push("nav-contact", "Contact", "/contact");
  }

  return navItems;
}

function buildChromeFromBundle(
  bundle: UmarellaSiteBundle,
  basePath: string
): Template2ChromeData {
  const { site: siteData, restaurant, posts, capabilities } = bundle;
  const mainBranch = getMainBranch(restaurant);
  const lang = mainBranch.defaultLocale || "en";
  const homeHref = joinBase(basePath, "/");

  const footerConfig = siteData.website.navigation?.footer;
  const columns =
    footerConfig?.columns
      ?.map((col) => ({
        title: pick(col.title, lang, "en")?.trim() || "Links",
        links: (col.links ?? [])
          .map((link) => {
            if (!isInternalHrefAllowed(link.href, capabilities, basePath)) {
              return null;
            }
            const resolved = siteHref(
              basePath,
              link.href,
              TEMPLATE2_PATH_ALIASES
            );
            if (!resolved) return null;
            return {
              label:
                link.href === "/about"
                  ? "About Us"
                  : (pick(link.label, lang, "en")?.trim() ?? link.href),
              href: resolved,
            };
          })
          .filter(
            (link): link is { label: string; href: string } => Boolean(link)
          ),
      }))
      .filter((col) => col.links.length > 0) ?? [];

  const socialLabels: Record<string, string> = {
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
    tripadvisor: "Tripadvisor",
  };
  const socials =
    footerConfig?.showSocials === false
      ? []
      : Object.entries(restaurant.socials ?? {})
        .filter(([, url]) => Boolean(url && /^https:/i.test(url)))
        .map(([key, url]) => ({
          label: socialLabels[key] ?? key,
          href: url as string,
        }));

  return {
    basePath,
    brandName: restaurant.name,
    logoUrl:
      siteData.website.theme?.logoUrl?.trim() ||
      restaurant.logoUrl?.trim() ||
      null,
    homeHref,
    menuHref: capabilities.hasMenuPage ? joinBase(basePath, "/menu") : null,
    aboutHref: capabilities.hasAboutPage ? joinBase(basePath, "/about") : null,
    eventsHref: capabilities.hasEventsPage
      ? joinBase(basePath, "/private-events")
      : null,
    blogHref: capabilities.hasBlog ? joinBase(basePath, "/blog") : null,
    contactHref: capabilities.hasContactPage
      ? joinBase(basePath, "/contact")
      : null,
    privacyHref: capabilities.hasPrivacyPage
      ? joinBase(basePath, "/privacy")
      : null,
    reserveHref: capabilities.hasReservations
      ? joinBase(basePath, "/reserve")
      : null,
    reserveLabel: "Reserve a table",
    showPrices: capabilities.showPrices,
    navItems: buildNavItems(basePath, siteData, capabilities, lang),
    doormatFooter: buildDoormatFooterData(
      basePath,
      siteData,
      restaurant,
      posts.data,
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
    ),
    restaurantFooter: buildRestaurantFooterData({
      basePath,
      siteData,
      restaurant,
      posts: posts.data,
      capabilities,
      hasGallerySection:
        isHomeSectionEnabled(capabilities, "gallery") &&
        capabilities.hasGalleryImages,
    }),
    footer: {
      tagline:
        pick(footerConfig?.text, lang, "en")?.trim() ||
        stripHtml(restaurant.description),
      hours: formatBranchHours(mainBranch),
      location: mainBranch
        ? {
          branchName: mainBranch.name || restaurant.name,
          addressLine1: mainBranch.address.line1,
          addressLine2: mainBranch.address.line2,
          cityLine: [mainBranch.address.postalCode, mainBranch.address.city]
            .filter(Boolean)
            .join(" "),
          phone: mainBranch.phone,
          email: mainBranch.email,
        }
        : null,
      columns,
      socials,
      cuisines: (restaurant.cuisines ?? []).map(formatTagLabel),
    },
  };
}

function sectionEyebrow(
  restaurant: UmarellaRestaurant,
  city: string | undefined
): string {
  const cuisines = (restaurant.cuisines ?? [])
    .slice(0, 2)
    .map(formatTagLabel)
    .join(" · ");
  return [city?.trim(), cuisines].filter(Boolean).join(" · ") || restaurant.name;
}

function findStatsItem(
  eventsPage: UmarellaPageDetail | null,
  matcher: (label: string) => boolean
): { value: string; label: string } | null {
  if (!eventsPage) return null;
  const block = collectAllBlocks(eventsPage.blocks ?? []).find(
    (b) => b.type === "Stats"
  );
  const items = Array.isArray(block?.props.items)
    ? (block.props.items as { value?: string; label?: string }[])
    : [];
  const match = items.find(
    (item) =>
      typeof item.label === "string" &&
      typeof item.value === "string" &&
      matcher(item.label.toLowerCase()) &&
      item.value.trim()
  );
  if (!match?.value || !match.label) return null;
  return { value: match.value, label: match.label };
}

function formatItemPrice(
  item: UmarellaMenuItem,
  showPrices: boolean
): { active: string; original: string | null } {
  const active = item.offer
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
    item.offer && showPrices
      ? formatMoney(item.price, "en-GB", showPrices)
      : null;
  return { active, original };
}

function itemBadge(
  item: UmarellaMenuItem
): Template2MenuCardItem["badge"] {
  if (item.soldOut) return { label: "Sold out", tone: "soldOut" };
  if (item.offer) return { label: item.offer.label ?? "Offer", tone: "offer" };
  if (item.spiceLevel >= 2) return { label: "Hot", tone: "hot" };
  if ((item.dietary ?? []).includes("vegan")) {
    return { label: "Vegan", tone: "vegan" };
  }
  if ((item.dietary ?? []).includes("vegetarian")) {
    return { label: "Vegetarian", tone: "vegan" };
  }
  return null;
}

/* -------------------------------------------------------------------- home */

export async function getTemplate2HomeData(
  siteCtx: SiteContext = demoContext(TEMPLATE2_BASE_PATH)
): Promise<Template2HomeData> {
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
  const eyebrow = sectionEyebrow(restaurant, mainBranch.address.city);
  const description = stripHtml(restaurant.description);

  const enabledSections = (siteData.website.sections ?? []).filter(
    (s) => s.enabled !== false
  );
  const findSection = (idOrType: string) =>
    enabledSections.find((s) => s.id === idOrType || s.type === idOrType);

  const heroSection = findSection("hero");
  const aboutSection = findSection("about");
  const menuSection = findSection("menu");
  const gallerySection = findSection("gallery");

  const mainBranchMenu = menusData.menus.filter(
    (item) => item.branchId === mainBranch.id
  );
  const menuPool = mainBranchMenu.length > 0 ? mainBranchMenu : menusData.menus;
  const availablePool = menuPool.filter((item) => !item.soldOut);

  /* Hero dish collage: only dishOfDay & featured items (up to 3). */
  const featuredItems = availablePool.filter(
    (item) => item.dishOfDay || item.featured
  );
  const prioritized = [
    ...featuredItems.filter((item) => item.dishOfDay),
    ...featuredItems.filter((item) => !item.dishOfDay && item.featured),
  ];

  const dishes: Template2HeroDish[] = [];
  const seenImages = new Set<string>();
  for (const item of prioritized) {
    const imageUrl =
      item.imageUrl?.trim() || item.group?.imageUrl?.trim() || "";
    if (imageUrl && seenImages.has(imageUrl)) continue;
    if (imageUrl) seenImages.add(imageUrl);
    const { active } = formatItemPrice(item, capabilities.showPrices);
    const categoryKey = classifyMenuCategory(item.kind, item.group?.name);
    const tag: Template2HeroDish["tag"] =
      item.spiceLevel >= 2
        ? { label: "Hot", tone: "hot" }
        : (item.dietary ?? []).includes("vegan")
          ? { label: "Vegan", tone: "vegan" }
          : (item.dietary ?? []).includes("vegetarian")
            ? { label: "Vegetarian", tone: "vegan" }
            : null;
    dishes.push({
      id: item.id,
      name: item.name,
      description: item.description?.trim() ?? "",
      price: active,
      badgeText:
        item.offer?.label ??
        (item.dishOfDay ? "Dish of the day" : active),
      imageUrl,
      alt: item.name,
      tag,
      categoryKey,
    });
    if (dishes.length === 3) break;
  }

  const isDemo = !siteCtx?.live;
  const heroSrc = isDemo
    ? "/template2/hero-dining.jpg"
    : heroSection?.content.imageUrl?.trim() ||
      restaurant.coverUrl?.trim() ||
      dishes[0]?.imageUrl ||
      "";
  const heroAlt = isDemo
    ? `${restaurant.name} dining room and open charcoal hearth`
    : restaurant.images?.find((img) => img.url === heroSrc)?.alt ||
      `${restaurant.name} dining room`;

  const heroCtaHref = heroSection?.content.buttonHref;
  const heroCta = heroCtaHref
    ? resolveSafeCta(
      basePath,
      heroCtaHref,
      pick(heroSection?.content.buttonLabel, lang, "en") ??
      (capabilities.hasMenuPage ? "See the menu" : undefined),
      capabilities,
      TEMPLATE2_PATH_ALIASES
    )
    : null;
  const primaryCta =
    heroCta ??
    (capabilities.hasMenuPage
      ? { label: "See the menu", href: joinBase(basePath, "/menu") }
      : capabilities.hasContactPage
        ? { label: "Contact us", href: joinBase(basePath, "/contact") }
        : null);

  /* About section */
  let about: Template2AboutSectionData | null = null;
  if (isHomeSectionEnabled(capabilities, "about")) {
    const sectionBody =
      pick(aboutSection?.content.body, lang, "en")
        ?.replace(/\n/g, " ")
        .trim() ?? "";
    const rawParagraph = sectionBody || description;
    const shortParagraph = (() => {
      const sentences = rawParagraph.split(/(?<=[.!?])\s+/).filter(Boolean);
      return sentences.slice(0, 2).join(" ");
    })();
    const paragraphs = shortParagraph ? [shortParagraph] : [];

    if (paragraphs.length > 0) {
      const imageSrc = isDemo
        ? "/template2/about-hearth.jpg"
        : aboutPage?.coverUrl?.trim() ||
          aboutSection?.content.imageUrl?.trim() ||
          restaurant.images?.find((img) => img.url.includes("about"))?.url ||
          restaurant.images?.[1]?.url ||
          restaurant.coverUrl?.trim() ||
          "";
      const imageAlt = isDemo
        ? "Chef tending glowing oak charcoal embers"
        : restaurant.images?.find((img) => img.url === imageSrc)?.alt ||
          `${restaurant.name} dining counter`;
      const years = findStatsItem(eventsPage, (label) =>
        label.includes("year")
      );

      about = {
        heading:
          pick(aboutSection?.content.title, lang, "en")?.trim() ||
          restaurant.name,
        paragraphs,
        image: imageSrc ? { src: imageSrc, alt: imageAlt } : null,
        experience: years
          ? { value: years.value, label: years.label }
          : null,
        locationLabel: eyebrow,
        signOff: restaurant.name,
        cta: capabilities.hasMenuPage
          ? { label: "Explore menu", href: joinBase(basePath, "/menu") }
          : null,
      };
    }
  }

  /* Popular dishes carousel */
  let popularDishes: Template2PopularDishesData | null = null;
  if (
    isHomeSectionEnabled(capabilities, "menu") &&
    capabilities.hasMenuItems
  ) {
    const categoryFallback: Record<Template2MenuCategoryKey, string | null> = {
      appetizers:
        restaurant.images?.find((i) => i.alt?.toLowerCase().includes("appetiser"))
          ?.url ?? restaurant.coverUrl ?? null,
      "main-course":
        restaurant.images?.find((i) => i.alt?.toLowerCase().includes("special"))
          ?.url ?? restaurant.coverUrl ?? null,
      desserts:
        restaurant.images?.find((i) => i.alt?.toLowerCase().includes("dessert"))
          ?.url ?? restaurant.coverUrl ?? null,
      drinks:
        restaurant.images?.find((i) => i.alt?.toLowerCase().includes("drink"))
          ?.url ?? restaurant.coverUrl ?? null,
    };

    const limit = menuSection?.content.limit ?? 8;
    const candidates = isDemo
      ? availablePool
          .filter((item) => Boolean(TEMPLATE2_DEMO_DISH_IMAGES[item.name.toLowerCase()]))
          .slice(0, limit)
      : [
          ...availablePool.filter((item) => Boolean(item.imageUrl?.trim())),
          ...availablePool.filter((item) => !item.imageUrl?.trim()),
        ].slice(0, limit);

    const items: Template2PopularDish[] = candidates
      .map((item): Template2PopularDish | null => {
        const key = classifyMenuCategory(item.kind, item.group?.name);
        const demoOverride = isDemo
          ? TEMPLATE2_DEMO_DISH_IMAGES[item.name.toLowerCase()]
          : undefined;
        const imageUrl =
          demoOverride ||
          item.imageUrl?.trim() ||
          item.group?.imageUrl?.trim() ||
          categoryFallback[key]?.trim() ||
          "";
        if (!imageUrl) return null;

        const { active } = formatItemPrice(item, capabilities.showPrices);
        const tag: Template2PopularDish["tag"] =
          item.spiceLevel >= 2
            ? { label: "Hot", tone: "hot" }
            : (item.dietary ?? []).includes("vegan")
              ? { label: "Vegan", tone: "vegan" }
              : (item.dietary ?? []).includes("vegetarian")
                ? { label: "Vegetarian", tone: "vegan" }
                : null;

        return {
          id: item.id,
          name: item.name,
          description: item.description?.trim() ?? "",
          price: active,
          imageUrl,
          tag,
          categoryKey: key,
        };
      })
      .filter((item): item is Template2PopularDish => item !== null);

    if (items.length > 0) {
      popularDishes = {
        heading:
          pick(menuSection?.content.title, lang, "en")?.trim() || "Our menu",
        subtitle:
          pick(menuSection?.content.subtitle, lang, "en")?.trim() ||
          description,
        ctaLabel: "Full menu",
        ctaHref: capabilities.hasMenuPage
          ? joinBase(basePath, "/menu")
          : null,
        items,
      };
    }
  }

  /* Gallery */
  let gallery: Template2GalleryData | null = null;
  if (
    isHomeSectionEnabled(capabilities, "gallery") &&
    capabilities.hasGalleryImages
  ) {
    const aspectPattern: Template2GalleryItem["aspect"][] = [
      "tall",
      "landscape",
      "square",
      "portrait",
      "square",
      "tall",
      "landscape",
      "portrait",
      "square",
    ];
    const limit = gallerySection?.content.limit ?? 12;
    const photos = pickDistinctImages(
      (restaurant.images ?? []).map((img) => ({
        url: img.url,
        alt: img.alt,
      })),
      limit,
      restaurant.name
    );
    const items: Template2GalleryItem[] = isDemo
      ? TEMPLATE2_DEMO_GALLERY.map((photo, index) => ({
          id: `gallery-${index}`,
          src: photo.src,
          alt: photo.alt,
          aspect: photo.aspect,
        }))
      : photos.map((photo, index) => ({
          id: `gallery-${index}`,
          src: photo.src,
          alt: photo.alt,
          aspect: aspectPattern[index % aspectPattern.length],
        }));

    if (items.length > 0) {
      gallery = {
        eyebrow,
        heading:
          pick(gallerySection?.content.title, lang, "en")?.trim() ||
          "A look around",
        subtitle:
          pick(gallerySection?.content.subtitle, lang, "en")?.trim() ||
          description,
        ctaLabel: chrome.reserveLabel,
        ctaHref: chrome.reserveHref,
        items,
      };
    }
  }

  /* Additional custom CMS sections (not rendered by the default home layout). */
  const customSections: Template2CustomSectionItem[] = enabledSections
    .filter(
      (section) => section.type === "custom" && section.id !== "custom-vouchers"
    )
    .map((section) => {
      const title = pick(section.content.title, lang, "en")?.trim() ?? "";
      const body = pick(section.content.body, lang, "en")?.trim() ?? "";
      const ctaHref = section.content.buttonHref;
      return {
        id: section.id,
        eyebrow: pick(section.content.subtitle, lang, "en")?.trim() || null,
        title,
        body,
        imageUrl:
          isDemo && section.id === "custom-sunday"
            ? "/template2/sunday-lunch.jpg"
            : section.content.imageUrl?.trim() || null,
        imageAlt: title || restaurant.name,
        cta: ctaHref
          ? resolveSafeCta(
            basePath,
            ctaHref,
            pick(section.content.buttonLabel, lang, "en"),
            capabilities,
            TEMPLATE2_PATH_ALIASES
          )
          : null,
      };
    })
    .filter((section) => Boolean(section.title || section.body));

  const city = mainBranch.address?.city?.trim();
  const primaryCuisine = (restaurant.cuisines ?? [])[0]
    ? formatTagLabel(restaurant.cuisines[0])
    : null;
  const directHeadline = (() => {
    const desc = stripHtml(restaurant.description).toLowerCase();
    if (desc.includes("charcoal grill")) {
      return city ? `Charcoal grill in ${city}` : "Charcoal grill";
    }
    if (primaryCuisine && city) return `${primaryCuisine} dining in ${city}`;
    return primaryCuisine || restaurant.name;
  })();
  const mainBranchHours = mainBranch ? formatBranchHours(mainBranch) : [];
  const firstHours = mainBranchHours[0]
    ? `${mainBranchHours[0].label} · ${mainBranchHours[0].value}`
    : null;

  const directSubtitle = (() => {
    const raw =
      pick(heroSection?.content.subtitle, lang, "en")?.trim() || description;
    const cleaned = raw
      .replace(/,?\s*open since \d{4}\.?/gi, "")
      .replace(/\s+/g, " ")
      .trim();
    const firstSentence = cleaned.split(/(?<=[.!?])\s+/)[0] || "";
    const trimmed = firstSentence.replace(/\.$/, "");
    if (trimmed.length > 0 && trimmed.length <= 68) {
      return `${trimmed}.`;
    }
    return firstHours || "Open for lunch and dinner.";
  })();

  return {
    chrome,
    hasReservations: capabilities.hasReservations,
    eyebrow,
    headline: directHeadline,
    subtitle: directSubtitle,
    heroImage: heroSrc ? { src: heroSrc, alt: heroAlt } : null,
    primaryCta: capabilities.hasReservations
      ? {
          label: "Book a table online",
          href: joinBase(basePath, "/reserve"),
        }
      : primaryCta,
    previewHeading:
      pick(menuSection?.content.title, lang, "en")?.trim() || "On the menu",
    dishes,
    serviceHours: mainBranch
      ? {
          timezone: mainBranch.timezone || "UTC",
          days: mainBranch.hours?.days ?? [],
          fallbackSchedule: firstHours,
          branchName: mainBranch.name || restaurant.name,
        }
      : null,
    about,
    popularDishes,
    customSections,
    gallery,
  };
}

/* -------------------------------------------------------------------- menu */

function classifyMenuCategory(
  kind: string,
  groupName: string | undefined
): Template2MenuCategoryKey {
  if (kind === "DRINKS") return "drinks";
  if (
    kind === "DESSERTS" ||
    (groupName && groupName.toLowerCase().includes("sweet"))
  ) {
    return "desserts";
  }
  if (kind === "STARTERS") return "appetizers";
  return "main-course";
}

const MENU_CATEGORY_META: {
  key: Template2MenuCategoryKey;
  title: string;
  subtitle: string;
}[] = [
    {
      key: "appetizers",
      title: "Appetizers",
      subtitle: "Small plates and starters to share at the table",
    },
    {
      key: "main-course",
      title: "Main course",
      subtitle: "Signature mains, seasonal dishes, and sides",
    },
    {
      key: "desserts",
      title: "Desserts",
      subtitle: "House-made sweets and after-dinner finishes",
    },
    {
      key: "drinks",
      title: "Drinks",
      subtitle: "Wines, cold draughts, and fresh refreshments",
    },
  ];

const CATEGORY_FALLBACK_DESCRIPTION: Record<Template2MenuCategoryKey, string> =
{
  appetizers: "Prepared fresh to start your meal",
  "main-course": "Prepared fresh to order in our kitchen",
  desserts: "Baked and plated fresh each day",
  drinks: "Served chilled from the bar and cellar",
};

export async function getTemplate2MenuPageData(
  siteCtx: SiteContext = demoContext(TEMPLATE2_BASE_PATH)
): Promise<Template2MenuPageData | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  const { restaurant, menus: menusData, capabilities } = bundle;

  if (!capabilities.hasMenuPage) return null;

  const chrome = buildChromeFromBundle(bundle, basePath);

  const fallbackFor = (needle: string): string | null =>
    restaurant.images
      ?.find((img) => img.alt?.toLowerCase().includes(needle))
      ?.url?.trim() ||
    restaurant.coverUrl?.trim() ||
    null;

  const categoryFallbackImage: Record<Template2MenuCategoryKey, string | null> =
  {
    appetizers: fallbackFor("appetiser"),
    "main-course": fallbackFor("special"),
    desserts: fallbackFor("dessert"),
    drinks: fallbackFor("drink"),
  };

  const branches: Template2MenuBranch[] = capabilities.visibleBranches
    .map((branch) => {
      const branchItems = menusData.menus.filter(
        (item) => item.branchId === branch.id
      );

      const grouped = new Map<Template2MenuCategoryKey, Template2MenuCardItem[]>(
        MENU_CATEGORY_META.map((meta) => [meta.key, []])
      );

      for (const item of branchItems) {
        const key = classifyMenuCategory(item.kind, item.group?.name);
        const { active, original } = formatItemPrice(
          item,
          capabilities.showPrices
        );

        const fallbackParts: string[] = [];
        if (item.group?.name) fallbackParts.push(item.group.name);
        if (item.options.length > 0) {
          fallbackParts.push(
            item.options
              .map(
                (option) =>
                  `${option.name}: ${option.choices
                    .map((choice) => choice.name)
                    .join(", ")}`
              )
              .join(" · ")
          );
        }

        grouped.get(key)?.push({
          id: item.id,
          name: item.name,
          description:
            item.description?.trim() ||
            fallbackParts.join(" — ") ||
            CATEGORY_FALLBACK_DESCRIPTION[key],
          price: active,
          originalPrice: original,
          imageUrl:
            item.imageUrl?.trim() ||
            item.group?.imageUrl?.trim() ||
            categoryFallbackImage[key],
          soldOut: item.soldOut,
          badge: itemBadge(item),
          dietary: (item.dietary ?? []).map(formatTagLabel),
        });
      }

      const categories: Template2MenuCategorySection[] = MENU_CATEGORY_META.map(
        (meta) => ({
          ...meta,
          items: grouped.get(meta.key) ?? [],
        })
      ).filter((category) => category.items.length > 0);

      return {
        id: branch.id,
        slug: branch.slug,
        name: branch.name,
        city: branch.address.city,
        addressLine: [
          branch.address.line1,
          [branch.address.postalCode, branch.address.city]
            .filter(Boolean)
            .join(" "),
        ]
          .filter(Boolean)
          .join(", "),
        bookingEnabled: Boolean(
          capabilities.hasReservations && branch.booking?.enabled
        ),
        categories,
      };
    })
    .filter((branch) => branch.categories.length > 0);

  const cuisinesSubtitle = (restaurant.cuisines ?? [])
    .map(formatTagLabel)
    .join(", ");

  return {
    chrome,
    hasMenuPage: true,
    hasMenuItems: branches.length > 0,
    title: "Menu",
    subtitle: stripHtml(restaurant.description) || cuisinesSubtitle,
    branches,
  };
}

/* ------------------------------------------------------------------ events */

export async function getTemplate2EventsPageData(
  siteCtx: SiteContext = demoContext(TEMPLATE2_BASE_PATH)
): Promise<Template2EventsPageData | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  const { restaurant, eventsPage, capabilities } = bundle;

  if (!capabilities.hasEventsPage || !eventsPage) return null;

  const chrome = buildChromeFromBundle(bundle, basePath);
  const mainBranch = getMainBranch(restaurant);
  const blocks = collectAllBlocks(eventsPage.blocks ?? []);
  const findBlock = (type: string) =>
    blocks.find((block) => block.type === type);

  const announcementBlock = findBlock("Announcement");
  const statsBlock = findBlock("Stats");
  const columnsBlock = findBlock("Columns");
  const pricingBlock = findBlock("Pricing");
  const cardsBlock = findBlock("Cards");
  const faqBlock = findBlock("Faq");
  const testimonialsBlock = findBlock("Testimonials");

  const firstCol = Array.isArray(columnsBlock?.props.first)
    ? (columnsBlock.props.first as UmarellaBlock[])
    : [];
  const secondCol = Array.isArray(columnsBlock?.props.second)
    ? (columnsBlock.props.second as UmarellaBlock[])
    : [];
  const roomHeadingBlock = firstCol.find((b) => b.type === "Heading");
  const roomTextBlock = firstCol.find((b) => b.type === "Text");
  const roomImageBlock = secondCol.find((b) => b.type === "Image");

  const rawPlans = Array.isArray(pricingBlock?.props.plans)
    ? (pricingBlock.props.plans as {
      title?: string;
      price?: number | null;
      period?: string;
      features?: string;
      featured?: boolean;
    }[])
    : [];

  const packages: Template2EventPackage[] = rawPlans
    .filter((plan) => Boolean(plan.title?.trim()))
    .map((plan) => ({
      title: plan.title?.trim() ?? "",
      price:
        typeof plan.price === "number" && capabilities.showPrices
          ? formatMoney(
            { amountMinor: plan.price, currency: mainBranch.currency },
            "en-GB",
            capabilities.showPrices
          )
          : capabilities.showPrices
            ? "Custom"
            : null,
      period: plan.period?.trim() ?? "",
      features: (plan.features ?? "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      featured: Boolean(plan.featured),
    }));

  const rawSpaces = Array.isArray(cardsBlock?.props.items)
    ? (cardsBlock.props.items as {
      imageUrl?: string;
      title?: string;
      text?: string;
    }[])
    : [];

  const spaces: Template2EventSpaceCard[] = rawSpaces
    .filter((item) => Boolean(item.title?.trim() || item.text?.trim()))
    .map((item) => ({
      title: item.title?.trim() ?? "",
      text: item.text?.trim() ?? "",
      imageUrl: item.imageUrl?.trim() || restaurant.coverUrl?.trim() || null,
    }));

  const stats = Array.isArray(statsBlock?.props.items)
    ? (statsBlock.props.items as { value?: string; label?: string }[])
      .map((stat) => ({
        value: stat.value?.trim() ?? "",
        label: stat.label?.trim() ?? "",
      }))
      .filter((stat) => Boolean(stat.value && stat.label))
    : [];

  const faq = Array.isArray(faqBlock?.props.items)
    ? (faqBlock.props.items as { question?: string; answer?: string }[])
      .map((item) => ({
        question: item.question?.trim() ?? "",
        answer: item.answer?.trim() ?? "",
      }))
      .filter((item) => Boolean(item.question && item.answer))
    : [];

  const testimonials = collectTestimonials(restaurant, testimonialsBlock).map(
    (item) => ({
      quote: item.quote,
      name: item.name,
    })
  );

  return {
    chrome,
    hasEventsPage: true,
    title: eventsPage.title?.trim() || "Private events",
    subtitle: eventsPage.excerpt?.trim() ?? "",
    announcement:
      typeof announcementBlock?.props.text === "string" &&
        announcementBlock.props.text.trim()
        ? announcementBlock.props.text.trim()
        : null,
    stats,
    room: {
      heading:
        (typeof roomHeadingBlock?.props.text === "string" &&
          roomHeadingBlock.props.text.trim()) ||
        eventsPage.title ||
        "Private events",
      bodyHtml:
        (typeof roomTextBlock?.props.body === "string" &&
          roomTextBlock.props.body.trim()) ||
        eventsPage.content?.trim() ||
        "",
      imageUrl:
        (typeof roomImageBlock?.props.imageUrl === "string" &&
          roomImageBlock.props.imageUrl.trim()) ||
        eventsPage.coverUrl?.trim() ||
        restaurant.coverUrl?.trim() ||
        null,
      imageAlt:
        (typeof roomImageBlock?.props.alt === "string" &&
          roomImageBlock.props.alt.trim()) ||
        eventsPage.title ||
        restaurant.name,
    },
    packages,
    spaces,
    testimonials,
    faq,
  };
}

/* ------------------------------------------------------------------- about */

export async function getTemplate2AboutPageData(
  siteCtx: SiteContext = demoContext(TEMPLATE2_BASE_PATH)
): Promise<Template2AboutPageData | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  const {
    site: siteData,
    restaurant,
    aboutPage,
    eventsPage,
    capabilities,
  } = bundle;

  if (!capabilities.hasAboutPage || !aboutPage) return null;

  const chrome = buildChromeFromBundle(bundle, basePath);
  const mainBranch = getMainBranch(restaurant);
  const lang = mainBranch.defaultLocale || "en";
  const enabledSections = (siteData.website.sections ?? []).filter(
    (section) => section.enabled !== false
  );
  const aboutSection = enabledSections.find(
    (section) => section.id === "about" || section.type === "about"
  );
  const years = findStatsItem(eventsPage, (label) => label.includes("year"));

  const imageSrc =
    aboutPage.coverUrl?.trim() ||
    aboutSection?.content.imageUrl?.trim() ||
    restaurant.images?.find((img) => img.url.includes("about"))?.url ||
    restaurant.coverUrl?.trim() ||
    "";
  const imageAlt =
    restaurant.images?.find((img) => img.url === imageSrc)?.alt ||
    `${restaurant.name} kitchen`;

  const sectionBody =
    pick(aboutSection?.content.body, lang, "en")
      ?.replace(/\n/g, " ")
      .trim() ?? "";

  return {
    chrome,
    hasAboutPage: true,
    title: aboutPage.title?.trim() || "About Us",
    eyebrow: sectionEyebrow(restaurant, mainBranch.address.city),
    heading:
      pick(aboutSection?.content.title, lang, "en")?.trim() ||
      aboutPage.title?.trim() ||
      restaurant.name,
    excerpt: aboutPage.excerpt?.trim() || sectionBody,
    contentHtml: aboutPage.content ?? "",
    image: imageSrc ? { src: imageSrc, alt: imageAlt } : null,
    experience: years ? { value: years.value, label: years.label } : null,
    houseInfo: {
      cancellationPolicyHtml: restaurant.cancellationPolicy ?? "",
      cuisines: (restaurant.cuisines ?? []).map(formatTagLabel),
      dietaryOptions: (restaurant.dietaryOptions ?? []).map(formatTagLabel),
      facilities: (restaurant.facilities ?? []).map(formatTagLabel),
      paymentMethods: (restaurant.paymentMethods ?? []).map(formatTagLabel),
    },
  };
}

/* ----------------------------------------------------------------- privacy */

export async function getTemplate2PrivacyPageData(
  siteCtx: SiteContext = demoContext(TEMPLATE2_BASE_PATH)
): Promise<{
  chrome: Template2ChromeData;
  title: string;
  excerpt: string;
  contentHtml: string;
} | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  const { privacyPage, capabilities } = bundle;

  if (!capabilities.hasPrivacyPage || !privacyPage) return null;

  return {
    chrome: buildChromeFromBundle(bundle, basePath),
    title: privacyPage.title?.trim() || "Privacy policy",
    excerpt: privacyPage.excerpt?.trim() ?? "",
    contentHtml: privacyPage.content ?? "",
  };
}

/* ----------------------------------------------------------------- contact */

export async function getTemplate2ContactData(siteCtx: SiteContext = demoContext(TEMPLATE2_BASE_PATH)): Promise<{
  chrome: Template2ChromeData;
  restaurant: UmarellaRestaurant;
  whatsapp: { phone: string; message?: string } | null;
  faq: { title: string; items: { question: string; answer: string }[] } | null;
} | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);

  if (!bundle.capabilities.hasContactPage) return null;

  const faqBlock = collectAllBlocks([
    ...(bundle.aboutPage?.blocks ?? []),
    ...(bundle.eventsPage?.blocks ?? []),
  ]).find((block) => block.type === "Faq");

  const faqItems = Array.isArray(faqBlock?.props.items)
    ? (faqBlock.props.items as { question?: string; answer?: string }[])
      .map((item) => ({
        question: item.question?.trim() ?? "",
        answer: item.answer?.trim() ?? "",
      }))
      .filter((item) => Boolean(item.question && item.answer))
    : [];

  return {
    chrome: buildChromeFromBundle(bundle, basePath),
    restaurant: bundle.restaurant,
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

/* ----------------------------------------------------------------- reserve */

export async function getTemplate2ReservePageData(
  siteCtx: SiteContext = demoContext(TEMPLATE2_BASE_PATH)
): Promise<Template2ReservePageData | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);

  if (!bundle.capabilities.hasReservations) return null;

  const initialAvailability = await fetchUmarellaAvailability(bundle.ctx);
  if (!initialAvailability) return null;

  const { restaurant, menus } = bundle;
  const dishOfDay = menus.menus.find(
    (item) => item.dishOfDay && !item.soldOut
  );
  const featuredImage =
    dishOfDay?.imageUrl?.trim() || restaurant.coverUrl?.trim() || "";

  return {
    chrome: buildChromeFromBundle(bundle, basePath),
    restaurant,
    initialAvailability,
    featuredDish:
      dishOfDay && featuredImage
        ? {
          name: dishOfDay.name,
          description: dishOfDay.description?.trim() ?? "",
          price: formatMoney(
            dishOfDay.price,
            "en-GB",
            bundle.capabilities.showPrices
          ),
          imageUrl: featuredImage,
        }
        : null,
  };
}

/* -------------------------------------------------------------------- blog */

export async function getTemplate2Posts(
  siteCtx: SiteContext = demoContext(TEMPLATE2_BASE_PATH)
): Promise<UmarellaPostsResponse> {
  /* Build-safe request context: no request headers/cookies are read, so this
     remains safe inside generateStaticParams. */
  const ctx = siteCtx ?? demoContext(TEMPLATE2_BASE_PATH);
  const reqCtx = contextFromSiteContext(ctx);
  const restaurant = await fetchUmarellaRestaurant(reqCtx);
  if (!restaurant.hasPosts) return { data: [] };
  return fetchUmarellaPosts(reqCtx);
}

export async function getTemplate2BlogPageData(
  siteCtx: SiteContext = demoContext(TEMPLATE2_BASE_PATH)
): Promise<Template2BlogPageData | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);

  if (!bundle.capabilities.hasBlog) return null;

  return {
    chrome: buildChromeFromBundle(bundle, basePath),
    posts: bundle.posts.data,
  };
}

export async function getTemplate2BlogPostData(
  slug: string,
  siteCtx: SiteContext = demoContext(TEMPLATE2_BASE_PATH)
): Promise<Template2BlogPostPageData | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);

  if (!bundle.capabilities.hasBlog) return null;

  const post = await fetchUmarellaPost(bundle.ctx, slug);
  if (!post) return null;

  return {
    chrome: buildChromeFromBundle(bundle, basePath),
    post,
  };
}

/* --------------------------------------------------------------- metadata */

export async function getTemplate2Metadata(
  path: string[],
  siteCtx: SiteContext = demoContext(TEMPLATE2_BASE_PATH)
): Promise<Metadata> {
  const bundle = await resolveBundle(siteCtx);
  const {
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
  const seoTitle = resolvedHomeSeo.title?.trim();
  const seoDescription = resolvedHomeSeo.description?.trim();
  const defaultDescription =
    seoDescription ||
    stripHtml(restaurant.description) ||
    [
      (restaurant.cuisines ?? []).slice(0, 2).map(formatTagLabel).join(", "),
      mainBranch.address.city,
    ]
      .filter(Boolean)
      .join(" · ") ||
    restaurant.name;

  const titleFor = (section: string) => `${section} · ${restaurant.name}`;
  const [first, second] = path;

  if (!first) {
    return {
      title:
        seoTitle && seoTitle.includes(restaurant.name)
          ? seoTitle
          : titleFor(
            [mainBranch.address.city].filter(Boolean).join(" · ") ||
            restaurant.name
          ),
      description: defaultDescription,
    };
  }

  if (first === "menu" && path.length === 1) {
    if (!capabilities.hasMenuPage) return {};
    return { title: titleFor("Menu"), description: defaultDescription };
  }

  if (first === "about" && path.length === 1) {
    if (!capabilities.hasAboutPage || !aboutPage) return {};
    return {
      title: titleFor(aboutPage.seo?.title || aboutPage.title || "About Us"),
      description:
        aboutPage.seo?.description ||
        aboutPage.excerpt?.trim() ||
        defaultDescription,
    };
  }

  if ((first === "private-events" || first === "events") && path.length === 1) {
    if (!capabilities.hasEventsPage || !eventsPage) return {};
    return {
      title: titleFor(
        eventsPage.seo?.title || eventsPage.title || "Private Events"
      ),
      description:
        eventsPage.seo?.description ||
        eventsPage.excerpt?.trim() ||
        defaultDescription,
    };
  }

  if (first === "privacy" && path.length === 1) {
    if (!capabilities.hasPrivacyPage || !privacyPage) return {};
    return {
      title: titleFor(
        privacyPage.seo?.title || privacyPage.title || "Privacy Policy"
      ),
      description:
        privacyPage.seo?.description ||
        privacyPage.excerpt?.trim() ||
        defaultDescription,
    };
  }

  if (first === "contact" && path.length === 1) {
    if (!capabilities.hasContactPage) return {};
    return { title: titleFor("Contact"), description: defaultDescription };
  }

  if ((first === "reserve" || first === "book") && path.length === 1) {
    if (!capabilities.hasReservations) return {};
    return {
      title: titleFor("Reservations"),
      description: defaultDescription,
    };
  }

  if (first === "blog" && path.length === 1) {
    if (!capabilities.hasBlog) return {};
    return { title: titleFor("Journal"), description: defaultDescription };
  }

  if (first === "blog" && second && path.length === 2) {
    if (!capabilities.hasBlog) return {};
    const post = await fetchUmarellaPost(bundle.ctx, second);
    if (!post) return {};
    return {
      title: titleFor(post.seo?.title || post.title),
      description:
        post.seo?.description ||
        post.excerpt?.trim() ||
        defaultDescription,
    };
  }

  return {};
}
