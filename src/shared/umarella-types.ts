export type LangMap = Record<string, string>;

export type UmarellaFont =
  | "inter"
  | "playfair-display"
  | "lora"
  | "montserrat"
  | "poppins"
  | "roboto"
  | "open-sans"
  | "merriweather"
  | "dm-sans"
  | "cormorant-garamond"
  | (string & {});

export type UmarellaHomeSectionType =
  | "hero"
  | "about"
  | "menu"
  | "gallery"
  | "reservations"
  | "contact"
  | "events"
  | "testimonials"
  | "custom"
  | "features"
  | (string & {});

export interface UmarellaWebsiteTheme {
  logoUrl?: string | null;
  logoKey?: string | null;
  showName?: boolean | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
  accentColor?: string | null;
  backgroundColor?: string | null;
  fontHeading?: UmarellaFont | null;
  fontBody?: UmarellaFont | null;
  [key: string]: unknown;
}

export interface UmarellaWebsitePageSeo {
  title?: LangMap;
  description?: LangMap;
  noindex?: boolean;
}

export interface UmarellaWebsiteSeo {
  title?: LangMap;
  description?: LangMap;
  home?: UmarellaWebsitePageSeo;
  about?: UmarellaWebsitePageSeo;
  menu?: UmarellaWebsitePageSeo;
  gallery?: UmarellaWebsitePageSeo;
  reservations?: UmarellaWebsitePageSeo;
  contact?: UmarellaWebsitePageSeo;
  events?: UmarellaWebsitePageSeo;
  privacy?: UmarellaWebsitePageSeo;
  terms?: UmarellaWebsitePageSeo;
  [page: string]: UmarellaWebsitePageSeo | LangMap | undefined;
}

export interface UmarellaSiteResponse {
  preview: boolean;
  domain: string | null;
  restaurant: {
    slug: string;
    name: string;
  };
  website: {
    subdomain: string;
    publishedAt: string | null;
    template: {
      key: string;
      version: number;
    };
    theme: UmarellaWebsiteTheme;
    sections: UmarellaHomeSection[];
    pages: {
      standard: Record<string, boolean>;
      homePage: string | null;
    };
    navigation: {
      header?: {
        mode: "AUTO" | "MANUAL";
        items?: UmarellaNavItem[];
      };
      ctas?: {
        book?: boolean;
        menu?: boolean;
        contact?: boolean;
        directions?: boolean;
      };
      footer?: {
        text?: LangMap | null;
        showSocials?: boolean;
        mode?: "AUTO" | "MANUAL";
        columns?: UmarellaFooterColumn[];
      };
      [key: string]: unknown;
    };
    seo?: UmarellaWebsiteSeo;
    integrations?: {
      googleAnalytics?: string;
      metaPixel?: string;
      searchConsole?: string;
      whatsapp?: {
        phone: string;
        message?: string;
      } | null;
    };
  };
}

export interface UmarellaNavItem {
  label: LangMap;
  href: string;
  children?: { label: LangMap; href: string }[];
}

export interface UmarellaFooterColumn {
  title: LangMap;
  links: { label: LangMap; href: string }[];
}

export interface UmarellaFeatureItem {
  imageUrl?: string | null;
  title?: LangMap;
  text?: LangMap;
}

export interface UmarellaHomeSection {
  id: string;
  type: UmarellaHomeSectionType;
  enabled: boolean;
  content: {
    title?: LangMap;
    subtitle?: LangMap;
    body?: LangMap;
    buttonLabel?: LangMap;
    buttonHref?: string;
    imageUrl?: string | null;
    limit?: number;
    items?: UmarellaFeatureItem[];
    [key: string]: unknown;
  };
}

export interface UmarellaMoney {
  amountMinor: number;
  currency: string;
}

export interface UmarellaShift {
  opens: string;
  closes: string;
}

export interface UmarellaOpeningDay {
  weekday: number; // 0 = Sunday .. 6 = Saturday
  shifts: UmarellaShift[];
}

export interface UmarellaSpecialHours {
  startDate: string;
  endDate: string;
  closed: boolean;
  note?: string | null;
  shifts: UmarellaShift[];
}

export interface UmarellaBranch {
  id: string;
  name: string;
  slug: string;
  onWebsite: boolean;
  isDefault: boolean;
  address: {
    line1: string;
    line2: string | null;
    city: string;
    region: string | null;
    postalCode: string;
    countryCode: string;
  };
  location: {
    latitude: number;
    longitude: number;
  } | null;
  mapEmbedUrl: string | null;
  phone: string | null;
  email: string | null;
  timezone: string;
  currency: string;
  locales: string[];
  defaultLocale: string;
  hours: {
    days: UmarellaOpeningDay[];
    special: UmarellaSpecialHours[];
  };
  booking: {
    enabled: boolean;
    minPartySize?: number;
    maxPartySize?: number;
    maxAdvanceDays?: number;
    cancellationCutoffMin?: number;
    waitlist?: boolean;
    policy?: string | null;
  };
}

export interface UmarellaImage {
  url: string;
  kind: "GALLERY" | "COVER" | (string & {});
  alt: string | null;
}

export interface UmarellaEntryPage {
  slug: string;
  title: string;
  showInNav: boolean;
}

export type UmarellaReviewSource = "WEBSITE" | "GOOGLE" | (string & {});

export interface UmarellaReview {
  id: string;
  source: UmarellaReviewSource;
  author: string;
  authorUrl: string | null;
  rating: number;
  text: string;
  photoUrls: string[];
  reply: string | null;
  createdAt: string;
}

export interface UmarellaRestaurantReviews {
  rating: number | null;
  count: number;
  googleUrl: string | null;
  items: UmarellaReview[];
}

export interface UmarellaRestaurant {
  slug: string;
  name: string;
  description: string | null;
  type: string;
  cuisines: string[];
  priceRange: string | null;
  dietaryOptions: string[];
  facilities: string[];
  paymentMethods: string[];
  socials: Record<string, string>;
  cancellationPolicy: string | null;
  entryPages: UmarellaEntryPage[];
  hasPosts: boolean;
  reviews: UmarellaRestaurantReviews;
  logoUrl: string | null;
  coverUrl: string | null;
  images: UmarellaImage[];
  branches: UmarellaBranch[];
}

export type UmarellaMenuKind =
  | "STARTERS"
  | "MAIN"
  | "SIDES"
  | "BREAKFAST"
  | "LUNCH"
  | "DINNER"
  | "DRINKS"
  | "DESSERT"
  | "SEASONAL"
  | "SPECIAL_OFFERS"
  | "OTHER"
  | (string & {});

export type UmarellaAllergen =
  | "celery"
  | "cereals_gluten"
  | "crustaceans"
  | "eggs"
  | "fish"
  | "lupin"
  | "milk"
  | "molluscs"
  | "mustard"
  | "nuts"
  | "peanuts"
  | "sesame"
  | "soy"
  | "sulphites"
  | (string & {});

export type UmarellaDietary =
  | "vegetarian"
  | "vegan"
  | "gluten_free"
  | "lactose_free"
  | "halal"
  | "kosher"
  | "pescatarian"
  | "keto"
  | "organic"
  | (string & {});

export interface UmarellaMenuOffer {
  kind: "PERCENT" | "AMOUNT" | (string & {});
  value: number;
  label: string | null;
  endsAt: string | null;
  salePriceMinor: number;
}

export interface UmarellaMenuOptionChoice {
  name: string;
  priceDeltaMinor: number;
}

export interface UmarellaMenuOption {
  name: string;
  choices: UmarellaMenuOptionChoice[];
}

export interface UmarellaMenuGroupRef {
  key: string;
  kind: UmarellaMenuKind | null;
  id: string | null;
  name: string | null;
  imageUrl: string | null;
}

export interface UmarellaDishCategoryRef {
  id: string;
  name: string;
}

export interface UmarellaSetMenuVariant {
  id: string;
  name: string;
  priceMinor: number;
}

export interface UmarellaSetMenuExtra {
  id: string;
  name: string;
  priceMinor: number;
}

export interface UmarellaSetMenuPartItem {
  id: string;
  name: string;
  description: string | null;
  price: UmarellaMoney;
  imageUrl: string | null;
  dietary: UmarellaDietary[];
  allergens: UmarellaAllergen[];
  prepInfo: string | null;
  featured: boolean;
  soldOut: boolean;
  variants: UmarellaSetMenuVariant[];
  extras: UmarellaSetMenuExtra[];
}

export interface UmarellaSetMenuCategory {
  id: string;
  name: string;
  description: string | null;
  items: UmarellaSetMenuPartItem[];
}

export interface UmarellaMenuFile {
  name: string;
  kind: "PDF" | "IMAGE" | (string & {});
  url: string;
}

export interface UmarellaMenuPdf {
  branchId: string;
  name: string;
  url: string;
}

export interface UmarellaMenuItem {
  id: string;
  branchId: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  featured: boolean;
  dishOfDay: boolean;
  price: UmarellaMoney;
  offer: UmarellaMenuOffer | null;
  kind: UmarellaMenuKind;
  group: {
    id: string;
    name: string;
    imageUrl: string | null;
  } | null;
  groups: UmarellaMenuGroupRef[];
  dishCategories: UmarellaDishCategoryRef[];
  allergens: UmarellaAllergen[];
  dietary: UmarellaDietary[];
  spiceLevel: number;
  options: UmarellaMenuOption[];
  soldOut: boolean;
  validFrom: string | null;
  validTo: string | null;
  files: UmarellaMenuFile[];
  categories: UmarellaSetMenuCategory[];
}

export interface UmarellaMenusResponse {
  menus: UmarellaMenuItem[];
  pdfs: UmarellaMenuPdf[];
}

export interface UmarellaPostSummary {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string | null;
  publishedAt: string | null;
}

export interface UmarellaPostDetail extends UmarellaPostSummary {
  content: string;
  blocks: UmarellaBlock[];
  author: string | null;
  tags: string[];
  seo: {
    title: string | null;
    description: string | null;
    noindex: boolean;
  };
}

export interface UmarellaPostsResponse {
  data: UmarellaPostSummary[];
}

export interface UmarellaBlockLook {
  hide?: {
    phone?: boolean;
    tablet?: boolean;
    desktop?: boolean;
  };
  tablet?: Record<string, unknown>;
  phone?: Record<string, unknown>;
  [key: string]: unknown;
}

export type UmarellaKnownBlock =
  | {
      type: "Hero";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        imageUrl: string | null;
        title: string;
        subtitle: string;
        buttonLabel: string;
        buttonHref: string;
        note?: string;
        align?: "left" | "center";
        height?: "medium" | "large" | "screen";
      };
    }
  | {
      type: "Heading";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        text: string;
        level: "1" | "2" | "3" | "4";
        align: "left" | "center" | "right";
      };
    }
  | {
      type: "Text";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        body: string;
        align?: "left" | "center";
        size?: "small" | "normal" | "large";
      };
    }
  | {
      type: "Image";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        imageUrl: string | null;
        alt: string;
        caption: string;
        size?: "full" | "medium" | "small";
        height?: "auto" | "small" | "medium" | "large";
        position?: "center" | "top" | "bottom" | "left" | "right";
      };
    }
  | {
      type: "ImageText";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        imageUrl: string | null;
        side: "left" | "right";
        title: string;
        body: string;
        buttonLabel: string;
        buttonHref: string;
      };
    }
  | {
      type: "Gallery";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        images: { imageUrl: string | null; alt: string }[];
      };
    }
  | {
      type: "Video";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        embedUrl: string;
        caption: string;
      };
    }
  | {
      type: "Button";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        label: string;
        href: string;
        align?: "left" | "center" | "right";
        style?: "filled" | "outline";
        size?: "small" | "medium" | "large";
        width?: "auto" | "full";
      };
    }
  | {
      type: "Faq";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        title: string;
        items: { question: string; answer: string }[];
      };
    }
  | {
      type: "Testimonials";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        title: string;
        items: { quote: string; name: string }[];
      };
    }
  | {
      type: "Team";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        title: string;
        members: { imageUrl: string | null; name: string; role: string }[];
      };
    }
  | {
      type: "Spacer";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        size: "small" | "medium" | "large";
      };
    }
  | {
      type: "Divider";
      props: {
        id: string;
        look?: UmarellaBlockLook;
      };
    }
  | {
      type: "Menu";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        title: string;
        limit: number;
      };
    }
  | {
      type: "Hours";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        title: string;
      };
    }
  | {
      type: "Map";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        title: string;
      };
    }
  | {
      type: "Posts";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        title: string;
        limit: number;
      };
    }
  | {
      type: "Booking";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        title: string;
        body: string;
        buttonLabel: string;
      };
    }
  | {
      type: "Columns";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        ratio: "1:1" | "2:1" | "1:2" | "1:1:1";
        align?: "top" | "middle" | "bottom" | "stretch";
        gap?: "small" | "medium" | "large";
        blockGap?: "none" | "small" | "medium" | "large";
        first: UmarellaBlock[];
        second: UmarellaBlock[];
        third: UmarellaBlock[];
      };
    }
  | {
      type: "Grid";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        columns: "2" | "3" | "4";
        align?: "top" | "middle" | "bottom" | "stretch";
        gap?: "small" | "medium" | "large";
        items: UmarellaBlock[];
      };
    }
  | {
      type: "Section";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        background: "none" | "soft" | "dark" | "brand";
        width?: "contained" | "full";
        gap?: "none" | "small" | "medium" | "large";
        height?: "auto" | "small" | "medium" | "large" | "screen";
        imagePosition?: "center" | "top" | "bottom" | "left" | "right";
        imageAttachment?: "scroll" | "fixed";
        imageUrl?: string | null;
        spacing: "small" | "medium" | "large";
        content: UmarellaBlock[];
      };
    }
  | {
      type: "Cards";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        columns: "2" | "3" | "4";
        items: {
          imageUrl: string | null;
          title: string;
          text: string;
          buttonLabel: string;
          buttonHref: string;
        }[];
      };
    }
  | {
      type: "Banner";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        title: string;
        text: string;
        buttonLabel: string;
        buttonHref: string;
        background: "brand" | "dark" | "soft";
      };
    }
  | {
      type: "Stats";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        items: { value: string; label: string }[];
      };
    }
  | {
      type: "Pricing";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        plans: {
          title: string;
          price: number | null;
          period: string;
          features: string;
          buttonLabel: string;
          buttonHref: string;
          featured: boolean;
        }[];
      };
    }
  | {
      type: "Carousel";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        items: { imageUrl: string | null; title: string; text: string }[];
        autoplay: boolean;
      };
    }
  | {
      type: "Tabs";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        items: { title: string; body: string }[];
      };
    }
  | {
      type: "Logos";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        images: { imageUrl: string | null; alt: string }[];
        moving: boolean;
      };
    }
  | {
      type: "Announcement";
      props: {
        id: string;
        look?: UmarellaBlockLook;
        text: string;
        buttonLabel: string;
        buttonHref: string;
        background: "brand" | "dark" | "soft";
        sticky: boolean;
      };
    };

export type UmarellaBlockType = UmarellaKnownBlock["type"];

export interface UmarellaBlock {
  type: UmarellaBlockType | (string & {});
  props: {
    id: string;
    look?: UmarellaBlockLook;
    [key: string]: unknown;
  };
}

export interface UmarellaPageDetail {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string | null;
  publishedAt: string | null;
  content: string;
  blocks: UmarellaBlock[];
  author: string | null;
  tags: string[];
  seo: {
    title: string | null;
    description: string | null;
    noindex: boolean;
  };
}

export interface UmarellaAvailabilitySlot {
  startsAt: string;
  endsAt: string;
  available: boolean;
  waitlistable: boolean;
}

export interface UmarellaAvailabilityResponse {
  date: string;
  timezone: string;
  partySize: number;
  durationMin: number;
  slots: UmarellaAvailabilitySlot[];
}

export type UmarellaReservationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | "NO_SHOW"
  | "REJECTED"
  | "WAITLISTED"
  | (string & {});

export type UmarellaWaitlistStatus =
  | "WAITING"
  | "OFFERED"
  | "CONVERTED"
  | "EXPIRED"
  | "CANCELLED"
  | (string & {});

export interface UmarellaBookingRequest {
  branchId?: string;
  challengeToken?: string;
  startsAt: string;
  partySize: number;
  areaId?: string;
  guest: {
    name: string;
    email?: string;
    phone?: string;
    locale?: string;
    marketingConsent?: boolean;
  };
  specialRequests?: string;
}

export interface UmarellaBookingResponse {
  reference: string;
  status: UmarellaReservationStatus;
  startsAt: string;
  endsAt: string;
  partySize: number;
  restaurant: {
    name: string;
    slug: string;
  };
  manageToken: string;
}

export interface UmarellaReservationDetail {
  reference: string;
  status: UmarellaReservationStatus;
  startsAt: string;
  endsAt: string;
  partySize: number;
  specialRequests: string | null;
  timezone: string;
  restaurant: {
    name: string;
    slug: string;
  };
  canCancel: boolean;
  cancelUntil: string | null;
}

export interface UmarellaWaitlistRequest {
  branchId?: string;
  challengeToken?: string;
  desiredStart: string;
  partySize: number;
  guest: {
    name: string;
    email?: string;
    phone?: string;
    locale?: string;
    marketingConsent?: boolean;
  };
}

export interface UmarellaWaitlistResponse {
  status: UmarellaWaitlistStatus;
  desiredStart: string;
  partySize: number;
}

export interface UmarellaEnquiryRequest {
  kind: "CONTACT" | "EVENT" | "NEWSLETTER";
  branchId?: string;
  name?: string;
  email: string;
  phone?: string;
  message?: string;
  eventPackage?: string;
  eventDate?: string;
  guests?: number;
  locale?: "pt-PT" | "en";
  challengeToken?: string;
}

export interface UmarellaEnquiryResponse {
  received: true;
}

export interface UmarellaReviewRequest {
  name: string;
  email: string;
  rating: number;
  content: string;
  challengeToken?: string;
}

export interface UmarellaReviewResponse {
  received: true;
}

export interface UmarellaSeoResponse {
  title: string;
  description: string | null;
  canonicalUrl: string;
  robots: string;
  openGraph: {
    type: string;
    title: string;
    description: string | null;
    url: string;
    image?: string;
  };
  jsonLd: Record<string, unknown>[];
  menuFiles: string[];
  sitemap: { path: string; changefreq: string }[];
}

export interface UmarellaPublicTemplateItem {
  key: string;
  name: string;
  category:
    | "fine-dining"
    | "casual"
    | "cafe"
    | "bakery"
    | "fast-food"
    | "bar"
    | "pizzeria"
    | "asian"
    | "hotel"
    | "multi-location"
    | (string & {});
  version: number;
  previewImageUrl: string | null;
}

export interface UmarellaPublicTemplatesResponse {
  data: UmarellaPublicTemplateItem[];
}

export interface UmarellaApiError {
  code: string;
  message: string;
  details?: { path: string; issue: string }[];
  requestId?: string;
}
