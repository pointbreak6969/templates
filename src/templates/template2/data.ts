import type { RestaurantFooterData } from "@/shared/restaurant-footer";
import type { DoormatFooterData } from "@/shared/umarella-helpers";

export interface Template2NavItem {
  id: string;
  label: string;
  href: string;
}

export interface Template2FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export interface Template2FooterData {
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
  columns: Template2FooterColumn[];
  socials: { label: string; href: string }[];
  cuisines: string[];
}

/**
 * Header/footer view model. Every optional href is `null` when the matching
 * route is disabled for the current restaurant, so components can skip the link.
 */
export interface Template2ChromeData {
  basePath: string;
  brandName: string;
  logoUrl: string | null;
  homeHref: string;
  menuHref: string | null;
  aboutHref: string | null;
  eventsHref: string | null;
  blogHref: string | null;
  contactHref: string | null;
  privacyHref: string | null;
  reserveHref: string | null;
  reserveLabel: string;
  showPrices: boolean;
  navItems: Template2NavItem[];
  doormatFooter: DoormatFooterData;
  restaurantFooter: RestaurantFooterData;
  footer: Template2FooterData;
}

export interface Template2HeroDish {
  id: string;
  name: string;
  description?: string;
  price: string;
  badgeText: string;
  imageUrl: string;
  alt: string;
  tag?: {
    label: string;
    tone: "vegan" | "hot";
  } | null;
  categoryKey?: Template2MenuCategoryKey;
}

export interface Template2AboutSectionData {
  heading: string;
  paragraphs: string[];
  image: {
    src: string;
    alt: string;
  } | null;
  experience: {
    value: string;
    label: string;
  } | null;
  locationLabel: string | null;
  signOff: string;
  cta: {
    label: string;
    href: string;
  } | null;
}

export type Template2AboutData = Template2AboutSectionData;

export interface Template2PopularDish {
  id: string;
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  tag: {
    label: string;
    tone: "vegan" | "hot";
  } | null;
  categoryKey?: Template2MenuCategoryKey;
}

export interface Template2PopularDishesData {
  heading: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string | null;
  items: Template2PopularDish[];
}

export interface Template2CustomSectionItem {
  id: string;
  eyebrow: string | null;
  title: string;
  body: string;
  imageUrl: string | null;
  imageAlt: string;
  cta: {
    label: string;
    href: string;
  } | null;
}

export interface Template2GalleryItem {
  id: string;
  src: string;
  alt: string;
  aspect: "portrait" | "landscape" | "square" | "tall";
}

export interface Template2GalleryData {
  eyebrow: string;
  heading: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string | null;
  items: Template2GalleryItem[];
}

export type Template2MenuCategoryKey =
  | "appetizers"
  | "main-course"
  | "desserts"
  | "drinks";

export interface Template2MenuCardItem {
  id: string;
  name: string;
  description: string;
  price: string;
  originalPrice: string | null;
  imageUrl: string | null;
  soldOut: boolean;
  badge: {
    label: string;
    tone: "hot" | "vegan" | "offer" | "soldOut";
  } | null;
  dietary: string[];
}

export interface Template2MenuCategorySection {
  key: Template2MenuCategoryKey;
  title: string;
  subtitle: string;
  items: Template2MenuCardItem[];
}

export interface Template2MenuBranch {
  id: string;
  slug: string;
  name: string;
  city: string;
  addressLine: string;
  bookingEnabled: boolean;
  categories: Template2MenuCategorySection[];
}

export interface Template2MenuPageData {
  chrome: Template2ChromeData;
  hasMenuPage: boolean;
  hasMenuItems: boolean;
  title: string;
  subtitle: string;
  branches: Template2MenuBranch[];
}

export interface Template2EventPackage {
  title: string;
  price: string | null;
  period: string;
  features: string[];
  featured: boolean;
}

export interface Template2EventSpaceCard {
  title: string;
  text: string;
  imageUrl: string | null;
}

export interface Template2EventsPageData {
  chrome: Template2ChromeData;
  hasEventsPage: boolean;
  title: string;
  subtitle: string;
  announcement: string | null;
  stats: { value: string; label: string }[];
  room: {
    heading: string;
    bodyHtml: string;
    imageUrl: string | null;
    imageAlt: string;
  };
  packages: Template2EventPackage[];
  spaces: Template2EventSpaceCard[];
  testimonials: { quote: string; name: string }[];
  faq: { question: string; answer: string }[];
}

export interface Template2AboutPageData {
  chrome: Template2ChromeData;
  hasAboutPage: boolean;
  title: string;
  eyebrow: string;
  heading: string;
  excerpt: string;
  contentHtml: string;
  image: {
    src: string;
    alt: string;
  } | null;
  experience: {
    value: string;
    label: string;
  } | null;
  houseInfo: {
    cancellationPolicyHtml: string;
    cuisines: string[];
    dietaryOptions: string[];
    facilities: string[];
    paymentMethods: string[];
  };
}

export interface Template2ReservePageData {
  chrome: Template2ChromeData;
  restaurant: import("@/shared/umarella-types").UmarellaRestaurant;
  initialAvailability: import("@/shared/umarella-types").UmarellaAvailabilityResponse;
  featuredDish: {
    name: string;
    description: string;
    price: string;
    imageUrl: string;
  } | null;
}

export interface Template2BlogPageData {
  chrome: Template2ChromeData;
  posts: import("@/shared/umarella-types").UmarellaPostSummary[];
}

export interface Template2BlogPostPageData {
  chrome: Template2ChromeData;
  post: import("@/shared/umarella-types").UmarellaPostDetail;
}

export interface Template2ServiceHoursInfo {
  timezone: string;
  days: import("@/shared/umarella-types").UmarellaOpeningDay[];
  fallbackSchedule: string | null;
  branchName: string;
}

export interface Template2HomeData {
  chrome: Template2ChromeData;
  hasReservations: boolean;
  eyebrow: string;
  headline: string;
  subtitle: string;
  heroImage: {
    src: string;
    alt: string;
  } | null;
  primaryCta: {
    label: string;
    href: string;
  } | null;
  previewHeading: string;
  dishes: Template2HeroDish[];
  serviceHours: Template2ServiceHoursInfo | null;
  about: Template2AboutSectionData | null;
  popularDishes: Template2PopularDishesData | null;
  customSections: Template2CustomSectionItem[];
  gallery: Template2GalleryData | null;
}
