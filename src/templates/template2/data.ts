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
  };
  columns: Template2FooterColumn[];
  socials: { label: string; href: string }[];
  cuisines: string[];
  copyright: string;
}

export interface Template2ChromeData {
  brandName: string;
  homeHref: string;
  reserveHref: string | null;
  reserveLabel: string;
  navItems: Template2NavItem[];
  doormatFooter: DoormatFooterData;
  footer: Template2FooterData;
}

export interface Template2HeroDish {
  id: string;
  name: string;
  price: string;
  badgeText: string;
  imageUrl: string;
  alt: string;
}

export interface Template2AboutData {
  heading: string;
  paragraphs: string[];
  image: {
    src: string;
    alt: string;
  };
  experience: {
    value: string;
    label: string;
  };
  signOff: string;
}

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
}

export interface Template2PopularDishesData {
  heading: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  items: Template2PopularDish[];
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
  imageUrl: string;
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
  imageUrl: string;
}

export interface Template2EventsPageData {
  chrome: Template2ChromeData;
  title: string;
  subtitle: string;
  announcement: string | null;
  stats: { value: string; label: string }[];
  room: {
    heading: string;
    bodyHtml: string;
    imageUrl: string;
    imageAlt: string;
  };
  packages: Template2EventPackage[];
  spaces: Template2EventSpaceCard[];
  testimonials: { quote: string; name: string }[];
  faq: { question: string; answer: string }[];
}

export interface Template2AboutPageData {
  chrome: Template2ChromeData;
  title: string;
  eyebrow: string;
  heading: string;
  excerpt: string;
  contentHtml: string;
  image: {
    src: string;
    alt: string;
  };
  experience: {
    value: string;
    label: string;
  };
  features: {
    eyebrow: string;
    title: string;
    items: { title: string; text: string; imageUrl: string | null }[];
  } | null;
  team: {
    title: string;
    members: { name: string; role: string; imageUrl: string | null }[];
  } | null;
  houseInfo: {
    cancellationPolicyHtml: string;
    cuisines: string[];
    dietaryOptions: string[];
    facilities: string[];
    paymentMethods: string[];
  };
}

export interface Template2HomeData {
  chrome: Template2ChromeData;
  eyebrow: string;
  headline: string;
  subtitle: string;
  heroImage: {
    src: string;
    alt: string;
  };
  primaryCta: {
    label: string;
    href: string;
  };
  dishes: Template2HeroDish[];
  callouts: {
    top: string;
    bottom: string;
  };
  about: Template2AboutData;
  popularDishes: Template2PopularDishesData;
  gallery: Template2GalleryData;
}
