import { cacheLife, cacheTag } from "next/cache";
import { umarella } from "@/shared/umarella-demo";
import {
  collectAllBlocks,
  formatBranchHours,
  formatMoney,
  getMainBranch,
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
import {
  TEMPLATE3_BASE_PATH,
  TEMPLATE3_PATH_ALIASES,
  type Template3AboutData,
  type Template3BlogIndexData,
  type Template3BlogPostCard,
  type Template3BlogSidebarData,
  type Template3BranchSummary,
  type Template3ChromeData,
  type Template3EventPricingPlan,
  type Template3EventsData,
  type Template3ExperienceItem,
  type Template3FeaturedDish,
  type Template3HomeData,
  type Template3NavItem,
  type Template3StatItem,
  type Template3StrengthItem,
  type Template3TeamMember,
  type Template3TestimonialItem,
  type Template3TestimonialsData,
  type Template3VideoStoryData,
} from "./data";

export { TEMPLATE3_BASE_PATH, TEMPLATE3_PATH_ALIASES };

export function resolveTemplate3Href(href: string | undefined | null): string {
  return (
    siteHref(TEMPLATE3_BASE_PATH, href, TEMPLATE3_PATH_ALIASES) ??
    TEMPLATE3_BASE_PATH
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

export async function getUmarellaPage(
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

const KIND_LABELS: Record<string, string> = {
  STARTERS: "Starter",
  MAIN: "From the Grill",
  SIDES: "Side",
  DRINKS: "Drink",
  SPECIAL_OFFERS: "Special Offer",
  OTHER: "House Specialty",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function buildBranchSummaries(
  restaurantData: UmarellaRestaurant
): Template3BranchSummary[] {
  return restaurantData.branches
    .filter((branch) => branch.onWebsite)
    .map((branch) => {
      const hours = formatBranchHours(branch);
      const firstLine = hours[0]
        ? `${hours[0].label}: ${hours[0].value}`
        : "Open daily";
      return {
        id: branch.id,
        name: branch.name,
        city: branch.address.city,
        addressLine: `${branch.address.line1}, ${branch.address.city}`,
        hoursSummary: firstLine,
        bookable: branch.booking.enabled,
      };
    });
}

function findBlock(
  blocks: UmarellaBlock[],
  type: string
): UmarellaBlock | undefined {
  return collectAllBlocks(blocks).find((block) => block.type === type);
}

function buildVideoStoryData({
  restaurantData,
  aboutSection,
  aboutPage,
  eventsBlocks,
  lang,
}: {
  restaurantData: UmarellaRestaurant;
  aboutSection: UmarellaSiteResponse["website"]["sections"][number] | undefined;
  aboutPage: UmarellaPageDetail | null;
  eventsBlocks: UmarellaBlock[];
  lang: string;
}): Template3VideoStoryData {
  const videoBlock = findBlock(eventsBlocks, "Video");
  const videoEmbedUrl =
    typeof videoBlock?.props.embedUrl === "string"
      ? videoBlock.props.embedUrl
      : null;
  const videoCaption =
    typeof videoBlock?.props.caption === "string"
      ? videoBlock.props.caption
      : "Inside our dining room and open grill";

  const rawDescription = stripHtml(restaurantData.description);
  const aboutSectionBody =
    pick(aboutSection?.content.body, lang, lang)?.replace(/\n/g, " ") ?? "";
  const aboutPageText = stripHtml(aboutPage?.content);
  const storyParagraphs = [
    aboutSectionBody || rawDescription,
    aboutPage?.excerpt && aboutPageText
      ? `${aboutPage.excerpt} ${aboutPageText}`
      : aboutPageText || rawDescription,
  ].filter(Boolean);

  const aboutImage =
    aboutPage?.coverUrl ??
    restaurantData.images.find((img) => img.url.includes("about"))?.url ??
    restaurantData.images[2]?.url ??
    restaurantData.coverUrl ??
    "";
  const topLeftStoryImage =
    restaurantData.images[2]?.url ?? restaurantData.images[1]?.url ?? aboutImage;
  const bottomRightStoryImage =
    restaurantData.images.find((img) => img.url.includes("special"))?.url ??
    restaurantData.images[3]?.url ??
    aboutImage;

  return {
    eyebrow: `${restaurantData.name} · Since 2009`,
    title:
      pick(aboutSection?.content.title, lang, lang) ??
      "Every flavour tells a story",
    paragraphs: storyParagraphs,
    videoEmbedUrl,
    watchLabel: "Watch Video",
    watchCaption: videoCaption,
    images: {
      main: {
        src: aboutImage,
        alt:
          restaurantData.images.find((i) => i.url === aboutImage)?.alt ??
          "The counter by the grill",
      },
      topLeft: {
        src: topLeftStoryImage,
        alt:
          restaurantData.images.find((i) => i.url === topLeftStoryImage)?.alt ??
          "The chef plating a dish",
      },
      bottomRight: {
        src: bottomRightStoryImage,
        alt:
          restaurantData.images.find((i) => i.url === bottomRightStoryImage)
            ?.alt ?? "Tonight's special",
      },
    },
  };
}

function buildTestimonialsData(
  eventsBlocks: UmarellaBlock[],
  city: string
): Template3TestimonialsData {
  const testimonialsBlock = findBlock(eventsBlocks, "Testimonials");
  const rawTestimonials = Array.isArray(testimonialsBlock?.props.items)
    ? (testimonialsBlock.props.items as { quote?: string; name?: string }[])
    : [];

  const items: Template3TestimonialItem[] = rawTestimonials.map((item, idx) => {
    const name = item.name ?? "Guest";
    return {
      id: `testimonial-${idx}`,
      name,
      role: idx === 1 ? "Private dining host" : `${city} guest`,
      quote: item.quote ?? "Unforgettable charcoal grill and warm hospitality.",
      initials: getInitials(name),
    };
  });

  return {
    eyebrow: "Guestbook",
    title: "Feedback from our guests",
    subtitle:
      "Evenings shared over oak charcoal, family-style plates, and unhurried hospitality.",
    items,
  };
}

export async function getTemplate3ChromeData(): Promise<Template3ChromeData> {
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

  const navItems: Template3NavItem[] = [];
  const seenHrefs = new Set<string>();

  const pushNavItem = (id: string, label: string, href: string) => {
    if (seenHrefs.has(href)) return;
    seenHrefs.add(href);
    navItems.push({ id, label, href });
  };

  for (const [idx, item] of rawNavItems.entries()) {
    const resolvedParentHref = resolveTemplate3Href(item.href);
    const parentLabel =
      item.href === "/about"
        ? "About Us"
        : (pick(item.label, lang, lang) ?? "Link");
    pushNavItem(`nav-${idx}`, parentLabel, resolvedParentHref);

    for (const [childIdx, child] of (item.children ?? []).entries()) {
      const resolvedChildHref = resolveTemplate3Href(child.href);
      const childLabel =
        child.href === "/about"
          ? "About Us"
          : (pick(child.label, lang, lang) ?? "Page");
      pushNavItem(`nav-${idx}-${childIdx}`, childLabel, resolvedChildHref);
    }
  }

  if (restaurantData.entryPages.some((p) => p.slug === "about")) {
    pushNavItem("nav-about", "About Us", resolveTemplate3Href("/about"));
  }

  pushNavItem("nav-contact", "Contact", `${TEMPLATE3_BASE_PATH}/contact`);

  const footerConfig = siteData.website.navigation.footer;
  const columns =
    footerConfig?.columns?.map((col) => ({
      title: pick(col.title, lang, lang) ?? "Explore",
      links: col.links
        .map((link) => {
          const resolved = siteHref(
            TEMPLATE3_BASE_PATH,
            link.href,
            TEMPLATE3_PATH_ALIASES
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
        { label: "Latest Stories", href: `${TEMPLATE3_BASE_PATH}/blog` },
        {
          label: "Private Events",
          href: `${TEMPLATE3_BASE_PATH}/private-events`,
        },
        {
          label: "Contact & FAQ",
          href: `${TEMPLATE3_BASE_PATH}/contact`,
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
    homeHref: TEMPLATE3_BASE_PATH,
    reserveHref: hasBookableBranch ? `${TEMPLATE3_BASE_PATH}/reserve` : null,
    reserveLabel: "Reserve",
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
      branches: buildBranchSummaries(restaurantData),
      columns,
      socials,
      copyright: `© ${siteData.website.publishedAt?.slice(0, 4) ?? "2026"} ${restaurantData.name}. All rights reserved.`,
    },
  };
}

export async function getTemplate3HomeData(): Promise<Template3HomeData> {
  const [chrome, siteData, restaurantData, menusData, aboutPage, eventsPage] =
    await Promise.all([
      getTemplate3ChromeData(),
      getUmarellaSite(),
      getUmarellaRestaurant(),
      getUmarellaMenus(),
      getUmarellaPage("about"),
      getUmarellaPage("private-events"),
    ]);

  const mainBranch = getMainBranch(restaurantData);
  const lang = mainBranch.defaultLocale || "en";
  const sections = siteData.website.sections.filter((s) => s.enabled);
  const findSection = (idOrType: string) =>
    sections.find((s) => s.id === idOrType || s.type === idOrType);

  const heroSection = findSection("hero");
  const aboutSection = findSection("about");
  const menuSection = findSection("menu");
  const featuresSection = findSection("features");
  const sundaySection = findSection("custom-sunday");

  const mainBranchDishes = menusData.menus.filter(
    (item) => item.branchId === mainBranch.id && !item.soldOut && item.imageUrl
  );
  const prioritizedDishes = [
    ...mainBranchDishes.filter((item) => item.featured),
    ...mainBranchDishes,
  ];
  const seenDishIds = new Set<string>();
  const featuredItems: Template3FeaturedDish[] = [];

  for (const item of prioritizedDishes) {
    if (seenDishIds.has(item.id) || !item.imageUrl) continue;
    seenDishIds.add(item.id);

    const activePrice = item.offer
      ? formatMoney({
          amountMinor: item.offer.salePriceMinor,
          currency: item.price.currency,
        })
      : formatMoney(item.price);

    featuredItems.push({
      id: item.id,
      name: item.name,
      category: item.group?.name ?? KIND_LABELS[item.kind] ?? "From the Kitchen",
      description:
        item.description ?? "Prepared fresh over oak charcoal to order.",
      price: activePrice,
      originalPrice: item.offer ? formatMoney(item.price) : null,
      badgeText:
        item.offer?.label ?? (item.dishOfDay ? "Dish of the day" : null),
      imageUrl: item.imageUrl,
      imageAlt: item.name,
      href: resolveTemplate3Href("/menu"),
    });

    if (featuredItems.length === 3) break;
  }

  const eventsBlocks = eventsPage?.blocks ?? [];
  const videoStory = buildVideoStoryData({
    restaurantData,
    aboutSection,
    aboutPage,
    eventsBlocks,
    lang,
  });

  const cardsBlock = findBlock(eventsBlocks, "Cards");
  const carouselBlock = findBlock(eventsBlocks, "Carousel");
  const pricingBlock = findBlock(eventsBlocks, "Pricing");

  const rawCardItems = Array.isArray(cardsBlock?.props.items)
    ? (cardsBlock.props.items as {
        imageUrl?: string;
        title?: string;
        text?: string;
        buttonHref?: string;
      }[])
    : [];
  const rawCarouselItems = Array.isArray(carouselBlock?.props.items)
    ? (carouselBlock.props.items as {
        imageUrl?: string;
        title?: string;
        text?: string;
      }[])
    : [];
  const rawPlans = Array.isArray(pricingBlock?.props.plans)
    ? (pricingBlock.props.plans as {
        title?: string;
        features?: string;
      }[])
    : [];

  const featureItems = featuresSection?.content.items ?? [];
  const experienceItems: Template3ExperienceItem[] = (
    rawCardItems.length >= 3
      ? rawCardItems.slice(0, 3)
      : rawCarouselItems.slice(0, 3)
  ).map((item, idx) => {
    const fallbackCarousel = rawCarouselItems[idx];
    const planDetails = rawPlans[idx]?.features
      ?.split("\n")
      .filter(Boolean)
      .join(" · ");
    const featureFallback = featureItems[idx];

    return {
      id: `experience-${idx}`,
      title:
        item.title ??
        pick(featureFallback?.title, lang, lang) ??
        "Private Dining",
      eyebrow: fallbackCarousel?.title ?? "Upstairs room",
      description:
        planDetails ??
        pick(featureFallback?.text, lang, lang) ??
        item.text ??
        "Tailored menus from our charcoal kitchen.",
      imageUrl:
        item.imageUrl ?? restaurantData.images[idx + 4]?.url ?? videoStory.images.main.src,
      imageAlt: item.title ?? "Private dining experience",
      href: resolveTemplate3Href(
        "buttonHref" in item && typeof item.buttonHref === "string"
          ? item.buttonHref
          : "/private-events"
      ),
    };
  });

  const testimonials = buildTestimonialsData(
    eventsBlocks,
    mainBranch.address.city
  );

  const sundayTitle =
    pick(sundaySection?.content.title, lang, lang) ?? "Sunday lunch";
  const sundayBody =
    pick(sundaySection?.content.body, lang, lang) ??
    "Three courses and a glass of wine, served family style.";
  const sundayImage =
    sundaySection?.content.imageUrl ??
    restaurantData.images[9]?.url ??
    restaurantData.coverUrl ??
    "";

  const reserveHref = chrome.reserveHref ?? resolveTemplate3Href("/contact");
  const branches = buildBranchSummaries(restaurantData);
  const rawDescription = stripHtml(restaurantData.description);

  return {
    chrome,
    hero: {
      eyebrow: `${mainBranch.address.city} · ${restaurantData.priceRange ?? "€€"} · Since 2009`,
      title:
        pick(heroSection?.content.title, lang, lang) ??
        "Fire, smoke and good company",
      subtitle:
        pick(heroSection?.content.subtitle, lang, lang) ?? rawDescription,
      imageUrl:
        heroSection?.content.imageUrl ??
        restaurantData.coverUrl ??
        restaurantData.images[0]?.url ??
        "",
      imageAlt:
        restaurantData.images[0]?.alt ?? `${restaurantData.name} dining room`,
      primaryCta: {
        label:
          pick(heroSection?.content.buttonLabel, lang, lang) ?? "See the menu",
        href: resolveTemplate3Href(heroSection?.content.buttonHref ?? "/menu"),
      },
      secondaryCta: chrome.reserveHref
        ? {
            label: "Book a table",
            href: chrome.reserveHref,
          }
        : null,
    },
    featuredDishes: {
      eyebrow:
        pick(menuSection?.content.subtitle, lang, lang) ?? "Special selection",
      title:
        pick(menuSection?.content.title, lang, lang) ?? "From the grill",
      items: featuredItems,
    },
    videoStory,
    experiences: {
      eyebrow: "Gatherings & Catering",
      title: "Private dining, set up your way",
      items: experienceItems,
    },
    menuBanner: {
      eyebrow: `${branches.length} locations · Market-fresh daily`,
      title: "Discover our seasonal grill & cellar",
      description:
        "Explore dry-aged cuts, charred seafood, vegetarian plates, and Portuguese wines curated for the table.",
      ctaLabel: "View full menu",
      ctaHref: resolveTemplate3Href("/menu"),
      backgroundImageUrl:
        restaurantData.images[1]?.url ?? restaurantData.coverUrl ?? "",
    },
    testimonials,
    reserveShowcase: {
      eyebrow: `${sundayTitle} · ${branches.length} branches`,
      title: "Join us at the table across Lisbon & Porto",
      description: `${sundayBody} Book online for our Lisboa or Porto dining rooms, or drop by our Mercado da Ribeira counter.`,
      images: {
        main: {
          src: sundayImage,
          alt: "Sunday lunch special at Casa Demo",
        },
        topInset: {
          src:
            rawCarouselItems[0]?.imageUrl ??
            restaurantData.images[7]?.url ??
            sundayImage,
          alt: rawCarouselItems[0]?.title ?? "Wine night",
        },
        bottomInset: {
          src:
            rawCarouselItems[2]?.imageUrl ??
            restaurantData.images[8]?.url ??
            sundayImage,
          alt: rawCarouselItems[2]?.title ?? "Fresh from the kitchen",
        },
      },
      primaryAction: {
        eyebrow: "Instant booking",
        label: "Book a table",
        href: reserveHref,
      },
      secondaryAction: {
        eyebrow: `${branches.length} locations`,
        label: "Hours & Branches",
        href: "#footer",
      },
      branches,
    },
  };
}

export async function getTemplate3AboutData(): Promise<Template3AboutData> {
  const [chrome, siteData, restaurantData, aboutPage, eventsPage] =
    await Promise.all([
      getTemplate3ChromeData(),
      getUmarellaSite(),
      getUmarellaRestaurant(),
      getUmarellaPage("about"),
      getUmarellaPage("private-events"),
    ]);

  const mainBranch = getMainBranch(restaurantData);
  const lang = mainBranch.defaultLocale || "en";
  const sections = siteData.website.sections.filter((s) => s.enabled);
  const aboutSection = sections.find(
    (s) => s.id === "about" || s.type === "about"
  );
  const featuresSection = sections.find(
    (s) => s.id === "features" || s.type === "features"
  );

  const eventsBlocks = eventsPage?.blocks ?? [];
  const videoStory = buildVideoStoryData({
    restaurantData,
    aboutSection,
    aboutPage,
    eventsBlocks,
    lang,
  });

  const statsBlock = findBlock(eventsBlocks, "Stats");
  const stats: Template3StatItem[] = Array.isArray(statsBlock?.props.items)
    ? (statsBlock.props.items as { value?: string; label?: string }[]).map(
        (item) => ({
          value: item.value ?? "",
          label: item.label ?? "",
        })
      )
    : [];

  const teamBlock = findBlock(eventsBlocks, "Team");
  const teamMembers: Template3TeamMember[] = Array.isArray(
    teamBlock?.props.members
  )
    ? (
        teamBlock.props.members as {
          name?: string;
          role?: string;
          imageUrl?: string | null;
        }[]
      ).map((member) => {
        const name = member.name ?? "Team Member";
        return {
          name,
          role: member.role ?? "Hospitality",
          imageUrl: member.imageUrl ?? null,
          initials: getInitials(name),
        };
      })
    : [];

  const strengths: Template3StrengthItem[] = (
    featuresSection?.content.items ?? []
  ).map((item) => ({
    title: pick(item.title, lang, lang) ?? "Craft",
    text: pick(item.text, lang, lang) ?? "",
    imageUrl: item.imageUrl ?? null,
  }));

  return {
    chrome,
    banner: {
      eyebrow: `${restaurantData.name} · Since 2009`,
      title: "About Us",
      subtitle:
        aboutPage?.excerpt ??
        stripHtml(restaurantData.description) ??
        "Our kitchen, people, and oak charcoal grill.",
      imageUrl:
        aboutPage?.coverUrl ??
        restaurantData.images[2]?.url ??
        restaurantData.coverUrl ??
        "",
    },
    intro: {
      eyebrow: aboutPage?.title ?? "Our story",
      title: "A grill, a family and one very old oven",
      excerpt: aboutPage?.excerpt ?? "",
      contentHtml: aboutPage?.content ?? "",
      stats,
    },
    videoStory,
    strengths: {
      eyebrow:
        pick(featuresSection?.content.subtitle, lang, lang) ?? "Why choose us",
      title:
        pick(featuresSection?.content.title, lang, lang) ?? "Our strength",
      items: strengths,
    },
    team: {
      eyebrow: "The People",
      title:
        typeof teamBlock?.props.title === "string"
          ? teamBlock.props.title
          : "Who will look after you",
      members: teamMembers,
    },
    testimonials: buildTestimonialsData(eventsBlocks, mainBranch.address.city),
  };
}

function buildBlogSidebar(
  posts: Template3BlogPostCard[]
): Template3BlogSidebarData {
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

export async function getTemplate3BlogCards(): Promise<Template3BlogPostCard[]> {
  const postsData = await getUmarellaPosts();
  const details = await Promise.all(
    postsData.data.map((summary) => getUmarellaPost(summary.slug))
  );

  return postsData.data.map((summary, idx) => {
    const detail = details[idx];
    return {
      slug: summary.slug,
      title: summary.title,
      excerpt: summary.excerpt,
      coverUrl: summary.coverUrl,
      category: summary.category,
      publishedAt: summary.publishedAt,
      author: detail?.author ?? "The kitchen",
      tags: detail?.tags ?? [],
    };
  });
}

export async function getTemplate3BlogIndexData(): Promise<Template3BlogIndexData> {
  const [chrome, restaurantData, posts] = await Promise.all([
    getTemplate3ChromeData(),
    getUmarellaRestaurant(),
    getTemplate3BlogCards(),
  ]);

  return {
    chrome,
    banner: {
      eyebrow: `${restaurantData.name} Journal`,
      title: "Stories from the grill",
      subtitle:
        "Seasonal menus, supplier stories, wine evenings, and notes from our kitchen.",
      imageUrl: restaurantData.images[7]?.url ?? restaurantData.coverUrl ?? "",
    },
    posts,
    sidebar: buildBlogSidebar(posts),
  };
}

export async function getTemplate3BlogPostData(slug: string): Promise<{
  chrome: Template3ChromeData;
  bannerImageUrl: string;
  post: UmarellaPostDetail;
  prevPost: Template3BlogPostCard | null;
  nextPost: Template3BlogPostCard | null;
  sidebar: Template3BlogSidebarData;
} | null> {
  const [chrome, restaurantData, post, allPosts] = await Promise.all([
    getTemplate3ChromeData(),
    getUmarellaRestaurant(),
    getUmarellaPost(slug),
    getTemplate3BlogCards(),
  ]);

  if (!post) return null;

  const currentIdx = allPosts.findIndex((p) => p.slug === slug);
  const prevPost = currentIdx > 0 ? allPosts[currentIdx - 1] : null;
  const nextPost =
    currentIdx >= 0 && currentIdx < allPosts.length - 1
      ? allPosts[currentIdx + 1]
      : null;

  return {
    chrome,
    bannerImageUrl:
      post.coverUrl ?? restaurantData.images[7]?.url ?? restaurantData.coverUrl ?? "",
    post,
    prevPost,
    nextPost,
    sidebar: buildBlogSidebar(allPosts),
  };
}

export async function getTemplate3EventsData(): Promise<Template3EventsData> {
  const [chrome, restaurantData, eventsPage] = await Promise.all([
    getTemplate3ChromeData(),
    getUmarellaRestaurant(),
    getUmarellaPage("private-events"),
  ]);

  const mainBranch = getMainBranch(restaurantData);
  const blocks = eventsPage?.blocks ?? [];
  const allBlocks = collectAllBlocks(blocks);

  const heroBlock = allBlocks.find((b) => b.type === "Hero");
  const announcementBlock = allBlocks.find((b) => b.type === "Announcement");
  const statsBlock = allBlocks.find((b) => b.type === "Stats");
  const columnsBlock = allBlocks.find((b) => b.type === "Columns");
  const imageTextBlock = allBlocks.find((b) => b.type === "ImageText");
  const gridBlock = allBlocks.find((b) => b.type === "Grid");
  const galleryBlock = allBlocks.find((b) => b.type === "Gallery");
  const pricingBlock = allBlocks.find((b) => b.type === "Pricing");
  const tabsBlock = allBlocks.find((b) => b.type === "Tabs");
  const faqBlock = allBlocks.find((b) => b.type === "Faq");
  const bookingBlock = allBlocks.find((b) => b.type === "Booking");

  const stats: Template3StatItem[] = Array.isArray(statsBlock?.props.items)
    ? (statsBlock.props.items as { value?: string; label?: string }[]).map(
        (item) => ({
          value: item.value ?? "",
          label: item.label ?? "",
        })
      )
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

  const occasions: string[] = Array.isArray(gridBlock?.props.items)
    ? (gridBlock.props.items as UmarellaBlock[])
        .map((b) => (typeof b.props.text === "string" ? b.props.text : ""))
        .filter(Boolean)
    : [];

  const gallery = Array.isArray(galleryBlock?.props.images)
    ? (galleryBlock.props.images as { imageUrl?: string; alt?: string }[])
        .filter((img) => Boolean(img.imageUrl))
        .map((img, idx) => ({
          imageUrl: img.imageUrl as string,
          alt: img.alt ?? `Private room view ${idx + 1}`,
        }))
    : [];

  const plans: Template3EventPricingPlan[] = Array.isArray(
    pricingBlock?.props.plans
  )
    ? (
        pricingBlock.props.plans as {
          title?: string;
          price?: number | null;
          period?: string;
          features?: string;
          buttonLabel?: string;
          featured?: boolean;
        }[]
      ).map((plan) => ({
        title: plan.title ?? "Private Package",
        priceMinor: typeof plan.price === "number" ? plan.price : null,
        period: plan.period ?? "",
        features: (plan.features ?? "").split("\n").filter(Boolean),
        buttonLabel: plan.buttonLabel ?? "Inquire",
        featured: Boolean(plan.featured),
      }))
    : [];

  const tabs = Array.isArray(tabsBlock?.props.items)
    ? (tabsBlock.props.items as { title?: string; body?: string }[]).map(
        (tab) => ({
          title: tab.title ?? "Details",
          body: tab.body ?? "",
        })
      )
    : [];

  const faqItems = Array.isArray(faqBlock?.props.items)
    ? (faqBlock.props.items as { question?: string; answer?: string }[]).map(
        (item) => ({
          question: item.question ?? "",
          answer: item.answer ?? "",
        })
      )
    : [];

  return {
    chrome,
    currency: mainBranch.currency || "EUR",
    banner: {
      eyebrow: `${restaurantData.name} · Upstairs Room`,
      title:
        typeof heroBlock?.props.title === "string"
          ? heroBlock.props.title
          : "Private events",
      subtitle:
        typeof heroBlock?.props.subtitle === "string"
          ? heroBlock.props.subtitle
          : "Up to 40 guests, one room, your own bar.",
      note:
        typeof heroBlock?.props.note === "string"
          ? heroBlock.props.note
          : "Replies within a day",
      imageUrl:
        typeof heroBlock?.props.imageUrl === "string"
          ? heroBlock.props.imageUrl
          : (restaurantData.images[1]?.url ?? restaurantData.coverUrl ?? ""),
    },
    announcement:
      typeof announcementBlock?.props.text === "string"
        ? {
            text: announcementBlock.props.text,
            buttonLabel:
              typeof announcementBlock.props.buttonLabel === "string"
                ? announcementBlock.props.buttonLabel
                : "Inquire",
          }
        : null,
    stats,
    room: {
      title:
        typeof roomHeading?.props.text === "string"
          ? roomHeading.props.text
          : "The room",
      bodyHtml:
        typeof roomText?.props.body === "string" ? roomText.props.body : "",
      imageUrl:
        typeof roomImage?.props.imageUrl === "string"
          ? roomImage.props.imageUrl
          : (restaurantData.images[3]?.url ?? restaurantData.coverUrl ?? ""),
      imageAlt:
        typeof roomImage?.props.alt === "string"
          ? roomImage.props.alt
          : "The private room",
      caption:
        typeof roomImage?.props.caption === "string"
          ? roomImage.props.caption
          : "Set for twenty",
    },
    foodToShare: {
      title:
        typeof imageTextBlock?.props.title === "string"
          ? imageTextBlock.props.title
          : "Food made to share",
      bodyHtml:
        typeof imageTextBlock?.props.body === "string"
          ? imageTextBlock.props.body
          : "",
      imageUrl:
        typeof imageTextBlock?.props.imageUrl === "string"
          ? imageTextBlock.props.imageUrl
          : (restaurantData.images[5]?.url ?? restaurantData.coverUrl ?? ""),
      ctaLabel:
        typeof imageTextBlock?.props.buttonLabel === "string"
          ? imageTextBlock.props.buttonLabel
          : "See the menu",
      ctaHref: resolveTemplate3Href(
        typeof imageTextBlock?.props.buttonHref === "string"
          ? imageTextBlock.props.buttonHref
          : "/menu"
      ),
    },
    occasions,
    gallery,
    pricing: {
      title: "Choose your evening",
      plans,
    },
    tabs,
    faq: {
      title:
        typeof faqBlock?.props.title === "string"
          ? faqBlock.props.title
          : "Questions",
      items: faqItems,
    },
    bookingBanner: {
      title:
        typeof bookingBlock?.props.title === "string"
          ? bookingBlock.props.title
          : "Come and see the room",
      body:
        typeof bookingBlock?.props.body === "string"
          ? bookingBlock.props.body
          : "We hold it for 48 hours.",
      buttonLabel:
        typeof bookingBlock?.props.buttonLabel === "string"
          ? bookingBlock.props.buttonLabel
          : "Book a table",
      buttonHref: chrome.reserveHref ?? resolveTemplate3Href("/contact"),
    },
  };
}

export async function getTemplate3ContactData(): Promise<{
  chrome: Template3ChromeData;
  restaurant: UmarellaRestaurant;
  whatsapp: { phone: string; message?: string } | null;
  faq: { title: string; items: { question: string; answer: string }[] } | null;
}> {
  const [chrome, siteData, restaurant, eventsPage] = await Promise.all([
    getTemplate3ChromeData(),
    getUmarellaSite(),
    getUmarellaRestaurant(),
    getUmarellaPage("private-events"),
  ]);

  const faqBlock = collectAllBlocks(eventsPage?.blocks ?? []).find(
    (block) => block.type === "Faq"
  );
  const faqItems = Array.isArray(faqBlock?.props.items)
    ? (faqBlock.props.items as { question?: string; answer?: string }[]).map(
        (item) => ({
          question: item.question ?? "",
          answer: item.answer ?? "",
        })
      )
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

export async function getTemplate3ReservePageData(): Promise<{
  chrome: Template3ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  bannerImage: string;
}> {
  const [chrome, restaurant, initialAvailability] = await Promise.all([
    getTemplate3ChromeData(),
    getUmarellaRestaurant(),
    getUmarellaInitialAvailability(),
  ]);

  const bannerImage =
    restaurant.images.find((img) => img.kind === "COVER")?.url ??
    restaurant.images[0]?.url ??
    restaurant.coverUrl ??
    "";

  return {
    chrome,
    restaurant,
    initialAvailability,
    bannerImage,
  };
}

