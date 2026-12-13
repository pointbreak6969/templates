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
  city: string;
  addressLine: string;
  hoursSummary: string;
  bookable: boolean;
}

export interface Template3ChromeData {
  brandName: string;
  homeHref: string;
  reserveHref: string | null;
  reserveLabel: string;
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
    };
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
  imageUrl: string;
  imageAlt: string;
  primaryCta: {
    label: string;
    href: string;
  };
  secondaryCta: {
    label: string;
    href: string;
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
  imageUrl: string;
  imageAlt: string;
  href: string;
}

export interface Template3VideoStoryData {
  eyebrow: string;
  title: string;
  paragraphs: string[];
  videoEmbedUrl: string | null;
  watchLabel: string;
  watchCaption: string;
  images: {
    main: { src: string; alt: string };
    topLeft: { src: string; alt: string };
    bottomRight: { src: string; alt: string };
  };
}

export interface Template3ExperienceItem {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  href: string;
}

export interface Template3MenuBannerData {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  backgroundImageUrl: string;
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

export interface Template3ReserveShowcaseData {
  eyebrow: string;
  title: string;
  description: string;
  images: {
    main: { src: string; alt: string };
    topInset: { src: string; alt: string };
    bottomInset: { src: string; alt: string };
  };
  primaryAction: {
    eyebrow: string;
    label: string;
    href: string;
  };
  secondaryAction: {
    eyebrow: string;
    label: string;
    href: string;
  };
  branches: Template3BranchSummary[];
}

export interface Template3HomeData {
  chrome: Template3ChromeData;
  hero: Template3HeroData;
  featuredDishes: {
    eyebrow: string;
    title: string;
    items: Template3FeaturedDish[];
  };
  videoStory: Template3VideoStoryData;
  experiences: {
    eyebrow: string;
    title: string;
    items: Template3ExperienceItem[];
  };
  menuBanner: Template3MenuBannerData;
  testimonials: Template3TestimonialsData;
  reserveShowcase: Template3ReserveShowcaseData;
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
    imageUrl: string;
  };
  intro: {
    eyebrow: string;
    title: string;
    excerpt: string;
    contentHtml: string;
    stats: Template3StatItem[];
  };
  videoStory: Template3VideoStoryData;
  strengths: {
    eyebrow: string;
    title: string;
    items: Template3StrengthItem[];
  };
  team: {
    eyebrow: string;
    title: string;
    members: Template3TeamMember[];
  };
  testimonials: Template3TestimonialsData;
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
    imageUrl: string;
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
  banner: {
    eyebrow: string;
    title: string;
    subtitle: string;
    note: string;
    imageUrl: string;
  };
  announcement: {
    text: string;
    buttonLabel: string;
  } | null;
  stats: Template3StatItem[];
  room: {
    title: string;
    bodyHtml: string;
    imageUrl: string;
    imageAlt: string;
    caption: string;
  };
  foodToShare: {
    title: string;
    bodyHtml: string;
    imageUrl: string;
    ctaLabel: string;
    ctaHref: string;
  };
  occasions: string[];
  gallery: { imageUrl: string; alt: string }[];
  pricing: {
    title: string;
    plans: Template3EventPricingPlan[];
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
  };
}


