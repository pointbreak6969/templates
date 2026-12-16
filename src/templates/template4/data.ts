import type { RestaurantFooterData } from "@/shared/restaurant-footer";

export const TEMPLATE4_BASE_PATH = "/templates/template4";
export const TEMPLATE4_PATH_ALIASES: Record<string, string> = {
  "/book": "/reserve",
};

export interface Template4NavItem {
  id: string;
  label: string;
  href: string;
}

export interface Template4CtaLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface Template4BranchSummary {
  id: string;
  slug: string;
  name: string;
  city: string;
  addressLine: string;
  hoursSummary: string;
  bookable: boolean;
}

export interface Template4ChromeData {
  brandName: string;
  brandInitials: string;
  basePath: string;
  homeHref: string;
  showPrices: boolean;
  reserveHref: string | null;
  reserveLabel: string;
  menuHref: string | null;
  aboutHref: string | null;
  eventsHref: string | null;
  blogHref: string | null;
  contactHref: string | null;
  topBar: {
    phone: string | null;
    email: string | null;
    hoursSummary: string;
  };
  navItems: Template4NavItem[];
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
    };
    branches: Template4BranchSummary[];
    galleryImages: { src: string; alt: string }[];
    socials: { label: string; href: string }[];
    privacyHref: string | null;
    contactHref: string | null;
    copyright: string;
  };
}

export interface Template4HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  accentLabel: string;
  subtitle: string;
  imageUrl: string;
  imageAlt: string;
}

export interface Template4MenuPreviewItem {
  id: string;
  name: string;
  description: string;
  price: string;
  originalPrice: string | null;
  badgeText: string | null;
  imageUrl: string | null;
  tags: string[];
}

export interface Template4MenuPreviewGroup {
  id: string;
  title: string;
  items: Template4MenuPreviewItem[];
}

export interface Template4TeamMember {
  name: string;
  role: string;
  bio: string;
  imageUrl: string | null;
  initials: string;
}

export interface Template4TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  initials: string;
  imageUrl: string | null;
}

export interface Template4CustomSectionData {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  imageUrl: string | null;
  cta: Template4CtaLink | null;
}

export interface Template4BlogPostCard {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string | null;
  publishedAt: string | null;
  author: string | null;
  tags: string[];
}

export interface Template4BlogSidebarData {
  categories: { name: string; count: number }[];
  recentPosts: Template4BlogPostCard[];
  tags: string[];
}

export interface Template4BlogIndexData {
  chrome: Template4ChromeData;
  banner: {
    title: string;
    subtitle: string;
    imageUrl: string;
  };
  posts: Template4BlogPostCard[];
  sidebar: Template4BlogSidebarData;
}

export interface Template4StatItem {
  value: string;
  label: string;
}

export interface Template4StrengthItem {
  title: string;
  text: string;
  imageUrl: string | null;
}

export interface Template4AboutData {
  chrome: Template4ChromeData;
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
    stats: Template4StatItem[];
  };
  strengths: {
    eyebrow: string;
    title: string;
    items: Template4StrengthItem[];
  };
  team: {
    eyebrow: string;
    title: string;
    members: Template4TeamMember[];
  };
  testimonials: Template4TestimonialItem[];
  cta: {
    title: string;
    buttonLabel: string;
    buttonHref: string;
  } | null;
}

export interface Template4EventPricingPlan {
  title: string;
  priceMinor: number | null;
  period: string;
  features: string[];
  highlighted: boolean;
}

export interface Template4EventsData {
  chrome: Template4ChromeData;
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
  stats: Template4StatItem[];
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
    cta: Template4CtaLink | null;
  } | null;
  occasions: {
    title: string;
    text: string;
    imageUrl: string;
  }[];
  gallery: {
    imageUrl: string;
    caption: string;
  }[];
  pricing: {
    title: string;
    plans: Template4EventPricingPlan[];
  };
  tabs: {
    title: string;
    body: string;
  }[];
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
