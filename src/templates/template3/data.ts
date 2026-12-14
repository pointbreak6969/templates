export const TEMPLATE3_BASE_PATH = "/templates/template3";
export const TEMPLATE3_PATH_ALIASES: Record<string, string> = {
  "/book": "/reserve",
};

export interface Template3NavItem {
  id: string;
  label: string;
  href: string;
}

export interface Template3FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export interface Template3BranchSummary {
  id: string;
  name: string;
  slug: string;
  city: string;
  addressLine: string;
  hoursSummary: string;
  bookable: boolean;
}

export interface Template3ChromeData {
  brandName: string;
  basePath: string;
  homeHref: string;
  reserveHref: string | null;
  reserveLabel: string;
  hasContactPage: boolean;
  hasMenuPage: boolean;
  showPrices: boolean;
  navItems: Template3NavItem[];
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
    branches: Template3BranchSummary[];
    columns: Template3FooterColumn[];
    socials: { label: string; href: string }[];
    copyright: string;
  };
}

export interface Template3HeroData {
  eyebrow: string;
  title: string;
  subtitle: string;
  imageUrl: string | null;
  imageAlt: string;
  primaryCta: {
    label: string;
    href: string;
  } | null;
  secondaryCta: {
    label: string;
    href: string;
    isReserve?: boolean;
  } | null;
}

export interface Template3FeaturedDish {
  id: string;
  name: string;
  category: string;
  description: string;
  price: string;
  originalPrice: string | null;
  badgeText: string | null;
  imageUrl: string | null;
  imageAlt: string;
  href: string | null;
}

export interface Template3VideoStoryData {
  eyebrow: string;
  title: string;
  paragraphs: string[];
  videoEmbedUrl: string | null;
  watchLabel: string;
  watchCaption: string;
  images: {
    main: { src: string; alt: string } | null;
    topLeft: { src: string; alt: string } | null;
    bottomRight: { src: string; alt: string } | null;
  };
}

export interface Template3ExperienceItem {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  imageUrl: string | null;
  imageAlt: string;
  isIcon?: boolean;
  cta: {
    label: string;
    href: string;
  } | null;
}

export interface Template3MenuBannerData {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  backgroundImageUrl: string | null;
}

export interface Template3TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  initials: string;
}

export interface Template3TestimonialsData {
  eyebrow: string;
  title: string;
  subtitle: string;
  items: Template3TestimonialItem[];
}

export interface Template3CustomSectionData {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  imageUrl: string | null;
  imageAlt: string;
  cta: {
    label: string;
    href: string;
    external: boolean;
  } | null;
}

export interface Template3ReserveShowcaseData {
  mode: "reserve" | "visit";
  eyebrow: string;
  title: string;
  description: string;
  images: {
    main: { src: string; alt: string } | null;
    topInset: { src: string; alt: string } | null;
    bottomInset: { src: string; alt: string } | null;
  };
  primaryAction: {
    eyebrow: string;
    label: string;
    href: string;
    icon: "calendar" | "pin" | "menu";
  } | null;
  secondaryAction: {
    eyebrow: string;
    label: string;
    href: string;
  } | null;
  branches: Template3BranchSummary[];
}

export interface Template3HomeData {
  chrome: Template3ChromeData;
  hero: Template3HeroData;
  featuredDishes: {
    eyebrow: string;
    title: string;
    items: Template3FeaturedDish[];
  } | null;
  videoStory: Template3VideoStoryData | null;
  experiences: {
    eyebrow: string;
    title: string;
    items: Template3ExperienceItem[];
  } | null;
  menuBanner: Template3MenuBannerData | null;
  testimonials: Template3TestimonialsData | null;
  customSections: Template3CustomSectionData[];
  reserveShowcase: Template3ReserveShowcaseData | null;
}

export interface Template3TeamMember {
  name: string;
  role: string;
  imageUrl: string | null;
  initials: string;
}

export interface Template3StrengthItem {
  title: string;
  text: string;
  imageUrl: string | null;
}

export interface Template3StatItem {
  value: string;
  label: string;
}

export interface Template3AboutData {
  chrome: Template3ChromeData;
  banner: {
    eyebrow: string;
    title: string;
    subtitle: string;
    imageUrl: string | null;
  };
  intro: {
    eyebrow: string;
    title: string;
    excerpt: string;
    contentHtml: string;
    stats: Template3StatItem[];
  };
  videoStory: Template3VideoStoryData | null;
  strengths: {
    eyebrow: string;
    title: string;
    items: Template3StrengthItem[];
  } | null;
  team: {
    eyebrow: string;
    title: string;
    members: Template3TeamMember[];
  } | null;
  testimonials: Template3TestimonialsData | null;
}

export interface Template3BlogPostCard {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string | null;
  publishedAt: string;
  author: string | null;
  tags: string[];
}

export interface Template3BlogSidebarData {
  categories: { name: string; count: number }[];
  recentPosts: Template3BlogPostCard[];
  tags: string[];
}

export interface Template3BlogIndexData {
  chrome: Template3ChromeData;
  banner: {
    eyebrow: string;
    title: string;
    subtitle: string;
    imageUrl: string | null;
  };
  posts: Template3BlogPostCard[];
  sidebar: Template3BlogSidebarData;
}

export interface Template3EventPricingPlan {
  title: string;
  priceMinor: number | null;
  period: string;
  features: string[];
  buttonLabel: string;
  featured: boolean;
}

export interface Template3EventsData {
  chrome: Template3ChromeData;
  currency: string;
  showPrices: boolean;
  banner: {
    eyebrow: string;
    title: string;
    subtitle: string;
    note: string;
    imageUrl: string | null;
  };
  announcement: {
    text: string;
    buttonLabel: string;
  } | null;
  contentHtml: string;
  stats: Template3StatItem[];
  room: {
    eyebrow: string;
    title: string;
    bodyHtml: string;
    imageUrl: string | null;
    imageAlt: string;
    caption: string;
  } | null;
  foodToShare: {
    eyebrow: string;
    title: string;
    bodyHtml: string;
    imageUrl: string | null;
    cta: {
      label: string;
      href: string;
    } | null;
  } | null;
  occasions: string[];
  gallery: { imageUrl: string; alt: string }[];
  pricing: {
    title: string;
    plans: Template3EventPricingPlan[];
  } | null;
  tabs: { title: string; body: string }[];
  faq: {
    title: string;
    items: { question: string; answer: string }[];
  } | null;
  bookingBanner: {
    title: string;
    body: string;
    reserveCta: {
      label: string;
      href: string;
    } | null;
  };
}

export interface Template3PrivacyData {
  chrome: Template3ChromeData;
  banner: {
    eyebrow: string;
    title: string;
    subtitle: string;
    imageUrl: string | null;
  };
  contentHtml: string;
}
