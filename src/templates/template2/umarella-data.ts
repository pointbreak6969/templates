import { cacheLife, cacheTag } from "next/cache";
import { umarella } from "@/shared/umarella-demo";
import {
  formatMoney,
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

  return {
    brandName: restaurantData.name,
    homeHref: TEMPLATE2_BASE_PATH,
    reserveHref: hasBookableBranch ? `${TEMPLATE2_BASE_PATH}/reserve` : null,
    navItems,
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
    ...mainBranchDishes,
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
  };
}
