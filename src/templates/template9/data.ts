import type { RestaurantFooterData } from "@/shared/restaurant-footer";

export const TEMPLATE9_BASE_PATH = "/templates/template9";
export const TEMPLATE9_PATH_ALIASES: Record<string, string> = {
  "/book": "/reserve",
};

/**
 * Foodee reference photography, wood texture, and decorative icons copied into `public/template9`.
 * Demo routes use these images; live previews keep the Umarella API images.
 */
export const TEMPLATE9_DEMO_IMAGES = {
  slides: [
    "/template9/slide_1.jpg",
    "/template9/slide_2.jpg",
    "/template9/slide_3.jpg",
  ],
  about: "/template9/res_img_1.jpg",
  eventsBg: "/template9/slide_2.jpg",
  typesBg: "/template9/slide_3.jpg",
  bookingBg: "/template9/slide_1.jpg",
  breadcrumb: "/template9/slide_2.jpg",
  woodPattern: "/template9/wood_1.png",
  icons: {
    featuredPlate: "/template9/0103-served-plate_64.png",
    menuVegan: "/template9/0401-vegan.png",
    menuDrinks: "/template9/0301-pina-colada.png",
    menuDishes: "/template9/0302-steak.png",
    eventsChef: "/template9/0402-chef.png",
    contactCoffee: "/template9/0203-coffee-love.png",
    types: [
      "/template9/type-1.png",
      "/template9/type-2.png",
      "/template9/type-3.png",
      "/template9/type-4.png",
    ],
  },
  food: [
    "/template9/res_img_1.jpg",
    "/template9/res_img_2.jpg",
    "/template9/res_img_3.jpg",
    "/template9/res_img_4.jpg",
    "/template9/res_img_5.jpg",
    "/template9/res_img_6.jpg",
    "/template9/res_img_7.jpg",
    "/template9/res_img_8.jpg",
  ],
  gallery: [
    "/template9/res_img_1.jpg",
    "/template9/res_img_2.jpg",
    "/template9/res_img_3.jpg",
    "/template9/res_img_4.jpg",
    "/template9/res_img_5.jpg",
    "/template9/res_img_6.jpg",
    "/template9/res_img_7.jpg",
    "/template9/res_img_8.jpg",
  ],
} as const;

export interface Template9NavItem {
  id: string;
  label: string;
  href: string;
}

export interface Template9BranchSummary {
  id: string;
  name: string;
  slug: string;
  city: string;
  addressLine: string;
  hoursSummary: string;
  bookable: boolean;
}

export interface Template9CtaLink {
  label: string;
  href: string;
}

export interface Template9ChromeData {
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
  navItems: Template9NavItem[];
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
    branches: Template9BranchSummary[];
    quickLinks: { label: string; href: string }[];
    socials: { label: string; href: string }[];
    copyright: string;
  };
}

export interface Template9MenuItemRow {
  id: string;
  name: string;
  description: string;
  imageUrl: string | null;
  priceLabel: string;
  offerLabel: string | null;
  dietary: string[];
}

export interface Template9MenuCategory {
  id: string;
  title: string;
  iconKind: "drinks" | "dishes";
  items: Template9MenuItemRow[];
}

export interface Template9BlogPostCard {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string | null;
  publishedAt: string | null;
  author: string | null;
  tags: string[];
}

export interface Template9BlogSidebarData {
  categories: { name: string; count: number }[];
  recentPosts: Template9BlogPostCard[];
  tags: string[];
}

export interface Template9TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
}

export interface Template9ChefMember {
  name: string;
  role: string;
  bio: string;
  imageUrl: string | null;
  initials: string;
}

export interface Template9HighlightType {
  title: string;
  description: string;
  iconUrl: string;
}

export interface Template9HomeEventCard {
  title: string;
  meta: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface Template9HomeData {
  chrome: Template9ChromeData;
  restaurant: {
    slug: string;
    name: string;
    branches: Template9ChromeData["footer"]["branches"];
  };
  hero: {
    brandName: string;
    subtitlePrefix: string;
    subtitleAccent: string;
    accentHref: string | null;
    slides: string[];
  };
  about: {
    title: string;
    paragraphs: string[];
    imageUrl: string;
    cta: Template9CtaLink | null;
  } | null;
  testimonials: Template9TestimonialItem[];
  featured: {
    title: string;
    subtitle: string;
    items: Template9MenuItemRow[];
  } | null;
  highlights: {
    backgroundImageUrl: string;
    items: Template9HighlightType[];
  };
  menu: {
    title: string;
    subtitle: string;
    categories: Template9MenuCategory[];
    href: string;
  } | null;
  events: {
    title: string;
    subtitle: string;
    backgroundImageUrl: string;
    items: Template9HomeEventCard[];
  } | null;
  reservation: {
    title: string;
    subtitle: string;
    address: string;
    phone: string | null;
    email: string | null;
    hoursSummary: string | null;
    reserveHref: string | null;
  };
}

export interface Template9AboutData {
  chrome: Template9ChromeData;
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
    members: Template9ChefMember[];
  };
  testimonials: Template9TestimonialItem[];
  contactBanner: {
    title: string;
    address: string;
    hours: { label: string; value: string }[];
    phone: string | null;
    email: string | null;
    cta: Template9CtaLink | null;
  };
}

export interface Template9EventPricingPlan {
  title: string;
  priceMinor: number | null;
  period: string;
  features: string[];
  highlighted?: boolean;
}

export interface Template9EventsData {
  chrome: Template9ChromeData;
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
  pricing: { title: string; plans: Template9EventPricingPlan[] };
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

export interface Template9BlogIndexData {
  chrome: Template9ChromeData;
  banner: { title: string; subtitle: string; imageUrl: string };
  posts: Template9BlogPostCard[];
  sidebar: Template9BlogSidebarData;
}
