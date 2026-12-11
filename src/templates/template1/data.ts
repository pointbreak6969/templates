import type { GalleryItem } from "@/components/ui/perspective-gallery";
import type { DoormatFooterData } from "@/shared/umarella-helpers";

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
  homeHref: string;
  reserveHref: string | null;
  navItems: Template1NavItem[];
  doormatFooter: DoormatFooterData;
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
    columns: {
      title: string;
      links: { label: string; href: string }[];
    }[];
    socials: { label: string; href: string }[];
    copyright: string;
  };
}

export interface Template1MenuCategory {
  id: string;
  title: string;
  description: string;
  image: {
    src: string;
    alt: string;
  };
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
  ctaLabel: string;
  ctaHref: string;
  image: {
    src: string;
    alt: string;
  };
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
  };
  viewMenuButtonLabel: string;
  menuHref: string;
  menuCategories: Template1MenuCategory[];
  carouselItems: Template1CarouselItem[];
  privateEvents: Template1SplitFeatureData;
  reserveNow: Template1SplitFeatureData;
  gallery: {
    eyebrow: string;
    title: string;
    description: string;
    items: GalleryItem[];
  };
}
