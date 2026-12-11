import { cacheLife, cacheTag } from "next/cache";
import { umarella } from "@/shared/umarella-demo";
import {
  formatBranchHours,
  formatMoney,
  formatTagLabel,
  getMainBranch,
  pick,
  siteHref,
  stripHtml,
} from "@/shared/umarella-helpers";
import type {
  UmarellaMenusResponse,
  UmarellaPageDetail,
  UmarellaRestaurant,
  UmarellaSiteResponse,
} from "@/shared/umarella-types";
import type {
  Template2ChromeData,
  Template2HeroDish,
  Template2HomeData,
  Template2MenuBranch,
  Template2MenuCardItem,
  Template2MenuCategoryKey,
  Template2MenuCategorySection,
  Template2MenuPageData,
  Template2NavItem,
} from "./data";

export const TEMPLATE2_BASE_PATH = "/templates/template2";
export const TEMPLATE2_PATH_ALIASES: Record<string, string> = {
  "/book": "/reserve",
};

export function resolveTemplate2Href(href: string | undefined | null): string {
  return (
    siteHref(TEMPLATE2_BASE_PATH, href, TEMPLATE2_PATH_ALIASES) ??
    TEMPLATE2_BASE_PATH
  );
}

const SLUG = "demo";
const HOST = "demo.localhost";

async function getUmarellaSite(): Promise<UmarellaSiteResponse> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "website");
  return umarella<UmarellaSiteResponse>(
    `/v1/public/sites/resolve?host=${HOST}`
  );
}

async function getUmarellaRestaurant(): Promise<UmarellaRestaurant> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "restaurant");
  return umarella<UmarellaRestaurant>(`/v1/public/restaurants/${SLUG}`);
}

async function getUmarellaMenus(): Promise<UmarellaMenusResponse> {
  "use cache";
  cacheLife("hours");
  cacheTag("umarella-demo", "menus");
  return umarella<UmarellaMenusResponse>(`/v1/public/restaurants/${SLUG}/menus`);
}

async function getUmarellaPage(slug: string): Promise<UmarellaPageDetail | null> {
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

export async function getTemplate2ChromeData(): Promise<Template2ChromeData> {
  const [siteData, restaurantData] = await Promise.all([
    getUmarellaSite(),
    getUmarellaRestaurant(),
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

  const navItems: Template2NavItem[] = [];
  const seenHrefs = new Set<string>();

  const pushNavItem = (id: string, label: string, href: string) => {
    if (seenHrefs.has(href)) return;
    seenHrefs.add(href);
    navItems.push({ id, label, href });
  };

  for (const [idx, item] of rawNavItems.entries()) {
    const resolvedParentHref = resolveTemplate2Href(item.href);
    const parentLabel =
      item.href === "/about"
        ? "About Us"
        : (pick(item.label, lang, lang) ?? "Link");
    pushNavItem(`nav-${idx}`, parentLabel, resolvedParentHref);

    for (const [childIdx, child] of (item.children ?? []).entries()) {
      const resolvedChildHref = resolveTemplate2Href(child.href);
      const childLabel =
        child.href === "/about"
          ? "About Us"
          : (pick(child.label, lang, lang) ?? "Page");
      pushNavItem(`nav-${idx}-${childIdx}`, childLabel, resolvedChildHref);
    }
  }

  if (restaurantData.entryPages.some((p) => p.slug === "about")) {
    pushNavItem("nav-about", "About Us", resolveTemplate2Href("/about"));
  }

  if (hasBookableBranch && siteData.website.navigation.ctas?.book !== false) {
    pushNavItem(
      "nav-reservations",
      "Reservations",
      `${TEMPLATE2_BASE_PATH}/reserve`
    );
  }

  pushNavItem("nav-contact", "Contact", `${TEMPLATE2_BASE_PATH}/contact`);

  const footerConfig = siteData.website.navigation.footer;
  const columns =
    footerConfig?.columns?.map((col) => ({
      title: pick(col.title, lang, lang) ?? "Links",
      links: col.links
        .map((link) => {
          const resolved = siteHref(
            TEMPLATE2_BASE_PATH,
            link.href,
            TEMPLATE2_PATH_ALIASES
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
      title: "Explore",
      links: [
        { label: "Journal", href: `${TEMPLATE2_BASE_PATH}/blog` },
        { label: "Private Events", href: `${TEMPLATE2_BASE_PATH}/private-events` },
        { label: "Contact", href: `${TEMPLATE2_BASE_PATH}/contact` },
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
    homeHref: TEMPLATE2_BASE_PATH,
    reserveHref: hasBookableBranch ? `${TEMPLATE2_BASE_PATH}/reserve` : null,
    reserveLabel: "Book a table",
    navItems,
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
      cuisines: restaurantData.cuisines.map(formatTagLabel),
      copyright: `© ${siteData.website.publishedAt?.slice(0, 4) ?? "2026"} ${restaurantData.name}. All rights reserved.`,
    },
  };
}

export async function getTemplate2HomeData(): Promise<Template2HomeData> {
  const [chrome, siteData, restaurantData, menusData, aboutPage, eventsPage] =
    await Promise.all([
      getTemplate2ChromeData(),
      getUmarellaSite(),
      getUmarellaRestaurant(),
      getUmarellaMenus(),
      getUmarellaPage("about"),
      getUmarellaPage("private-events"),
    ]);

  const mainBranch = getMainBranch(restaurantData);
  const lang = mainBranch.defaultLocale || "en";
  const sections = siteData.website.sections.filter((s) => s.enabled);
  const gallerySection = sections.find(
    (s) => s.id === "gallery" || s.type === "gallery"
  );
  const menuSection = sections.find(
    (s) => s.id === "menu" || s.type === "menu"
  );
  const heroSection = sections.find(
    (s) => s.id === "hero" || s.type === "hero"
  );
  const aboutSection = sections.find(
    (s) => s.id === "about" || s.type === "about"
  );

  const mainBranchDishes = menusData.menus.filter(
    (item) => item.branchId === mainBranch.id && !item.soldOut && item.imageUrl
  );

  const seenImages = new Set<string>();
  const pickedDishes: Template2HeroDish[] = [];
  const prioritized = [
    ...mainBranchDishes.filter((d) => d.featured),
    ...mainBranchDishes.filter((d) => !d.featured),
  ];

  for (const item of prioritized) {
    if (!item.imageUrl || seenImages.has(item.imageUrl)) continue;
    seenImages.add(item.imageUrl);
    const activePrice = item.offer
      ? formatMoney({
          amountMinor: item.offer.salePriceMinor,
          currency: item.price.currency,
        })
      : formatMoney(item.price);

    pickedDishes.push({
      id: item.id,
      name: item.name,
      price: activePrice,
      badgeText:
        item.offer?.label ?? (item.dishOfDay ? "Dish of the day" : activePrice),
      imageUrl: item.imageUrl,
      alt: item.name,
    });
    if (pickedDishes.length === 3) break;
  }

  const rawDescription = stripHtml(restaurantData.description);
  const heroSubtitle =
    pick(heroSection?.content.subtitle, lang, lang) ?? rawDescription;

  const statsBlock = eventsPage?.blocks.find((b) => b.type === "Stats");
  const statsItems = Array.isArray(statsBlock?.props.items)
    ? (statsBlock.props.items as { value?: string; label?: string }[])
    : [];
  const yearsStat = statsItems.find((item) =>
    item.label?.toLowerCase().includes("year")
  );

  const aboutSectionBody =
    pick(aboutSection?.content.body, lang, lang)?.replace(/\n/g, " ") ?? "";
  const aboutPageText = stripHtml(aboutPage?.content);
  const aboutParagraphs = [
    aboutSectionBody || rawDescription,
    aboutPage?.excerpt && aboutPageText
      ? `${aboutPage.excerpt} ${aboutPageText}`
      : aboutPageText || rawDescription,
  ].filter(Boolean);

  const aboutImageUrl =
    aboutPage?.coverUrl ??
    restaurantData.images.find((img) => img.url.includes("about"))?.url ??
    restaurantData.images[1]?.url ??
    restaurantData.coverUrl ??
    "";

  const aboutImageAlt =
    restaurantData.images.find((img) => img.url === aboutImageUrl)?.alt ??
    `${restaurantData.name} dining counter`;

  const popularLimit = menuSection?.content.limit ?? 8;
  const popularSource = prioritized.slice(0, popularLimit);
  const popularItems = popularSource.map((item) => {
    const activePrice = formatMoney(
      item.offer
        ? {
            amountMinor: item.offer.salePriceMinor,
            currency: item.price.currency,
          }
        : item.price
    );

    const tag =
      item.spiceLevel >= 2
        ? ({ label: "Hot", tone: "hot" } as const)
        : item.dietary.includes("vegan")
          ? ({ label: "Vegan", tone: "vegan" } as const)
          : item.dietary.includes("vegetarian")
            ? ({ label: "Vegetarian", tone: "vegan" } as const)
            : null;

    return {
      id: item.id,
      name: item.name,
      description:
        item.description ?? "Prepared fresh daily over oak charcoal.",
      price: activePrice,
      imageUrl: item.imageUrl ?? "",
      tag,
    };
  });

  const galleryLimit = gallerySection?.content.limit ?? 12;
  const aspectPattern: ("portrait" | "landscape" | "square" | "tall")[] = [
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
  const galleryPhotos = restaurantData.images.slice(0, galleryLimit);
  const galleryItems = galleryPhotos.map((photo, index) => ({
    id: `gallery-${index}`,
    src: photo.url,
    alt: photo.alt,
    aspect: aspectPattern[index % aspectPattern.length],
  }));

  return {
    chrome,
    eyebrow: `${mainBranch.address.city} · Oak charcoal grill`,
    headline:
      pick(heroSection?.content.title, lang, lang) ?? restaurantData.name,
    subtitle: heroSubtitle,
    primaryCta: {
      label: pick(heroSection?.content.buttonLabel, lang, lang) ?? "Our menu",
      href: resolveTemplate2Href(heroSection?.content.buttonHref ?? "/menu"),
    },
    dishes: pickedDishes,
    callouts: {
      top: pickedDishes[1]
        ? `${pickedDishes[1].name} · ${pickedDishes[1].price}`
        : "Fresh from the grill",
      bottom: pickedDishes[2]
        ? `${pickedDishes[2].name} · ${pickedDishes[2].badgeText}`
        : "Oak charcoal daily",
    },
    about: {
      heading:
        pick(aboutSection?.content.title, lang, lang) ??
        "Every flavour tells a story",
      paragraphs: aboutParagraphs,
      image: {
        src: aboutImageUrl,
        alt: aboutImageAlt,
      },
      experience: {
        value: yearsStat?.value ?? "17",
        label: "Years\nExperience",
      },
      signOff: `${restaurantData.name} · Since 2009`,
    },
    popularDishes: {
      heading:
        pick(menuSection?.content.title, lang, lang) ?? "Most popular dishes",
      subtitle:
        pick(menuSection?.content.subtitle, lang, lang) ??
        "Meat, fish and vegetables cooked over oak charcoal.",
      ctaLabel: "Full menu",
      ctaHref: resolveTemplate2Href("/menu"),
      items: popularItems,
    },
    gallery: {
      eyebrow: `${mainBranch.address.city} · Gallery`,
      heading: pick(gallerySection?.content.title, lang, lang) ?? "A look around",
      subtitle:
        "Inside the dining room, the counter by the grill, and evenings upstairs.",
      ctaLabel: chrome.reserveLabel,
      ctaHref: chrome.reserveHref,
      items: galleryItems,
    },
  };
}

const MENU_CATEGORY_META: {
  key: Template2MenuCategoryKey;
  title: string;
  subtitle: string;
}[] = [
  {
    key: "appetizers",
    title: "Appetizers",
    subtitle: "Small plates and starters to share at the table.",
  },
  {
    key: "main-course",
    title: "Main Course",
    subtitle: "Oak charcoal grill, seafood from the coast, and sides.",
  },
  {
    key: "desserts",
    title: "Desserts",
    subtitle: "Traditional Portuguese sweets and chocolate finishes.",
  },
  {
    key: "drinks",
    title: "Drinks",
    subtitle: "House wines, cold draught beer, and fresh refreshments.",
  },
];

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

export async function getTemplate2MenuPageData(): Promise<Template2MenuPageData> {
  const [chrome, restaurantData, menusData] = await Promise.all([
    getTemplate2ChromeData(),
    getUmarellaRestaurant(),
    getUmarellaMenus(),
  ]);

  const drinksFallback =
    restaurantData.images.find((i) => i.alt.toLowerCase().includes("drink"))
      ?.url ?? restaurantData.coverUrl ?? "";
  const dessertFallback =
    restaurantData.images.find((i) => i.alt.toLowerCase().includes("dessert"))
      ?.url ?? restaurantData.coverUrl ?? "";
  const starterFallback =
    restaurantData.images.find((i) =>
      i.alt.toLowerCase().includes("appetiser")
    )?.url ?? restaurantData.coverUrl ?? "";
  const mainFallback =
    restaurantData.images.find((i) => i.alt.toLowerCase().includes("special"))
      ?.url ?? restaurantData.coverUrl ?? "";

  const categoryFallbackImage: Record<Template2MenuCategoryKey, string> = {
    appetizers: starterFallback,
    "main-course": mainFallback,
    desserts: dessertFallback,
    drinks: drinksFallback,
  };

  const categoryFallbackDescription: Record<Template2MenuCategoryKey, string> = {
    appetizers: "Prepared fresh to start your meal.",
    "main-course": "Cooked to order over oak charcoal.",
    desserts: "Baked and plated fresh each day.",
    drinks: "Served chilled from the bar and cellar.",
  };

  const branches: Template2MenuBranch[] = restaurantData.branches.map(
    (branch) => {
      const branchItems = menusData.menus.filter(
        (item) => item.branchId === branch.id
      );

      const grouped = new Map<
        Template2MenuCategoryKey,
        Template2MenuCardItem[]
      >(MENU_CATEGORY_META.map((meta) => [meta.key, []]));

      for (const item of branchItems) {
        const key = classifyMenuCategory(item.kind, item.group?.name);
        const activePrice = formatMoney(
          item.offer
            ? {
                amountMinor: item.offer.salePriceMinor,
                currency: item.price.currency,
              }
            : item.price
        );
        const originalPrice = item.offer ? formatMoney(item.price) : null;

        const badge: Template2MenuCardItem["badge"] = item.soldOut
          ? { label: "Sold out", tone: "soldOut" }
          : item.offer
            ? { label: item.offer.label ?? "Offer", tone: "offer" }
            : item.spiceLevel >= 2
              ? { label: "Hot", tone: "hot" }
              : item.dietary.includes("vegan")
                ? { label: "Vegan", tone: "vegan" }
                : item.dietary.includes("vegetarian")
                  ? { label: "Vegetarian", tone: "vegan" }
                  : null;

        const fallbackParts: string[] = [];
        if (item.group?.name) fallbackParts.push(item.group.name);
        if (item.options.length > 0) {
          fallbackParts.push(
            item.options.map((o) => `${o.name}: ${o.choices.map((c) => c.name).join(", ")}`).join(" · ")
          );
        }

        grouped.get(key)?.push({
          id: item.id,
          name: item.name,
          description:
            item.description ??
            (fallbackParts.join(" — ") || categoryFallbackDescription[key]),
          price: activePrice,
          originalPrice,
          imageUrl:
            item.imageUrl ??
            item.group?.imageUrl ??
            categoryFallbackImage[key],
          soldOut: item.soldOut,
          badge,
          dietary: item.dietary.map(formatTagLabel),
        });
      }

      const categories: Template2MenuCategorySection[] = MENU_CATEGORY_META
        .map((meta) => ({
          ...meta,
          items: grouped.get(meta.key) ?? [],
        }))
        .filter((cat) => cat.items.length > 0);

      return {
        id: branch.id,
        slug: branch.slug,
        name: branch.name,
        city: branch.address.city,
        addressLine: `${branch.address.line1}, ${branch.address.postalCode} ${branch.address.city}`,
        bookingEnabled: branch.booking.enabled,
        categories,
      };
    }
  );

  return {
    chrome,
    title: "Menu",
    subtitle: stripHtml(restaurantData.description),
    branches,
  };
}
