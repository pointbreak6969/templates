import type { GalleryItem } from "@/components/ui/perspective-gallery";
import type { RestaurantFooterData } from "@/shared/restaurant-footer";
import type { SiteCapabilities } from "@/shared/umarella-capabilities";
import type { DoormatFooterData } from "@/shared/umarella-helpers";
import type {
  UmarellaMenuItem,
  UmarellaPostSummary,
  UmarellaRestaurant,
} from "@/shared/umarella-types";

export interface Template1NavChild {
  label: string;
  href: string;
}

export interface Template1NavItem {
  id: string;
  label: string;
  href: string;
  icon:
    | "home"
    | "info"
    | "utensils"
    | "calendar"
    | "mail"
    | "book"
    | "sparkles";
  children?: Template1NavChild[];
}

export interface Template1ChromeData {
  brandName: string;
  menuButtonLabel: string;
  reserveButtonLabel: string;
  menuDescription: string;
  /** Site root for this template instance ("" on tenant domains). */
  basePath: string;
  homeHref: string;
  contactHref: string | null;
  reserveHref: string | null;
  showPrices: boolean;
  navItems: Template1NavItem[];
  doormatFooter: DoormatFooterData;
  restaurantFooter: RestaurantFooterData;
}

export interface Template1MenuCategory {
  id: string;
  title: string;
  description: string;
  image: {
    src: string;
    alt: string;
  } | null;
}

export interface Template1CarouselItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: {
    src: string;
    alt: string;
  };
}

export interface Template1SplitFeatureData {
  id: string;
  eyebrow: string;
  heading: string;
  description: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  image: {
    src: string;
    alt: string;
  } | null;
}

export interface Template1FeatureCard {
  title: string;
  text: string;
  imageUrl: string | null;
}

export interface Template1FeaturesSectionData {
  eyebrow: string;
  title: string;
  items: Template1FeatureCard[];
}

export interface Template1DishOfDayData {
  branchId: string;
  name: string;
  description: string;
  price: string;
  imageUrl: string | null;
  href: string;
}

export interface Template1GalleryData {
  eyebrow: string;
  title: string;
  description: string;
  items: GalleryItem[];
}

export interface Template1Testimonial {
  quote: string;
  name: string;
}

export interface Template1FaqData {
  title: string;
  items: { question: string; answer: string }[];
}

/** Server-built props for the CMS block renderer (client-safe: only plain data). */
export interface Template1BlocksContext {
  restaurant: UmarellaRestaurant;
  dishes: UmarellaMenuItem[];
  posts: UmarellaPostSummary[];
  basePath: string;
  capabilities: SiteCapabilities;
}

export interface Template1HomeData {
  chrome: Template1ChromeData;
  welcomePrefix: string;
  welcomeSubjectPrefix: string;
  brandName: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: {
    src: string;
    alt: string;
  } | null;
  viewMenuButtonLabel: string;
  /** `null` when the menu page is disabled. */
  menuHref: string | null;
  menuCategories: Template1MenuCategory[];
  carouselItems: Template1CarouselItem[];
  /** `null` when the events page is disabled or has no content. */
  privateEvents: Template1SplitFeatureData | null;
  /** `null` when reservations or the events page are disabled. */
  reserveNow: Template1SplitFeatureData | null;
  /** Additional enabled `type: "custom"` sections from the backend. */
  customSections: Template1SplitFeatureData[];
  /** `null` when no gallery images are available. */
  gallery: Template1GalleryData | null;
}
