import type { RestaurantFooterData } from "@/shared/restaurant-footer";

export const TEMPLATE8_BASE_PATH = "/templates/template8";
export const TEMPLATE8_PATH_ALIASES: Record<string, string> = {
  "/book": "/reserve",
};

/**
 * Buri reference photography, copied into `public/template8`.
 * Demo routes use these images; live previews keep the Umarella API images.
 */
export const TEMPLATE8_DEMO_IMAGES = {
  bannerBg: "/template8/banner-bg.png",
  about: "/template8/about.png",
  introVideoBg: "/template8/intro-video-bg.png",
  contactBg: "/template8/contact-bg.png",
  bookingBg: "/template8/booking-bg.png",
  breadcrumb: "/template8/breadcrumb.png",
  food: [
    "/template8/food-1.png",
    "/template8/food-2.png",
    "/template8/food-3.png",
    "/template8/food-4.png",
    "/template8/food-5.png",
    "/template8/food-6.png",
  ],
  items: [
    "/template8/item-1.png",
    "/template8/item-2.png",
    "/template8/item-3.png",
  ],
  clients: [
    "/template8/client-1.png",
    "/template8/client-2.png",
    "/template8/client-3.png",
  ],
  chefs: [
    "/template8/chef-1.png",
    "/template8/chef-2.png",
    "/template8/chef-3.png",
  ],
  blog: [
    "/template8/blog-1.png",
    "/template8/blog-2.png",
    "/template8/blog-3.png",
    "/template8/blog-4.png",
  ],
  gallery: [
    "/template8/gallery-1.jpg",
    "/template8/gallery-2.jpg",
    "/template8/gallery-3.jpg",
    "/template8/gallery-4.jpg",
    "/template8/gallery-5.jpg",
    "/template8/gallery-6.jpg",
    "/template8/gallery-7.jpg",
    "/template8/gallery-8.jpg",
  ],
} as const;

export interface Template8NavItem {
  id: string;
  label: string;
  href: string;
}

export interface Template8BranchSummary {
  id: string;
  name: string;
  slug: string;
  city: string;
  addressLine: string;
  hoursSummary: string;
  bookable: boolean;
}

export interface Template8CtaLink {
  label: string;
  href: string;
}

export interface Template8ChromeData {
  brandName: string;
  basePath: string;
  homeHref: string;
  reserveHref: string | null;
  reserveLabel: string;
  hasContactPage: boolean;
  hasMenuPage: boolean;
  hasAboutPage: boolean;
  hasBlog: boolean;
  showPrices: boolean;
  navItems: Template8NavItem[];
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
    branches: Template8BranchSummary[];
    quickLinks: { label: string; href: string }[];
    socials: { label: string; href: string }[];
    copyright: string;
  };
}

export interface Template8MenuItemRow {
  id: string;
  name: string;
  description: string;
  imageUrl: string | null;
  priceLabel: string;
  offerLabel: string | null;
  dietary: string[];
}

export interface Template8MenuCategory {
  id: string;
  title: string;
  items: Template8MenuItemRow[];
}

export interface Template8BlogPostCard {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string | null;
  publishedAt: string | null;
  author: string | null;
  tags: string[];
}

export interface Template8BlogSidebarData {
  categories: { name: string; count: number }[];
  recentPosts: Template8BlogPostCard[];
  tags: string[];
}

export interface Template8TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  initials: string;
  imageUrl: string | null;
}

export interface Template8ChefMember {
  name: string;
  role: string;
  bio: string;
  imageUrl: string | null;
  initials: string;
}

export interface Template8HomeData {
  chrome: Template8ChromeData;
  restaurant: {
    slug: string;
    name: string;
    branches: Template8ChromeData["footer"]["branches"];
  };
  hero: {
    eyebrow: string;
    title: string;
    imageUrl: string;
    primaryCta: Template8CtaLink | null;
  };
  about: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
    imageUrl: string;
    cta: Template8CtaLink | null;
  } | null;
  menu: {
    eyebrow: string;
    title: string;
    categories: Template8MenuCategory[];
    href: string;
  } | null;
  video: {
    backgroundImageUrl: string;
    embedUrl: string | null;
    caption: string;
  } | null;
  testimonials: {
    eyebrow: string;
    title: string;
    items: Template8TestimonialItem[];
  };
  contactBanner: {
    title: string;
    backgroundImageUrl: string;
    address: string;
    hours: { label: string; value: string }[];
    phone: string | null;
    email: string | null;
    cta: Template8CtaLink | null;
  };
}

export interface Template8AboutData {
  chrome: Template8ChromeData;
  banner: { title: string; subtitle: string; imageUrl: string };
  story: {
    eyebrow: string;
    title: string;
    excerpt: string;
    contentHtml: string;
    imageUrl: string;
  };
  video: {
    backgroundImageUrl: string;
    embedUrl: string | null;
    caption: string;
  } | null;
  chefs: {
    eyebrow: string;
    title: string;
    members: Template8ChefMember[];
  };
  testimonials: {
    eyebrow: string;
    title: string;
    items: Template8TestimonialItem[];
  };
  contactBanner: Template8HomeData["contactBanner"];
}

export interface Template8EventPricingPlan {
  title: string;
  priceMinor: number | null;
  period: string;
  features: string[];
  highlighted?: boolean;
}

export interface Template8EventsData {
  chrome: Template8ChromeData;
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
  pricing: { title: string; plans: Template8EventPricingPlan[] };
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

export interface Template8BlogIndexData {
  chrome: Template8ChromeData;
  banner: { title: string; subtitle: string; imageUrl: string };
  posts: Template8BlogPostCard[];
  sidebar: Template8BlogSidebarData;
}
