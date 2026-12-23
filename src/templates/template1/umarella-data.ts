import type { Metadata } from "next";
import { demoContext, joinBase, type SiteContext } from "@/shared/site-context";
import {
  findBlockAcrossPages,
  isHomeSectionEnabled,
  isInternalHrefAllowed,
  pickDistinctImages,
  resolveSafeCta,
} from "@/shared/umarella-capabilities";
import {
  contextFromSiteContext,
  fetchUmarellaAvailability,
  fetchUmarellaBundle,
  fetchUmarellaPage,
  fetchUmarellaPost,
  fetchUmarellaPosts,
  fetchUmarellaRestaurant,
  type UmarellaSiteBundle,
} from "@/shared/umarella-client";
import {
  buildDoormatFooterData,
  collectTestimonials,
  formatMoney,
  formatTagLabel,
  getMainBranch,
  groupMenuItems,
  pick,
  resolveWebsiteSeo,
  siteHref,
  stripHtml,
} from "@/shared/umarella-helpers";
import { buildRestaurantFooterData } from "@/shared/restaurant-footer";
import type {
  UmarellaAvailabilityResponse,
  UmarellaBlock,
  UmarellaMenuItem,
  UmarellaPageDetail,
  UmarellaPostDetail,
  UmarellaPostSummary,
  UmarellaRestaurant,
  UmarellaSiteResponse,
} from "@/shared/umarella-types";
import type {
  Template1BlocksContext,
  Template1CarouselItem,
  Template1ChromeData,
  Template1DishOfDayData,
  Template1FaqData,
  Template1FeaturesSectionData,
  Template1HomeData,
  Template1MenuCategory,
  Template1NavItem,
  Template1Testimonial,
} from "./data";

export const TEMPLATE1_BASE_PATH = "/templates/template1";
export const TEMPLATE1_PATH_ALIASES: Record<string, string> = {
  "/book": "/reserve",
};

export function resolveTemplate1Href(
  href: string | undefined | null,
  basePath = TEMPLATE1_BASE_PATH
): string {
  return siteHref(basePath, href, TEMPLATE1_PATH_ALIASES) ?? joinBase(basePath, "/");
}

function resolveBasePath(siteCtx?: SiteContext): string {
  return siteCtx ? siteCtx.basePath : TEMPLATE1_BASE_PATH;
}

async function resolveBundle(siteCtx?: SiteContext): Promise<UmarellaSiteBundle> {
  const ctx = siteCtx ?? demoContext(TEMPLATE1_BASE_PATH);
  return fetchUmarellaBundle(contextFromSiteContext(ctx));
}

function langFor(restaurant: UmarellaRestaurant): string {
  return getMainBranch(restaurant).defaultLocale || "en";
}

const PRIVATE_EVENTS_EXCLUDED_BLOCKS = new Set([
  "Cards",
  "Carousel",
  "Gallery",
  "Section",
  "Testimonials",
  "Team",
  "Video",
  "Tabs",
  "Faq",
  "Logos",
  "Menu",
  "Posts",
  "Hours",
  "Map",
  "Banner",
  "Booking",
  "Button",
]);

const OCCASION_PACKAGES_BLOCKS: UmarellaBlock[] = [
  {
    type: "Heading",
    props: {
      id: "occasion-packages-heading",
      text: "Private dining packages",
      level: "2",
      align: "center",
    },
  },
  {
    type: "Pricing",
    props: {
      id: "occasion-packages-pricing",
      plans: [
        {
          title: "Birthdays",
          price: 3200,
          period: "per person",
          features:
            "Welcome sparkling glass\nThree-course sharing grill\nCake plating & service",
          buttonLabel: "Inquire",
          buttonHref: "/book",
          featured: false,
        },
        {
          title: "Weddings",
          price: 5800,
          period: "per person",
          features:
            "Private room & bar access\nFour-course seasonal tasting\nPaired Portuguese wines\nDedicated events host",
          buttonLabel: "Inquire",
          buttonHref: "/book",
          featured: true,
        },
        {
          title: "Work dinners",
          price: 3500,
          period: "per person",
          features:
            "Projector & private bar\nThree courses from the hearth\nHouse wine & espresso",
          buttonLabel: "Inquire",
          buttonHref: "/book",
          featured: false,
        },
      ],
    },
  },
];

/** Keeps the template's curated private-events layout while dropping decorative blocks. */
function curateEventsPage(page: UmarellaPageDetail): UmarellaPageDetail {
  const curatedBlocks = page.blocks.flatMap((block) => {
    if (PRIVATE_EVENTS_EXCLUDED_BLOCKS.has(block.type)) return [];
    if (block.type === "Grid") return OCCASION_PACKAGES_BLOCKS;
    return [block];
  });
  return { ...page, blocks: curatedBlocks };
}

function entryPageSlugs(restaurant: UmarellaRestaurant): Set<string> {
  return new Set((restaurant.entryPages ?? []).map((page) => page.slug));
}

function findSection(
  siteData: UmarellaSiteResponse,
  idOrType: string
) {
  return (siteData.website.sections ?? []).find(
    (section) =>
      section.enabled !== false &&
      (section.id === idOrType || section.type === idOrType)
  );
}

function navIconForHref(href: string): Template1NavItem["icon"] {
  if (href === "/") return "home";
  if (href.includes("menu")) return "utensils";
  if (href.includes("book") || href.includes("reserve")) return "calendar";
  if (href.includes("blog")) return "book";
  if (href.includes("event")) return "sparkles";
  if (href.includes("footer")) return "mail";
  return "info";
}

function buildNavItems(
  bundle: UmarellaSiteBundle,
  basePath: string
): Template1NavItem[] {
  const { site: siteData, restaurant, capabilities } = bundle;
  const lang = langFor(restaurant);
  const entrySlugs = entryPageSlugs(restaurant);
  const isAllowed = (href: string) =>
    isInternalHrefAllowed(href, capabilities, basePath, entrySlugs);

  const headerNav = siteData.website.navigation?.header;
  const rawNavItems =
    headerNav?.mode === "MANUAL" && headerNav.items?.length
      ? headerNav.items
      : [
          { label: { en: "Home" }, href: "/" },
          { label: { en: "Menu" }, href: "/menu" },
          ...(restaurant.entryPages ?? [])
            .filter((page) => page.showInNav)
            .map((page) => ({
              label: { en: page.title },
              href: `/${page.slug}`,
            })),
          ...(capabilities.hasBlog
            ? [{ label: { en: "Journal" }, href: "/blog" }]
            : []),
        ];

  const navItems: Template1NavItem[] = [];
  const seenHrefs = new Set<string>();
  let hasAboutLink = false;

  const hasAboutInMenu =
    rawNavItems.some(
      (item) =>
        item.href === "/about" ||
        item.children?.some((child) => child.href === "/about")
    ) || entrySlugs.has("about");

  const pushItem = (item: Template1NavItem) => {
    if (seenHrefs.has(item.href)) return;
    seenHrefs.add(item.href);
    navItems.push(item);
  };

  for (const [idx, item] of rawNavItems.entries()) {
    if (!isAllowed(item.href)) continue;

    const resolvedParentHref = resolveTemplate1Href(item.href, basePath);
    const remainingChildren: { label: string; href: string }[] = [];

    for (const child of item.children ?? []) {
      if (!isAllowed(child.href)) continue;
      // Promote `/about` ("Our story") to a top-level "About Us" main link
      if (child.href === "/about") {
        if (!hasAboutLink && capabilities.hasAboutPage) {
          hasAboutLink = true;
          pushItem({
            id: "nav-about",
            label: "About Us",
            href: resolveTemplate1Href("/about", basePath),
            icon: "info",
          });
        }
        continue;
      }
      const resolvedChildHref = resolveTemplate1Href(child.href, basePath);
      // Drop redundant self-links when no other sub-items remain
      if (resolvedChildHref !== resolvedParentHref) {
        remainingChildren.push({
          label: pick(child.label, lang, lang) ?? "Page",
          href: resolvedChildHref,
        });
      }
    }

    if (item.href === "/about") {
      hasAboutLink = true;
    }

    pushItem({
      id: `nav-${idx}`,
      label:
        item.href === "/about"
          ? "About Us"
          : (pick(item.label, lang, lang) ?? "Link"),
      href: resolvedParentHref,
      icon: navIconForHref(item.href),
      ...(remainingChildren.length > 0 ? { children: remainingChildren } : {}),
    });

    // Place "About Us" right after "Home" when available
    if (
      item.href === "/" &&
      !hasAboutLink &&
      hasAboutInMenu &&
      capabilities.hasAboutPage &&
      !rawNavItems.some((entry) => entry.href === "/about")
    ) {
      hasAboutLink = true;
      pushItem({
        id: "nav-about",
        label: "About Us",
        href: resolveTemplate1Href("/about", basePath),
        icon: "info",
      });
    }
  }

  if (!hasAboutLink && hasAboutInMenu && capabilities.hasAboutPage) {
    pushItem({
      id: "nav-about",
      label: "About Us",
      href: resolveTemplate1Href("/about", basePath),
      icon: "info",
    });
  }

  if (
    capabilities.hasReservations &&
    siteData.website.navigation?.ctas?.book !== false
  ) {
    pushItem({
      id: "nav-reserve",
      label: "Reserve",
      href: joinBase(basePath, "/reserve"),
      icon: "calendar",
    });
  }

  if (capabilities.hasContactPage) {
    pushItem({
      id: "nav-contact",
      label: "Contact",
      href: joinBase(basePath, "/contact"),
      icon: "mail",
    });
  }

  return navItems;
}

function buildChromeFromBundle(
  bundle: UmarellaSiteBundle,
  basePath: string
): Template1ChromeData {
  const { site: siteData, restaurant, posts, capabilities } = bundle;
  const lang = langFor(restaurant);
  const footerConfig = siteData.website.navigation?.footer;

  return {
    brandName: restaurant.name,
    menuButtonLabel: "Menu",
    reserveButtonLabel: "Reserve",
    menuDescription:
      pick(footerConfig?.text, lang, lang) ?? stripHtml(restaurant.description),
    basePath,
    homeHref: joinBase(basePath, "/"),
    contactHref: capabilities.hasContactPage
      ? joinBase(basePath, "/contact")
      : null,
    reserveHref: capabilities.hasReservations
      ? joinBase(basePath, "/reserve")
      : null,
    showPrices: capabilities.showPrices,
    navItems: buildNavItems(bundle, basePath),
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
  };
}

export async function getTemplate1ChromeData(
  siteCtx?: SiteContext
): Promise<Template1ChromeData> {
  const bundle = await resolveBundle(siteCtx);
  return buildChromeFromBundle(bundle, resolveBasePath(siteCtx));
}

/**
 * Header-free lookup for `generateStaticParams`, where request context
 * (and therefore `cookies()`/`headers()`) is unavailable.
 */
export async function getTemplate1EntryPageSlugs(
  siteCtx?: SiteContext
): Promise<string[]> {
  const ctx = contextFromSiteContext(siteCtx ?? demoContext(TEMPLATE1_BASE_PATH));
  const restaurant = await fetchUmarellaRestaurant(ctx);
  return (restaurant.entryPages ?? []).map((page) => page.slug);
}

/** Header-free post slugs for `generateStaticParams`. */
export async function getTemplate1PostSlugs(
  siteCtx?: SiteContext
): Promise<string[]> {
  const ctx = contextFromSiteContext(siteCtx ?? demoContext(TEMPLATE1_BASE_PATH));
  const [restaurant, posts] = await Promise.all([
    fetchUmarellaRestaurant(ctx),
    fetchUmarellaPosts(ctx),
  ]);
  if (!restaurant.hasPosts) return [];
  return (posts.data ?? []).map((post) => post.slug);
}

export async function getTemplate1FeaturesSection(
  siteCtx?: SiteContext
): Promise<Template1FeaturesSectionData | null> {
  const bundle = await resolveBundle(siteCtx);
  if (!isHomeSectionEnabled(bundle.capabilities, "features")) return null;

  const lang = langFor(bundle.restaurant);
  const section = findSection(bundle.site, "features");
  const items = (section?.content.items ?? [])
    .map((item) => ({
      title: pick(item.title, lang, lang) ?? "",
      text: pick(item.text, lang, lang) ?? "",
      imageUrl: item.imageUrl ?? null,
    }))
    .filter((item) => Boolean(item.title || item.text));

  if (items.length === 0) return null;

  return {
    eyebrow:
      pick(section?.content.subtitle, lang, lang) ?? "Kitchen standards",
    title: pick(section?.content.title, lang, lang) ?? "From the hearth",
    items,
  };
}

function readTestimonials(bundle: UmarellaSiteBundle): Template1Testimonial[] {
  const block = findBlockAcrossPages(
    [bundle.aboutPage, bundle.eventsPage],
    "Testimonials"
  );
  return collectTestimonials(bundle.restaurant, block).map((item) => ({
    quote: item.quote,
    name: item.name,
    role: item.role,
    rating: item.rating,
    source: item.source,
    photoUrl: item.photoUrl,
  }));
}

function buildDishesOfDay(
  bundle: UmarellaSiteBundle,
  basePath: string
): Template1DishOfDayData[] {
  if (!bundle.capabilities.hasMenuItems) return [];
  const lang = langFor(bundle.restaurant);

  return bundle.menus.menus
    .filter((item) => item.dishOfDay && !item.soldOut)
    .map((item) => ({
      branchId: item.branchId,
      name: item.name,
      description:
        item.description ??
        pick(findSection(bundle.site, "menu")?.content.body, lang, lang) ??
        "",
      price: formatMoney(item.price, "en-GB", bundle.capabilities.showPrices),
      imageUrl: item.imageUrl,
      href: joinBase(basePath, "/menu"),
    }));
}

function buildMenuCategories(
  bundle: UmarellaSiteBundle
): Template1MenuCategory[] {
  const { restaurant, menus, capabilities } = bundle;
  if (!isHomeSectionEnabled(capabilities, "menu") || !capabilities.hasMenuItems) {
    return [];
  }

  const mainBranch = getMainBranch(restaurant);
  const fallbackGalleryImages = pickDistinctImages(
    [
      ...(restaurant.images ?? []).map((img) => ({ url: img.url, alt: img.alt })),
      restaurant.coverUrl ? { url: restaurant.coverUrl, alt: restaurant.name } : null,
    ],
    8,
    restaurant.name
  );

  const mainBranchDishes = menus.menus.filter(
    (item) => item.branchId === mainBranch.id
  );
  const pool = mainBranchDishes.length > 0 ? mainBranchDishes : menus.menus;

  const dishCategoryMap = new Map<
    string,
    { id: string; title: string; imageUrl: string | null; items: UmarellaMenuItem[] }
  >();
  for (const item of pool) {
    for (const cat of item.dishCategories ?? []) {
      const name = cat.name?.trim();
      if (!name) continue;
      const key = cat.id || name.toLowerCase();
      const itemImg = item.imageUrl?.trim() || null;
      const existing = dishCategoryMap.get(key);
      if (existing) {
        existing.items.push(item);
        if (!existing.imageUrl && itemImg) {
          existing.imageUrl = itemImg;
        }
      } else {
        dishCategoryMap.set(key, {
          id: `dish-cat:${key}`,
          title: name,
          imageUrl: itemImg,
          items: [item],
        });
      }
    }
  }

  const grouped =
    dishCategoryMap.size > 0
      ? Array.from(dishCategoryMap.values())
      : groupMenuItems(pool);
  const withPhotos = grouped.filter((group) => group.imageUrl !== null);
  const showcaseGroups = (withPhotos.length > 0 ? withPhotos : grouped).slice(
    0,
    5
  );

  return showcaseGroups.map((group, idx) => {
    const sampleNames = group.items
      .slice(0, 3)
      .map((item) => item.name)
      .join(", ");
    const src =
      group.imageUrl ??
      (fallbackGalleryImages.length > 0
        ? fallbackGalleryImages[idx % fallbackGalleryImages.length]?.src ?? ""
        : "");
    return {
      id: group.id,
      title: group.title,
      description: sampleNames,
      image: src
        ? {
            src,
            alt: `${group.title} at ${restaurant.name}`,
          }
        : null,
    };
  });
}

function buildCarouselItems(
  bundle: UmarellaSiteBundle
): Template1CarouselItem[] {
  const { restaurant, menus, site, capabilities } = bundle;
  if (!isHomeSectionEnabled(capabilities, "menu") || !capabilities.hasMenuItems) {
    return [];
  }

  const lang = langFor(restaurant);
  const mainBranch = getMainBranch(restaurant);
  const aboutSection = findSection(site, "about");
  const mainBranchDishes = menus.menus.filter(
    (item) => item.branchId === mainBranch.id
  );
  const pool = mainBranchDishes.length > 0 ? mainBranchDishes : menus.menus;

  const featuredWithImages = pool.filter(
    (item) => item.featured && item.imageUrl && !item.soldOut
  );
  const carouselSource = (
    featuredWithImages.length
      ? featuredWithImages
      : pool.filter((item) => item.imageUrl)
  ).slice(0, 6);

  return carouselSource.map((item) => {
    const groupLabel = item.group?.name ?? formatTagLabel(item.kind.toLowerCase());
    const saleFormatted = item.offer
      ? formatMoney(
          { amountMinor: item.offer.salePriceMinor, currency: item.price.currency },
          "en-GB",
          capabilities.showPrices
        )
      : "";
    const baseFormatted = formatMoney(item.price, "en-GB", capabilities.showPrices);
    const priceLabel = item.offer
      ? saleFormatted && baseFormatted
        ? `${saleFormatted} (was ${baseFormatted})`
        : saleFormatted
      : baseFormatted;
    return {
      id: item.id,
      eyebrow: priceLabel ? `${groupLabel} · ${priceLabel}` : groupLabel,
      title: item.name,
      description:
        item.description ??
        pick(aboutSection?.content.body, lang, lang) ??
        "",
      image: {
        src: item.imageUrl ?? restaurant.coverUrl ?? "",
        alt: item.name,
      },
    };
  });
}

export async function getTemplate1HomeData(
  siteCtx?: SiteContext
): Promise<Template1HomeData> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  const {
    site: siteData,
    restaurant,
    capabilities,
    eventsPage,
  } = bundle;

  const chrome = buildChromeFromBundle(bundle, basePath);
  const mainBranch = getMainBranch(restaurant);
  const lang = langFor(restaurant);

  const heroSection = findSection(siteData, "hero");
  const aboutSection = findSection(siteData, "about");
  const sundaySection = findSection(siteData, "custom-sunday");
  const gallerySection = findSection(siteData, "gallery");
  const homeTestimonials = readTestimonials(bundle);

  const galleryImages = pickDistinctImages(
    [
      ...(restaurant.images ?? [])
        .filter((img) => img.kind !== "COVER")
        .map((img) => ({ url: img.url, alt: img.alt })),
      ...(restaurant.images ?? []).map((img) => ({ url: img.url, alt: img.alt })),
      restaurant.coverUrl ? { url: restaurant.coverUrl, alt: restaurant.name } : null,
    ],
    12,
    restaurant.name
  );

  const grillImage =
    restaurant.images.find((img) => img.alt?.toLowerCase().includes("grill")) ??
    null;
  const aboutImage = grillImage
    ? { src: grillImage.url, alt: grillImage.alt }
    : (galleryImages[2] ?? galleryImages[0] ?? null);

  const heroImageSrc =
    heroSection?.content.imageUrl ??
    restaurant.coverUrl ??
    galleryImages[0]?.src ??
    "";

  const menuHref = capabilities.hasMenuPage
    ? joinBase(basePath, "/menu")
    : null;
  const viewMenuCta = resolveSafeCta(
    basePath,
    heroSection?.content.buttonHref ?? "/menu",
    pick(heroSection?.content.buttonLabel, lang, lang) ?? "View menu",
    capabilities,
    TEMPLATE1_PATH_ALIASES,
    null
  );

  const eventCta = capabilities.hasEventsPage
    ? resolveSafeCta(
        basePath,
        "/private-events",
        "Explore Room",
        capabilities,
        TEMPLATE1_PATH_ALIASES,
        null
      )
    : null;

  const eventsImageSrc = aboutImage?.src ?? restaurant.coverUrl ?? "";
  const privateEvents: Template1HomeData["privateEvents"] =
    capabilities.hasEventsPage && eventsPage && eventCta?.href
      ? {
          id: "private-events",
          eyebrow: "Private Events",
          heading: eventsPage.title || "Private events",
          description:
            eventsPage.excerpt?.trim() ||
            stripHtml(eventsPage.content) ||
            "",
          ctaLabel: eventCta.label,
          ctaHref: eventCta.href,
          image: eventsImageSrc
            ? {
                src: eventsImageSrc,
                alt: aboutImage?.alt ?? "Private dining room",
              }
            : null,
        }
      : null;

  const sundayCta = sundaySection
    ? resolveSafeCta(
        basePath,
        sundaySection.content.buttonHref ?? "/book",
        pick(sundaySection.content.buttonLabel, lang, lang) ?? "Book a table",
        capabilities,
        TEMPLATE1_PATH_ALIASES
      )
    : null;
  const sundayImageSrc =
    sundaySection?.content.imageUrl ??
    galleryImages[galleryImages.length - 1]?.src ??
    restaurant.coverUrl ??
    "";
  const reserveNow: Template1HomeData["reserveNow"] =
    sundaySection && (pick(sundaySection.content.title, lang, lang) || pick(sundaySection.content.body, lang, lang))
      ? {
          id: "reserve-now",
          eyebrow: pick(sundaySection.content.subtitle, lang, lang) ?? "Featured",
          heading: pick(sundaySection.content.title, lang, lang) ?? restaurant.name,
          description: pick(sundaySection.content.body, lang, lang) ?? "",
          ctaLabel: sundayCta?.label ?? null,
          ctaHref: sundayCta?.href ?? null,
          image: sundayImageSrc
            ? {
                src: sundayImageSrc,
                alt:
                  pick(sundaySection.content.title, lang, lang) ??
                  restaurant.name,
              }
            : null,
        }
      : null;

  const customSections: Template1HomeData["customSections"] = (
    siteData.website.sections ?? []
  )
    .filter(
      (sec) =>
        sec.enabled !== false &&
        sec.type === "custom" &&
        sec.id !== "custom-sunday" &&
        sec.id !== "custom-vouchers"
    )
    .map((sec) => {
      const title = pick(sec.content.title, lang, lang)?.trim() ?? "";
      const body = pick(sec.content.body, lang, lang)?.trim() ?? "";
      if (!title && !body) return null;
      const cta = sec.content.buttonHref
        ? resolveSafeCta(
            basePath,
            sec.content.buttonHref,
            pick(sec.content.buttonLabel, lang, lang),
            capabilities,
            TEMPLATE1_PATH_ALIASES,
            null
          )
        : null;
      return {
        id: sec.id,
        eyebrow: pick(sec.content.subtitle, lang, lang) ?? restaurant.name,
        heading: title || restaurant.name,
        description: body,
        ctaLabel: cta?.label ?? null,
        ctaHref: cta?.href ?? null,
        image: sec.content.imageUrl
          ? {
              src: sec.content.imageUrl,
              alt: title || restaurant.name,
            }
          : null,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const galleryLimit = gallerySection?.content.limit ?? 12;
  const galleryPhotos = galleryImages.slice(0, galleryLimit);
  const galleryHues = [38, 48, 24, 32, 16, 350, 28, 42, 18, 340];
  const gallery: Template1HomeData["gallery"] =
    isHomeSectionEnabled(capabilities, "gallery") && galleryPhotos.length > 0
      ? {
          eyebrow: pick(aboutSection?.content.title, lang, lang) ?? "At the Table",
          title: pick(gallerySection?.content.title, lang, lang) ?? "A look around",
          description:
            pick(aboutSection?.content.body, lang, lang)?.replace(/\n/g, " ") ??
            "",
          items: galleryPhotos.map((photo, index) => ({
            title: photo.alt,
            subtitle: [restaurant.name, mainBranch.address.city]
              .filter(Boolean)
              .join(" · "),
            hue: galleryHues[index % galleryHues.length],
            imageSrc: photo.src,
            imageAlt: photo.alt,
          })),
        }
      : null;

  const cuisineLabel = (restaurant.cuisines ?? [])
    .slice(0, 2)
    .map(formatTagLabel)
    .join(" · ");

  const marqueeSource = [
    restaurant.name,
    mainBranch.address.city,
    ...(restaurant.cuisines ?? []).slice(0, 4).map(formatTagLabel),
    ...(restaurant.dietaryOptions ?? []).slice(0, 3).map(formatTagLabel),
    ...(restaurant.facilities ?? []).slice(0, 3).map(formatTagLabel),
    restaurant.branches.length > 1
      ? `${restaurant.branches.length} Locations`
      : null,
  ]
    .map((entry) => entry?.trim() ?? "")
    .filter(Boolean);
  const marqueeItems = Array.from(new Set(marqueeSource)).slice(0, 10);

  const primaryCuisine = restaurant.cuisines?.[0]
    ? formatTagLabel(restaurant.cuisines[0]).toLowerCase()
    : "seasonal";
  const statementImages = pickDistinctImages(
    [
      galleryImages[1] ? { url: galleryImages[1].src, alt: galleryImages[1].alt } : null,
      galleryImages[3] ? { url: galleryImages[3].src, alt: galleryImages[3].alt } : null,
      galleryImages[4] ? { url: galleryImages[4].src, alt: galleryImages[4].alt } : null,
    ],
    2,
    restaurant.name
  );
  const aboutBodyClean =
    pick(aboutSection?.content.body, lang, lang)?.replace(/\n+/g, " ").trim() ??
    stripHtml(restaurant.description);
  const statement: Template1HomeData["statement"] =
    statementImages.length > 0 || aboutBodyClean
      ? {
          before: "Seasonal",
          middle: mainBranch.address.city
            ? `${primaryCuisine} dining in ${mainBranch.address.city},`
            : `${primaryCuisine} cooking,`,
          after: "made for unhurried evenings.",
          images: statementImages.map((photo) => ({
            src: photo.src,
            alt: photo.alt,
          })),
          body: aboutBodyClean,
        }
      : null;

  const reviewsMeta = {
    rating:
      typeof restaurant.reviews?.rating === "number" &&
      restaurant.reviews.rating > 0
        ? restaurant.reviews.rating
        : null,
    count:
      typeof restaurant.reviews?.count === "number"
        ? restaurant.reviews.count
        : homeTestimonials.length,
  };

  return {
    chrome,
    welcomePrefix: [mainBranch.address.city, cuisineLabel]
      .filter(Boolean)
      .join(" · "),
    welcomeSubjectPrefix: "",
    brandName: restaurant.name,
    heroTitle: pick(heroSection?.content.title, lang, lang) ?? restaurant.name,
    heroSubtitle:
      pick(heroSection?.content.subtitle, lang, lang) ??
      stripHtml(restaurant.description),
    heroImage: heroImageSrc
      ? {
          src: heroImageSrc,
          alt:
            restaurant.images.find((img) => img.kind === "COVER")?.alt ??
            `${restaurant.name} dining room`,
        }
      : null,
    viewMenuButtonLabel: viewMenuCta?.label ?? "View menu",
    menuHref: viewMenuCta?.href ?? menuHref,
    reserveHref: chrome.reserveHref,
    reserveButtonLabel: chrome.reserveButtonLabel,
    menuCategories: buildMenuCategories(bundle),
    carouselItems: buildCarouselItems(bundle),
    privateEvents,
    reserveNow,
    customSections,
    gallery,
    marqueeItems,
    statement,
    testimonials: homeTestimonials,
    reviewsMeta,
  };
}

export interface Template1MenuPageData {
  chrome: Template1ChromeData;
  restaurant: UmarellaRestaurant;
  menus: UmarellaMenuItem[];
}

export async function getTemplate1MenuPageData(
  siteCtx?: SiteContext
): Promise<Template1MenuPageData | null> {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasMenuPage) return null;
  const basePath = resolveBasePath(siteCtx);

  return {
    chrome: buildChromeFromBundle(bundle, basePath),
    restaurant: bundle.restaurant,
    menus: bundle.menus.menus,
  };
}

export interface Template1ReservePageData {
  chrome: Template1ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  dishesOfDay: Template1DishOfDayData[];
  testimonials: Template1Testimonial[];
  initialBranchSlug?: string;
}

export async function getTemplate1ReservePageData(
  siteCtx?: SiteContext,
  initialBranchSlug?: string
): Promise<Template1ReservePageData | null> {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasReservations) return null;

  const initialAvailability = await fetchUmarellaAvailability(bundle.ctx);
  if (!initialAvailability) return null;

  const basePath = resolveBasePath(siteCtx);
  return {
    chrome: buildChromeFromBundle(bundle, basePath),
    restaurant: bundle.restaurant,
    initialAvailability,
    dishesOfDay: buildDishesOfDay(bundle, basePath),
    testimonials: readTestimonials(bundle),
    initialBranchSlug,
  };
}

export interface Template1BlogIndexData {
  chrome: Template1ChromeData;
  posts: UmarellaPostSummary[];
}

export async function getTemplate1BlogIndexData(
  siteCtx?: SiteContext
): Promise<Template1BlogIndexData | null> {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasBlog) return null;

  return {
    chrome: buildChromeFromBundle(bundle, resolveBasePath(siteCtx)),
    posts: bundle.posts.data,
  };
}

export interface Template1BlogPostData {
  chrome: Template1ChromeData;
  post: UmarellaPostDetail;
}

export async function getTemplate1BlogPostData(
  slug: string,
  siteCtx?: SiteContext
): Promise<Template1BlogPostData | null> {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasBlog) return null;

  const post = await fetchUmarellaPost(bundle.ctx, slug);
  if (!post) return null;

  return {
    chrome: buildChromeFromBundle(bundle, resolveBasePath(siteCtx)),
    post,
  };
}

export interface Template1ContactData {
  chrome: Template1ChromeData;
  restaurant: UmarellaRestaurant;
  whatsapp: { phone: string; message?: string } | null;
  faq: Template1FaqData | null;
}

export async function getTemplate1ContactData(
  siteCtx?: SiteContext
): Promise<Template1ContactData | null> {
  const bundle = await resolveBundle(siteCtx);
  if (!bundle.capabilities.hasContactPage) return null;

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
    chrome: buildChromeFromBundle(bundle, resolveBasePath(siteCtx)),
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

export interface Template1CmsPageData {
  chrome: Template1ChromeData;
  page: UmarellaPageDetail;
  blockContext: Template1BlocksContext;
  extraBlocks: UmarellaBlock[];
  featuresSection: Template1FeaturesSectionData | null;
}

async function resolveCmsPage(
  bundle: UmarellaSiteBundle,
  slug: string
): Promise<UmarellaPageDetail | null> {
  if (slug === "about") {
    if (!bundle.capabilities.hasAboutPage || !bundle.aboutPage) return null;
    return bundle.aboutPage;
  }
  if (slug === "private-events" || slug === "events") {
    if (!bundle.capabilities.hasEventsPage || !bundle.eventsPage) return null;
    return curateEventsPage(bundle.eventsPage);
  }
  if (slug === "privacy") {
    if (!bundle.capabilities.hasPrivacyPage || !bundle.privacyPage) return null;
    return bundle.privacyPage;
  }
  if (slug === "menu" || slug === "reserve" || slug === "book" || slug === "blog" || slug === "contact") {
    // Dedicated routes own these paths.
    return null;
  }
  if (!entryPageSlugs(bundle.restaurant).has(slug)) return null;

  return fetchUmarellaPage(bundle.ctx, slug);
}

export async function getTemplate1CmsPageData(
  slug: string,
  siteCtx?: SiteContext
): Promise<Template1CmsPageData | null> {
  const basePath = resolveBasePath(siteCtx);
  const bundle = await resolveBundle(siteCtx);
  const page = await resolveCmsPage(bundle, slug);
  if (!page) return null;

  const blockTypes = new Set(page.blocks.map((block) => block.type));
  const mainBranch = getMainBranch(bundle.restaurant);
  const branchDishes = bundle.menus.menus.filter(
    (item) => item.branchId === mainBranch.id
  );
  const orderedDishes = [
    ...branchDishes.filter((item) => item.featured),
    ...branchDishes.filter((item) => !item.featured),
  ];

  const extraBlocks: UmarellaBlock[] = [];
  const featuresSection = null;

  return {
    chrome: buildChromeFromBundle(bundle, basePath),
    page,
    blockContext: {
      restaurant: bundle.restaurant,
      dishes: orderedDishes,
      posts: blockTypes.has("Posts") ? bundle.posts.data : [],
      basePath,
      capabilities: bundle.capabilities,
    },
    extraBlocks,
    featuresSection,
  };
}

export async function getTemplate1Metadata(
  path: string[],
  siteCtx?: SiteContext
): Promise<Metadata> {
  const bundle = await resolveBundle(siteCtx);
  const { site: siteData, restaurant, capabilities } = bundle;
  const mainBranch = getMainBranch(restaurant);
  const lang = langFor(restaurant);

  const resolvedHomeSeo = resolveWebsiteSeo(siteData.website.seo, "home", lang, lang);
  const rawSeoTitle = resolvedHomeSeo.title?.trim();
  const rawSeoDesc = resolvedHomeSeo.description?.trim();
  const seoMatchesBrand = Boolean(
    rawSeoTitle &&
      rawSeoTitle.toLowerCase().includes(restaurant.name.toLowerCase())
  );
  const homeTitle = seoMatchesBrand
    ? rawSeoTitle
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
    if (!capabilities.hasAboutPage || !bundle.aboutPage) return {};
    return {
      title: `${bundle.aboutPage.seo?.title || bundle.aboutPage.title || "About"} · ${restaurant.name}`,
      description:
        bundle.aboutPage.seo?.description ||
        bundle.aboutPage.excerpt ||
        defaultDescription,
    };
  }

  if ((first === "private-events" || first === "events") && path.length === 1) {
    if (!capabilities.hasEventsPage || !bundle.eventsPage) return {};
    return {
      title: `${bundle.eventsPage.seo?.title || bundle.eventsPage.title || "Private Events"} · ${restaurant.name}`,
      description:
        bundle.eventsPage.seo?.description ||
        bundle.eventsPage.excerpt ||
        defaultDescription,
    };
  }

  if (first === "privacy" && path.length === 1) {
    if (!capabilities.hasPrivacyPage || !bundle.privacyPage) return {};
    return {
      title: `${bundle.privacyPage.seo?.title || bundle.privacyPage.title || "Privacy Policy"} · ${restaurant.name}`,
      description:
        bundle.privacyPage.seo?.description ||
        bundle.privacyPage.excerpt ||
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
      title: `Journal · ${restaurant.name}`,
      description: defaultDescription,
    };
  }

  if (first === "blog" && second && path.length === 2) {
    if (!capabilities.hasBlog) return {};
    const post = await fetchUmarellaPost(bundle.ctx, second);
    if (!post) return {};
    return {
      title: `${post.seo?.title || post.title} · ${restaurant.name}`,
      description: post.seo?.description || post.excerpt || defaultDescription,
    };
  }

  return {};
}
