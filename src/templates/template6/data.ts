import type { RestaurantFooterData } from "@/shared/restaurant-footer";

export const TEMPLATE6_BASE_PATH = "/templates/template6";
export const TEMPLATE6_PATH_ALIASES: Record<string, string> = {
  "/book": "/reserve",
};

export interface Template6NavItem {
  id: string;
  label: string;
  href: string;
}

export interface Template6FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export interface Template6BranchSummary {
  id: string;
  name: string;
  slug: string;
  city: string;
  addressLine: string;
  hoursSummary: string;
  bookable: boolean;
}

export interface Template6CtaLink {
  label: string;
  href: string;
}

export interface Template6ChromeData {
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
  navItems: Template6NavItem[];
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
    branches: Template6BranchSummary[];
    columns: Template6FooterColumn[];
    galleryThumbs: { src: string; alt: string }[];
    socials: { label: string; href: string }[];
    copyright: string;
  };
}

export interface Template6HeroSlide {
  id: string;
  scriptTitle: string;
  title: string;
  imageUrl: string;
  imageAlt: string;
  cta: Template6CtaLink | null;
}

export interface Template6IntroCard {
  id: string;
  title: string;
  text: string;
  imageUrl: string;
  imageAlt: string;
  href: string | null;
}

export interface Template6MenuShowcaseCard {
  id: string;
  title: string;
  imageUrl: string;
  imageAlt: string;
  href: string;
}

export interface Template6BlogPostCard {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string | null;
  publishedAt: string | null;
  author: string | null;
  tags: string[];
}

export interface Template6BlogSidebarData {
  categories: { name: string; count: number }[];
  recentPosts: Template6BlogPostCard[];
  tags: string[];
}

export interface Template6TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  initials: string;
  imageUrl: string | null;
}

export interface Template6TeamMember {
  name: string;
  role: string;
  bio: string;
  imageUrl: string | null;
  initials: string;
}

export interface Template6StatItem {
  value: string;
  label: string;
}

export interface Template6CustomSectionData {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  imageUrl: string | null;
  cta: Template6CtaLink | null;
}

export interface Template6AboutData {
  chrome: Template6ChromeData;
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
    stats: Template6StatItem[];
  };
  introCards: Template6IntroCard[];
  team: {
    eyebrow: string;
    title: string;
    members: Template6TeamMember[];
  };
  testimonials: {
    eyebrow: string;
    title: string;
    items: Template6TestimonialItem[];
  };
  gallery: { src: string; alt: string }[];
  cta: Template6CtaLink | null;
}

export interface Template6EventPricingPlan {
  title: string;
  priceMinor: number | null;
  period: string;
  features: string[];
  highlighted?: boolean;
}

export interface Template6EventsData {
  chrome: Template6ChromeData;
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
  stats: Template6StatItem[];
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
    cta: Template6CtaLink | null;
  } | null;
  occasions: {
    title: string;
    text: string;
    imageUrl: string;
  }[];
  gallery: { imageUrl: string; caption: string }[];
  pricing: {
    title: string;
    plans: Template6EventPricingPlan[];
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

export interface Template6BlogIndexData {
  chrome: Template6ChromeData;
  banner: {
    title: string;
    subtitle: string;
    imageUrl: string;
  };
  posts: Template6BlogPostCard[];
  sidebar: Template6BlogSidebarData;
}
