import type { RestaurantFooterData } from "@/shared/restaurant-footer";

export const TEMPLATE10_BASE_PATH = "/templates/template10";
export const TEMPLATE10_PATH_ALIASES: Record<string, string> = {
  "/book": "/reserve",
};

/**
 * Bespoke coastal & harbor editorial photography stored in `public/template10`.
 * Demo routes use these local images; live previews keep the Umarella API images.
 */
export const TEMPLATE10_DEMO_IMAGES = {
  hero: "/template10/hero-table.jpg",
  strip: [
    "/template10/strip-1.jpg",
    "/template10/strip-2.jpg",
    "/template10/strip-3.jpg",
    "/template10/strip-4.jpg",
    "/template10/strip-5.jpg",
  ],
  harborBoats: "/template10/harbor-boats.jpg",
  diningInterior: "/template10/dining-interior.jpg",
  menuBanner: "/template10/hero-table.jpg",
  catchMorning: "/template10/catch-morning.jpg",
  diningWide: "/template10/dining-wide.jpg",
  eventPoster: "/template10/event-poster.jpg",
  cellarCorner: "/template10/cellar-corner.jpg",
} as const;

export interface Template10NavItem {
  id: string;
  label: string;
  href: string;
}

export interface Template10BranchSummary {
  id: string;
  name: string;
  slug: string;
  city: string;
  addressLine: string;
  hoursSummary: string;
  bookable: boolean;
}

export interface Template10CtaLink {
  label: string;
  href: string;
}

export interface Template10ChromeData {
  brandName: string;
  basePath: string;
  homeHref: string;
  reserveHref: string | null;
  reserveLabel: string;
  hasContactPage: boolean;
  hasMenuPage: boolean;
  hasAboutPage: boolean;
  hasEventsPage: boolean;
  hasBlog: boolean;
  showPrices: boolean;
  navItems: Template10NavItem[];
  restaurantFooter: RestaurantFooterData;
  footer: {
    tagline: string;
    hours: { label: string; value: string }[];
    location: {
      branchName: string;
      addressLine1: string;
      addressLine2: string | null;
      cityLine: string;
      phone: string | null;
      email: string | null;
    } | null;
    branches: Template10BranchSummary[];
    quickLinks: { label: string; href: string }[];
    socials: { label: string; href: string }[];
    copyright: string;
  };
}

export interface Template10MenuItemRow {
  id: string;
  name: string;
  description: string;
  imageUrl: string | null;
  priceLabel: string;
  offerLabel: string | null;
  dietary: string[];
}

export interface Template10MenuCategory {
  id: string;
  title: string;
  items: Template10MenuItemRow[];
}

export interface Template10BlogPostCard {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string | null;
  publishedAt: string | null;
  author: string | null;
  tags: string[];
}

export interface Template10BlogSidebarData {
  categories: { name: string; count: number }[];
  recentPosts: Template10BlogPostCard[];
  tags: string[];
}

export interface Template10ChefMember {
  name: string;
  role: string;
  bio: string;
  imageUrl: string | null;
  initials: string;
}

export interface Template10HomeData {
  chrome: Template10ChromeData;
  restaurant: {
    slug: string;
    name: string;
    branches: Template10BranchSummary[];
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    imageUrl: string;
  };
  intro: {
    eyebrow: string;
    title: string;
    leftParagraph: string;
    rightParagraph: string;
    galleryStrip: { imageUrl: string; alt: string }[];
  };
  heritage: {
    eyebrow: string;
    title: string;
    leftParagraph: string;
    rightParagraph: string;
    leftPhoto: { imageUrl: string; caption: string };
    rightPhoto: { imageUrl: string; caption: string };
  };
  menuBanner: {
    title: string;
    cta: Template10CtaLink;
    imageUrl: string;
  } | null;
  sourcing: {
    eyebrow: string;
    title: string;
    description: string;
    cta: Template10CtaLink;
    imageUrl: string;
    caption: string;
  };
  diningShowcase: {
    imageUrl: string;
    alt: string;
  };
  events: {
    sectionEyebrow: string;
    sectionTitle: string;
    eyebrow: string;
    title: string;
    description: string;
    primaryCta: Template10CtaLink;
    secondaryCta: Template10CtaLink | null;
    posterImageUrl: string;
    posterAlt: string;
  } | null;
  privateCellar: {
    eyebrow: string;
    title: string;
    description: string;
    cta: Template10CtaLink;
    imageUrl: string;
  } | null;
}

export interface Template10AboutData {
  chrome: Template10ChromeData;
  banner: { title: string; subtitle: string; imageUrl: string };
  story: {
    eyebrow: string;
    title: string;
    excerpt: string;
    contentHtml: string;
    imageUrl: string;
  };
  chefs: {
    eyebrow: string;
    title: string;
    members: Template10ChefMember[];
  };
  contactBanner: {
    title: string;
    address: string;
    hours: { label: string; value: string }[];
    phone: string | null;
    email: string | null;
    cta: Template10CtaLink | null;
  };
}

export interface Template10EventPricingPlan {
  title: string;
  priceMinor: number | null;
  period: string;
  features: string[];
  highlighted?: boolean;
}

export interface Template10EventsData {
  chrome: Template10ChromeData;
  currency: string;
  showPrices: boolean;
  banner: { title: string; subtitle: string; imageUrl: string };
  announcement: { text: string; buttonLabel: string } | null;
  room: {
    eyebrow: string;
    title: string;
    bodyHtml: string;
    imageUrl: string;
  } | null;
  occasions: { title: string; text: string; imageUrl: string }[];
  gallery: { imageUrl: string; caption: string }[];
  pricing: { title: string; plans: Template10EventPricingPlan[] };
  tabs: { title: string; body: string }[];
  faq: {
    title: string;
    items: { question: string; answer: string }[];
  };
  bookingBanner: {
    title: string;
    body: string;
    buttonLabel: string;
    buttonHref: string;
  } | null;
}

export interface Template10BlogIndexData {
  chrome: Template10ChromeData;
  banner: { title: string; subtitle: string; imageUrl: string };
  posts: Template10BlogPostCard[];
  sidebar: Template10BlogSidebarData;
}
