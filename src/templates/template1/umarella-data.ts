import { cacheLife, cacheTag } from "next/cache";
import { umarella } from "@/shared/umarella-demo";
import {
  buildDoormatFooterData,
  formatBranchHours,
  formatMoney,
  getMainBranch,
  groupMenuItems,
  pick,
  siteHref,
  stripHtml,
} from "@/shared/umarella-helpers";
import type {
  UmarellaAvailabilityResponse,
  UmarellaBlock,
  UmarellaMenusResponse,
  UmarellaPageDetail,
  UmarellaPostDetail,
  UmarellaPostsResponse,
  UmarellaRestaurant,
  UmarellaSiteResponse,
} from "@/shared/umarella-types";
import type {
  Template1CarouselItem,
  Template1ChromeData,
  Template1DishOfDayData,
  Template1FeaturesSectionData,
  Template1HomeData,
  Template1MenuCategory,
  Template1NavItem,
} from "./data";

export const TEMPLATE1_BASE_PATH = "/templates/template1";
export const TEMPLATE1_PATH_ALIASES: Record<string, string> = {
  "/book": "/reserve",
};

export function resolveTemplate1Href(href: string | undefined | null): string {
  return (
    siteHref(TEMPLATE1_BASE_PATH, href, TEMPLATE1_PATH_ALIASES) ??
    TEMPLATE1_BASE_PATH
  );
}

const SLUG = "demo";
const HOST = "demo.localhost";

export async function getUmarellaSite(): Promise<UmarellaSiteResponse> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "website");
  return umarella<UmarellaSiteResponse>(
    `/v1/public/sites/resolve?host=${HOST}`
  );
}

export async function getUmarellaRestaurant(): Promise<UmarellaRestaurant> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "restaurant");
  return umarella<UmarellaRestaurant>(`/v1/public/restaurants/${SLUG}`);
}

export async function getUmarellaMenus(): Promise<UmarellaMenusResponse> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "menus");
  return umarella<UmarellaMenusResponse>(`/v1/public/restaurants/${SLUG}/menus`);
}

export async function getUmarellaPosts(): Promise<UmarellaPostsResponse> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "posts");
  return umarella<UmarellaPostsResponse>(`/v1/public/restaurants/${SLUG}/posts`);
}

export async function getUmarellaPost(
  slug: string
): Promise<UmarellaPostDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "posts", `post:${slug}`);
  try {
    return await umarella<UmarellaPostDetail>(
      `/v1/public/restaurants/${SLUG}/posts/${slug}`
    );
  } catch {
    return null;
  }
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

async function getRawUmarellaPage(
  slug: string
): Promise<UmarellaPageDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "pages", `raw-page:${slug}`);
  try {
    return await umarella<UmarellaPageDetail>(
      `/v1/public/restaurants/${SLUG}/pages/${slug}`
    );
  } catch {
    return null;
  }
}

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

export async function getUmarellaPage(
  slug: string
): Promise<UmarellaPageDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "pages", `page:${slug}`);
  const page = await getRawUmarellaPage(slug);
  if (!page) return null;

  if (slug === "private-events") {
    const curatedBlocks = page.blocks.flatMap((block) => {
      if (PRIVATE_EVENTS_EXCLUDED_BLOCKS.has(block.type)) return [];
      if (block.type === "Grid") return OCCASION_PACKAGES_BLOCKS;
      return [block];
    });
    return {
      ...page,
      blocks: curatedBlocks,
    };
  }

  return page;
}

export async function getTemplate1AboutTeamBlocks(): Promise<UmarellaBlock[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "pages", "about-team");
  const raw = await getRawUmarellaPage("private-events");
  if (!raw) return [];
  return raw.blocks.filter((block) => block.type === "Team");
}

export async function getTemplate1FeaturesSection(): Promise<Template1FeaturesSectionData | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "pages", "about-features");
  const [siteData, restaurantData] = await Promise.all([
    getUmarellaSite(),
    getUmarellaRestaurant(),
  ]);
  const mainBranch = getMainBranch(restaurantData);
  const lang = mainBranch.defaultLocale || "en";
  const featuresSectionRaw = siteData.website.sections.find(
    (s) => s.enabled && (s.id === "features" || s.type === "features")
  );
  const items =
    featuresSectionRaw?.content.items
      ?.map((item) => ({
        title: pick(item.title, lang, lang) ?? "",
        text: pick(item.text, lang, lang) ?? "",
        imageUrl: item.imageUrl ?? null,
      }))
      .filter((item) => item.title || item.text) ?? [];

  if (items.length === 0) return null;
  return {
    eyebrow:
      pick(featuresSectionRaw?.content.subtitle, lang, lang) ?? "Kitchen standards",
    title:
      pick(featuresSectionRaw?.content.title, lang, lang) ?? "From the hearth",
    items,
  };
}

export interface Template1Testimonial {
  quote: string;
  name: string;
}

export async function getTemplate1Testimonials(): Promise<
  Template1Testimonial[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "pages", "testimonials");
  const raw = await getRawUmarellaPage("private-events");
  if (!raw) return [];

  for (const block of raw.blocks) {
    if (block.type === "Section" && Array.isArray(block.props.content)) {
      const nested = (block.props.content as UmarellaBlock[]).find(
        (b) => b.type === "Testimonials"
      );
      if (nested && Array.isArray(nested.props.items)) {
        return nested.props.items as Template1Testimonial[];
      }
    }
    if (block.type === "Testimonials" && Array.isArray(block.props.items)) {
      return block.props.items as Template1Testimonial[];
    }
  }
  return [];
}

export interface Template1FaqData {
  title: string;
  items: { question: string; answer: string }[];
}

export async function getTemplate1ContactData(): Promise<{
  chrome: Template1ChromeData;
  restaurant: UmarellaRestaurant;
  whatsapp: { phone: string; message?: string } | null;
  faq: Template1FaqData | null;
}> {
  const [chrome, siteData, restaurant, rawEvents] = await Promise.all([
    getTemplate1ChromeData(),
    getUmarellaSite(),
    getUmarellaRestaurant(),
    getRawUmarellaPage("private-events"),
  ]);

  const faqBlock = rawEvents?.blocks.find((block) => block.type === "Faq");
  const faqItems = Array.isArray(faqBlock?.props.items)
    ? (faqBlock.props.items as { question: string; answer: string }[])
    : [];

  return {
    chrome,
    restaurant,
    whatsapp: siteData.website.integrations?.whatsapp ?? null,
    faq:
      faqItems.length > 0
        ? {
            title:
              typeof faqBlock?.props.title === "string"
                ? faqBlock.props.title
                : "Questions",
            items: faqItems,
          }
        : null,
  };
}

export async function getUmarellaInitialAvailability(
  date = "2026-12-18",
  partySize = 2
): Promise<UmarellaAvailabilityResponse> {
  "use cache";
  cacheLife("minutes");
  cacheTag("umarella-demo", "availability");
  return umarella<UmarellaAvailabilityResponse>(
    `/v1/public/restaurants/${SLUG}/availability?date=${date}&partySize=${partySize}`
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

export async function getTemplate1ChromeData(): Promise<Template1ChromeData> {
  const [siteData, restaurantData, postsData] = await Promise.all([
    getUmarellaSite(),
    getUmarellaRestaurant(),
    getUmarellaPosts(),
  ]);

  const mainBranch = getMainBranch(restaurantData);
  const lang = mainBranch.defaultLocale || "en";
  const hasBookableBranch = restaurantData.branches.some(
    (branch) => branch.booking.enabled
  );

  const headerNav = siteData.website.navigation.header;
  const rawNavItems =
    headerNav?.mode === "MANUAL" && headerNav.items?.length
      ? headerNav.items
      : [
          { label: { en: "Home" }, href: "/" },
          { label: { en: "Menu" }, href: "/menu" },
          ...restaurantData.entryPages
            .filter((page) => page.showInNav)
            .map((page) => ({
              label: { en: page.title },
              href: `/${page.slug}`,
            })),
          ...(restaurantData.hasPosts
            ? [{ label: { en: "Journal" }, href: "/blog" }]
            : []),
        ];

  const navItems: Template1NavItem[] = [];
  let hasAboutLink = false;

  const hasAboutInMenu =
    rawNavItems.some(
      (n) =>
        n.href === "/about" ||
        n.children?.some((child) => child.href === "/about")
    ) || restaurantData.entryPages.some((p) => p.slug === "about");

  for (const [idx, item] of rawNavItems.entries()) {
    const resolvedParentHref = resolveTemplate1Href(item.href);
    const remainingChildren: { label: string; href: string }[] = [];

    for (const child of item.children ?? []) {
      const resolvedChildHref = resolveTemplate1Href(child.href);
      // Promote `/about` ("Our story") to a top-level "About Us" main link
      if (child.href === "/about") {
        if (!hasAboutLink) {
          hasAboutLink = true;
          navItems.push({
            id: "nav-about",
            label: "About Us",
            href: resolvedChildHref,
            icon: "info",
          });
        }
        continue;
      }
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

    navItems.push({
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
      !rawNavItems.some((n) => n.href === "/about")
    ) {
      hasAboutLink = true;
      navItems.push({
        id: "nav-about",
        label: "About Us",
        href: resolveTemplate1Href("/about"),
        icon: "info",
      });
    }
  }

  if (!hasAboutLink && hasAboutInMenu) {
    navItems.push({
      id: "nav-about",
      label: "About Us",
      href: resolveTemplate1Href("/about"),
      icon: "info",
    });
  }

  if (hasBookableBranch && siteData.website.navigation.ctas?.book !== false) {
    navItems.push({
      id: "nav-reserve",
      label: "Reserve",
      href: `${TEMPLATE1_BASE_PATH}/reserve`,
      icon: "calendar",
    });
  }

  navItems.push({
    id: "nav-contact",
    label: "Contact",
    href: `${TEMPLATE1_BASE_PATH}/contact`,
    icon: "mail",
  });

  const footerConfig = siteData.website.navigation.footer;
  const columns =
    footerConfig?.columns?.map((col) => ({
      title: pick(col.title, lang, lang) ?? "Links",
      links: col.links
        .map((link) => {
          const resolved = siteHref(
            TEMPLATE1_BASE_PATH,
            link.href,
            TEMPLATE1_PATH_ALIASES
          );
          if (!resolved) return null;
          return {
            label:
              link.href === "/about"
                ? "About Us"
                : (pick(link.label, lang, lang) ?? link.href),
            href: resolved,
          };
        })
        .filter((link): link is { label: string; href: string } =>
          Boolean(link)
        ),
    })) ?? [];

  if (restaurantData.hasPosts) {
    columns.push({
      title: "Journal",
      links: [
        { label: "Latest Stories", href: `${TEMPLATE1_BASE_PATH}/blog` },
        {
          label: "Private Events",
          href: `${TEMPLATE1_BASE_PATH}/private-events`,
        },
        {
          label: "Contact & FAQ",
          href: `${TEMPLATE1_BASE_PATH}/contact`,
        },
      ],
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
      : Object.entries(restaurantData.socials)
          .filter(([, url]) => Boolean(url && /^https:/.test(url)))
          .map(([key, url]) => ({
            label: socialLabels[key] ?? key,
            href: url as string,
          }));

  return {
    brandName: restaurantData.name,
    menuButtonLabel: "Menu",
    reserveButtonLabel: "Reserve",
    menuDescription:
      pick(footerConfig?.text, lang, lang) ??
      stripHtml(restaurantData.description),
    homeHref: TEMPLATE1_BASE_PATH,
    reserveHref: hasBookableBranch ? `${TEMPLATE1_BASE_PATH}/reserve` : null,
    navItems,
    doormatFooter: buildDoormatFooterData(
      TEMPLATE1_BASE_PATH,
      siteData,
      restaurantData,
      postsData.data
    ),
    footer: {
      tagline:
        pick(footerConfig?.text, lang, lang) ??
        stripHtml(restaurantData.description),
      hours: formatBranchHours(mainBranch),
      location: {
        branchName: mainBranch.name,
        addressLine1: mainBranch.address.line1,
        addressLine2: mainBranch.address.line2,
        cityLine: `${mainBranch.address.postalCode} ${mainBranch.address.city}`,
        phone: mainBranch.phone,
        email: mainBranch.email,
      },
      columns,
      socials,
      copyright: `© ${siteData.website.publishedAt?.slice(0, 4) ?? "2026"} ${restaurantData.name}. All rights reserved.`,
    },
  };
}

export async function getTemplate1DishesOfDay(): Promise<
  Template1DishOfDayData[]
> {
  const menusData = await getUmarellaMenus();
  return menusData.menus
    .filter((item) => item.dishOfDay && !item.soldOut)
    .map((item) => ({
      branchId: item.branchId,
      name: item.name,
      description:
        item.description ?? "Today's featured cut from the hearth.",
      price: formatMoney(item.price),
      imageUrl: item.imageUrl,
      href: `${TEMPLATE1_BASE_PATH}/menu`,
    }));
}

export async function getTemplate1HomeData(): Promise<Template1HomeData> {
  const [chrome, siteData, restaurantData, menusData, privateEventsPage] =
    await Promise.all([
      getTemplate1ChromeData(),
      getUmarellaSite(),
      getUmarellaRestaurant(),
      getUmarellaMenus(),
      getUmarellaPage("private-events"),
    ]);

  const mainBranch = getMainBranch(restaurantData);
  const lang = mainBranch.defaultLocale || "en";
  const sections = siteData.website.sections.filter((s) => s.enabled);
  const findSection = (idOrType: string) =>
    sections.find((s) => s.id === idOrType || s.type === idOrType);

  const heroSection = findSection("hero");
  const aboutSection = findSection("about");
  const sundaySection = findSection("custom-sunday");
  const gallerySection = findSection("gallery");

  const mainBranchDishes = menusData.menus.filter(
    (item) => item.branchId === mainBranch.id
  );

  // Group main branch dishes into showcase categories (prefer groups with photos)
  const grouped = groupMenuItems(mainBranchDishes);
  const showcaseGroups = grouped
    .filter((group) => group.imageUrl !== null)
    .slice(0, 5);

  const fallbackGalleryImages = restaurantData.images.filter(
    (img) => img.kind !== "COVER"
  );

  const menuCategories: Template1MenuCategory[] = showcaseGroups.map(
    (group, idx) => {
      const sampleNames = group.items
        .slice(0, 3)
        .map((item) => item.name)
        .join(", ");
      return {
        id: group.id,
        title: group.title,
        description: sampleNames,
        image: {
          src:
            group.imageUrl ??
            fallbackGalleryImages[idx % fallbackGalleryImages.length]?.url ??
            restaurantData.coverUrl ??
            "",
          alt: `${group.title} at ${restaurantData.name}`,
        },
      };
    }
  );

  // Featured carousel items from main branch dishes with images
  const featuredWithImages = mainBranchDishes.filter(
    (item) => item.featured && item.imageUrl && !item.soldOut
  );
  const carouselSource = (
    featuredWithImages.length ? featuredWithImages : mainBranchDishes.filter((i) => i.imageUrl)
  ).slice(0, 6);

  const carouselItems: Template1CarouselItem[] = carouselSource.map((item) => {
    const groupLabel = item.group?.name ?? "From the Grill";
    const priceLabel = item.offer
      ? `${formatMoney({ amountMinor: item.offer.salePriceMinor, currency: item.price.currency })} (was ${formatMoney(item.price)})`
      : formatMoney(item.price);
    return {
      id: item.id,
      eyebrow: `${groupLabel} · ${priceLabel}`,
      title: item.name,
      description:
        item.description ??
        pick(aboutSection?.content.body, lang, lang) ??
        "Prepared over oak charcoal.",
      image: {
        src: item.imageUrl ?? restaurantData.coverUrl ?? "",
        alt: item.name,
      },
    };
  });

  const galleryLimit = gallerySection?.content.limit ?? 12;
  const galleryPhotos = fallbackGalleryImages.slice(0, galleryLimit);
  const galleryHues = [38, 48, 24, 32, 16, 350, 28, 42, 18, 340];

  const aboutImage =
    restaurantData.images.find((i) => i.alt.toLowerCase().includes("grill")) ??
    fallbackGalleryImages[2] ??
    fallbackGalleryImages[0];

  return {
    chrome,
    welcomePrefix: `${mainBranch.address.city} · Oak charcoal grill`,
    welcomeSubjectPrefix: "",
    brandName: restaurantData.name,
    heroTitle:
      pick(heroSection?.content.title, lang, lang) ?? restaurantData.name,
    heroSubtitle:
      pick(heroSection?.content.subtitle, lang, lang) ??
      stripHtml(restaurantData.description),
    heroImage: {
      src:
        heroSection?.content.imageUrl ??
        restaurantData.coverUrl ??
        fallbackGalleryImages[0]?.url ??
        "",
      alt:
        restaurantData.images.find((i) => i.kind === "COVER")?.alt ??
        `${restaurantData.name} dining room`,
    },
    viewMenuButtonLabel:
      pick(heroSection?.content.buttonLabel, lang, lang) ?? "View menu",
    menuHref: resolveTemplate1Href(heroSection?.content.buttonHref ?? "/menu"),
    menuCategories,
    carouselItems,
    privateEvents: {
      id: "private-events",
      eyebrow: "Private Events",
      heading: privateEventsPage?.title ?? "Private events",
      description:
        privateEventsPage?.excerpt ??
        "A room of your own for up to 40 guests, upstairs with its own bar and custom seasonal menus.",
      ctaLabel: "Explore Room",
      ctaHref: `${TEMPLATE1_BASE_PATH}/private-events`,
      image: {
        src: aboutImage?.url ?? restaurantData.coverUrl ?? "",
        alt: aboutImage?.alt ?? "Private dining room",
      },
    },
    reserveNow: {
      id: "reserve-now",
      eyebrow: "Sunday Tradition",
      heading:
        pick(sundaySection?.content.title, lang, lang) ?? "Sunday lunch",
      description:
        pick(sundaySection?.content.body, lang, lang) ??
        "Three courses and a glass of wine, served family style.",
      ctaLabel:
        pick(sundaySection?.content.buttonLabel, lang, lang) ?? "Book a table",
      ctaHref: resolveTemplate1Href(
        sundaySection?.content.buttonHref ?? "/book"
      ),
      image: {
        src:
          sundaySection?.content.imageUrl ??
          fallbackGalleryImages[fallbackGalleryImages.length - 1]?.url ??
          restaurantData.coverUrl ??
          "",
        alt: pick(sundaySection?.content.title, lang, lang) ?? "Sunday lunch",
      },
    },
    gallery: {
      eyebrow: pick(aboutSection?.content.title, lang, lang) ?? "At the Table",
      title:
        pick(gallerySection?.content.title, lang, lang) ?? "A look around",
      description:
        pick(aboutSection?.content.body, lang, lang)?.replace(/\n/g, " ") ??
        "Move the pointer across the strip, or use the arrow keys to explore our dining room and grill.",
      items: galleryPhotos.map((photo, index) => ({
        title: photo.alt,
        subtitle: `${restaurantData.name} · ${mainBranch.address.city}`,
        hue: galleryHues[index % galleryHues.length],
        imageSrc: photo.url,
        imageAlt: photo.alt,
      })),
    },
  };
}
