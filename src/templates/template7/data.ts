import type { RestaurantFooterData } from "@/shared/restaurant-footer";

export const TEMPLATE7_BASE_PATH = "/templates/template7";
export const TEMPLATE7_PATH_ALIASES: Record<string, string> = {
  "/book": "/reserve",
};

/**
 * CaterServ reference photography, copied into `public/template7`.
 * Demo routes use these images; live previews keep the Umarella API images.
 */
export const TEMPLATE7_DEMO_IMAGES = {
  hero: "/template7/hero.png",
  about: "/template7/about.jpg",
  fact: "/template7/fact.jpg",
  background: "/template7/background-site.jpg",
  events: [
    "/template7/event-1.jpg",
    "/template7/event-2.jpg",
    "/template7/event-3.jpg",
    "/template7/event-4.jpg",
    "/template7/event-5.jpg",
    "/template7/event-6.jpg",
    "/template7/event-7.jpg",
    "/template7/event-8.jpg",
  ],
  menu: [
    "/template7/menu-01.jpg",
    "/template7/menu-02.jpg",
    "/template7/menu-03.jpg",
    "/template7/menu-04.jpg",
    "/template7/menu-05.jpg",
    "/template7/menu-06.jpg",
    "/template7/menu-07.jpg",
    "/template7/menu-08.jpg",
    "/template7/menu-09.jpg",
    "/template7/menu-10.jpg",
  ],
  team: [
    "/template7/team-1.jpg",
    "/template7/team-2.jpg",
    "/template7/team-3.jpg",
    "/template7/team-4.jpg",
  ],
  testimonials: [
    "/template7/testimonial-1.jpg",
    "/template7/testimonial-2.jpg",
    "/template7/testimonial-3.jpg",
    "/template7/testimonial-4.jpg",
  ],
  blog: [
    "/template7/blog-1.jpg",
    "/template7/blog-2.jpg",
    "/template7/blog-3.jpg",
  ],
} as const;

export interface Template7NavItem {
  id: string;
  label: string;
  href: string;
}

export interface Template7FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export interface Template7BranchSummary {
  id: string;
  name: string;
  slug: string;
  city: string;
  addressLine: string;
  hoursSummary: string;
  bookable: boolean;
}

export interface Template7CtaLink {
  label: string;
  href: string;
}

export interface Template7ChromeData {
  brandName: string;
  logoUrl: string | null;
  basePath: string;
  homeHref: string;
  reserveHref: string | null;
  reserveLabel: string;
  hasContactPage: boolean;
  hasMenuPage: boolean;
  hasAboutPage: boolean;
  hasBlog: boolean;
  showPrices: boolean;
  navItems: Template7NavItem[];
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
    branches: Template7BranchSummary[];
    columns: Template7FooterColumn[];
    galleryThumbs: { src: string; alt: string }[];
    socials: { label: string; href: string }[];
    copyright: string;
  };
}

export type Template7ServiceIcon =
  | "chef"
  | "utensils"
  | "wine"
  | "party"
  | "sandwich"
  | "truck"
  | "chair"
  | "coffee";

export interface Template7ServiceItem {
  id: string;
  title: string;
  text: string;
  imageUrl: string;
  icon: Template7ServiceIcon;
}

export interface Template7StatItem {
  value: string;
  label: string;
}

export interface Template7EventItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
}

export interface Template7MenuItemRow {
  id: string;
  name: string;
  description: string;
  imageUrl: string | null;
  priceLabel: string;
  offerLabel: string | null;
  dietary: string[];
}

export interface Template7MenuCategory {
  id: string;
  title: string;
  items: Template7MenuItemRow[];
}

export interface Template7BlogPostCard {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string | null;
  publishedAt: string | null;
  author: string | null;
  tags: string[];
}

export interface Template7BlogSidebarData {
  categories: { name: string; count: number }[];
  recentPosts: Template7BlogPostCard[];
  tags: string[];
}

export interface Template7TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  initials: string;
  imageUrl: string | null;
}

export interface Template7TeamMember {
  name: string;
  role: string;
  bio: string;
  imageUrl: string | null;
  initials: string;
}

export interface Template7HomeData {
  chrome: Template7ChromeData;
  restaurant: {
    slug: string;
    name: string;
    branches: Template7ChromeData["footer"]["branches"];
  };
  hasReservations: boolean;
  hero: {
    eyebrow: string;
    title: string;
    brand: string;
    body: string;
    imageUrl: string;
    primaryCta: Template7CtaLink | null;
    secondaryCta: Template7CtaLink | null;
  };
  about: {
    eyebrow: string;
    title: string;
    body: string;
    features: string[];
    imageUrl: string;
    cta: Template7CtaLink | null;
  } | null;
  stats: Template7StatItem[];
  video: {
    backgroundImageUrl: string;
    embedUrl: string | null;
    caption: string;
  } | null;
  services: Template7ServiceItem[];
  events: {
    categories: string[];
    items: Template7EventItem[];
  };
  menu: {
    categories: Template7MenuCategory[];
    href: string;
  } | null;
  team: {
    eyebrow: string;
    title: string;
    members: Template7TeamMember[];
  };
  testimonials: {
    eyebrow: string;
    title: string;
    items: Template7TestimonialItem[];
  };
  blog: {
    eyebrow: string;
    title: string;
    posts: Template7BlogPostCard[];
  } | null;
  book: {
    eyebrow: string;
    title: string;
    imageUrl: string;
    branches: Template7BranchSummary[];
  };
}

export interface Template7AboutData {
  chrome: Template7ChromeData;
  banner: { title: string; subtitle: string; imageUrl: string };
  story: {
    eyebrow: string;
    title: string;
    excerpt: string;
    contentHtml: string;
    imageUrl: string;
  };
  stats: Template7StatItem[];
  services: Template7ServiceItem[];
  team: {
    eyebrow: string;
    title: string;
    members: Template7TeamMember[];
  };
  testimonials: {
    eyebrow: string;
    title: string;
    items: Template7TestimonialItem[];
  };
  gallery: { src: string; alt: string }[];
  cta: Template7CtaLink | null;
}

export interface Template7EventPricingPlan {
  title: string;
  priceMinor: number | null;
  period: string;
  features: string[];
  highlighted?: boolean;
}

export interface Template7EventsData {
  chrome: Template7ChromeData;
  currency: string;
  showPrices: boolean;
  banner: { title: string; subtitle: string; imageUrl: string };
  announcement: { text: string; buttonLabel: string } | null;
  stats: Template7StatItem[];
  room: {
    eyebrow: string;
    title: string;
    bodyHtml: string;
    imageUrl: string;
  } | null;
  occasions: { title: string; text: string; imageUrl: string }[];
  gallery: { imageUrl: string; caption: string }[];
  pricing: { title: string; plans: Template7EventPricingPlan[] };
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

export interface Template7BlogIndexData {
  chrome: Template7ChromeData;
  banner: { title: string; subtitle: string; imageUrl: string };
  posts: Template7BlogPostCard[];
  sidebar: Template7BlogSidebarData;
}
