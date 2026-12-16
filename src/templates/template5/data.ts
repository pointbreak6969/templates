import type { RestaurantFooterData } from "@/shared/restaurant-footer";

export const TEMPLATE5_BASE_PATH = "/templates/template5";
export const TEMPLATE5_PATH_ALIASES: Record<string, string> = {
  "/book": "/reserve",
};

export interface Template5NavItem {
  id: string;
  label: string;
  href: string;
}

export interface Template5FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export interface Template5BranchSummary {
  id: string;
  name: string;
  slug: string;
  city: string;
  addressLine: string;
  hoursSummary: string;
  bookable: boolean;
}

export interface Template5CtaLink {
  label: string;
  href: string;
}

export interface Template5ChromeData {
  brandName: string;
  logoUrl: string | null;
  basePath: string;
  homeHref: string;
  reserveHref: string | null;
  reserveLabel: string;
  headerAction: Template5CtaLink | null;
  hasContactPage: boolean;
  hasMenuPage: boolean;
  hasAboutPage: boolean;
  hasBlog: boolean;
  showPrices: boolean;
  navItems: Template5NavItem[];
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
    branches: Template5BranchSummary[];
    columns: Template5FooterColumn[];
    galleryThumbs: { src: string; alt: string }[];
    socials: { label: string; href: string }[];
    copyright: string;
  };
}

export interface Template5HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  imageAlt: string;
  cta: Template5CtaLink | null;
}

export interface Template5PillarItem {
  id: string;
  icon: "utensils" | "chef" | "sparkles" | "clock";
  text: string;
}

export interface Template5MenuDishItem {
  id: string;
  name: string;
  description: string;
  price: string;
  originalPrice: string | null;
  offerLabel: string | null;
  imageUrl: string | null;
  imageAlt: string;
  featured: boolean;
  soldOut: boolean;
  dietaryTags: string[];
  href: string | null;
}

export interface Template5MenuTabGroup {
  id: string;
  title: string;
  dishes: Template5MenuDishItem[];
}

export interface Template5ServiceCard {
  id: string;
  icon: "chef" | "utensils" | "sparkles";
  title: string;
  text: string;
  highlighted?: boolean;
}

export interface Template5BlogPostCard {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string | null;
  publishedAt: string | null;
  author: string | null;
  tags: string[];
}

export interface Template5BlogSidebarData {
  categories: { name: string; count: number }[];
  recentPosts: Template5BlogPostCard[];
  tags: string[];
}

export interface Template5TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  initials: string;
  imageUrl: string | null;
}

export interface Template5TeamMember {
  name: string;
  role: string;
  bio: string;
  imageUrl: string | null;
  initials: string;
}

export interface Template5StatItem {
  value: string;
  label: string;
}

export interface Template5CustomSectionData {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  imageUrl: string | null;
  cta: Template5CtaLink | null;
}

export interface Template5AboutData {
  chrome: Template5ChromeData;
  banner: {
    title: string;
    subtitle: string;
    imageUrl: string;
  };
  story: {
    eyebrow: string;
    title: string;
    excerpt: string;
    contentHtml: string;
    imageUrl: string;
    stats: Template5StatItem[];
  };
  pillars: {
    eyebrow: string;
    title: string;
    items: Template5ServiceCard[];
  };
  team: {
    eyebrow: string;
    title: string;
    members: Template5TeamMember[];
  };
  testimonials: {
    eyebrow: string;
    title: string;
    items: Template5TestimonialItem[];
  };
  cta: Template5CtaLink | null;
}

export interface Template5EventPricingPlan {
  title: string;
  priceMinor: number | null;
  period: string;
  features: string[];
  highlighted?: boolean;
}

export interface Template5EventsData {
  chrome: Template5ChromeData;
  currency: string;
  showPrices: boolean;
  banner: {
    title: string;
    subtitle: string;
    imageUrl: string;
  };
  announcement: {
    text: string;
    buttonLabel: string;
  } | null;
  stats: Template5StatItem[];
  room: {
    eyebrow: string;
    title: string;
    bodyHtml: string;
    imageUrl: string;
  } | null;
  foodToShare: {
    eyebrow: string;
    title: string;
    bodyHtml: string;
    imageUrl: string;
    cta: Template5CtaLink | null;
  } | null;
  occasions: {
    title: string;
    text: string;
    imageUrl: string;
  }[];
  gallery: { imageUrl: string; caption: string }[];
  pricing: {
    title: string;
    plans: Template5EventPricingPlan[];
  };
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

export interface Template5BlogIndexData {
  chrome: Template5ChromeData;
  banner: {
    title: string;
    subtitle: string;
    imageUrl: string;
  };
  posts: Template5BlogPostCard[];
  sidebar: Template5BlogSidebarData;
}
