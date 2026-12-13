export type LangMap = Record<string, string>;

export interface UmarellaSiteResponse {
  preview: boolean;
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
    theme: {
      logoUrl?: string | null;
      primaryColor?: string | null;
      secondaryColor?: string | null;
      backgroundColor?: string | null;
      fontHeading?: string | null;
      fontBody?: string | null;
    };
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
        text?: LangMap;
        showSocials?: boolean;
        mode?: "AUTO" | "MANUAL";
        columns?: UmarellaFooterColumn[];
      };
    };
    /** Owner display preferences. */
    display?: {
      showPrices?: boolean;
    };
    seo?: {
      title?: LangMap;
      description?: LangMap;
    };
    integrations?: {
      whatsapp?: {
        phone: string;
        message?: string;
      };
      googleAnalytics?: string;
    };
  };
}

export interface UmarellaNavItem {
  label: LangMap;
  href: string;
  children?: UmarellaNavItem[];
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
  type:
    | "hero"
    | "about"
    | "menu"
    | "features"
    | "gallery"
    | "custom"
    | "contact"
    | string;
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
  kind: "COVER" | "GALLERY" | string;
  alt: string;
}

export interface UmarellaEntryPage {
  slug: string;
  title: string;
  showInNav: boolean;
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
  socials: Record<string, string | null | undefined>;
  cancellationPolicy: string | null;
  entryPages: UmarellaEntryPage[];
  hasPosts: boolean;
  logoUrl: string | null;
  coverUrl: string | null;
  images: UmarellaImage[];
  branches: UmarellaBranch[];
}

export interface UmarellaMenuOffer {
  kind: "PERCENT" | "AMOUNT" | string;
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

export interface UmarellaSetMenuPartItem {
  id: string;
  name: string;
  description: string | null;
  price: UmarellaMoney;
  imageUrl: string | null;
  dietary: string[];
  allergens: string[];
  prepInfo: string | null;
  featured: boolean;
  soldOut: boolean;
  variants: unknown[];
  extras: unknown[];
}

export interface UmarellaSetMenuCategory {
  id: string;
  name: string;
  description: string | null;
  items: UmarellaSetMenuPartItem[];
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
  kind:
    | "STARTERS"
    | "MAIN"
    | "SIDES"
    | "DRINKS"
    | "SPECIAL_OFFERS"
    | "OTHER"
    | string;
  group: {
    id: string;
    name: string;
    imageUrl: string | null;
  } | null;
  allergens: string[];
  dietary: string[];
  spiceLevel: number;
  options: UmarellaMenuOption[];
  soldOut: boolean;
  validFrom: string | null;
  validTo: string | null;
  files: { name: string; kind: string; url: string }[];
  categories: UmarellaSetMenuCategory[];
}

export interface UmarellaMenusResponse {
  menus: UmarellaMenuItem[];
}

export interface UmarellaPostSummary {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string | null;
  publishedAt: string;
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

export interface UmarellaBlock {
  type: string;
  props: {
    id: string;
    look?: UmarellaBlockLook;
    [key: string]: unknown;
  };
}

export interface UmarellaPageDetail {
  slug: string;
  title: string;
  excerpt: string | null;
  coverUrl: string | null;
  category: string | null;
  publishedAt: string;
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

export interface UmarellaBookingResponse {
  reference: string;
  status: "CONFIRMED" | "PENDING" | "CANCELLED" | string;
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
  status: "CONFIRMED" | "PENDING" | "CANCELLED" | string;
  startsAt: string;
  endsAt: string;
  partySize: number;
  restaurant: {
    name: string;
    slug: string;
  };
  specialRequests?: string | null;
  timezone: string;
  canCancel: boolean;
  cancelUntil: string | null;
}

export interface UmarellaWaitlistResponse {
  status: "WAITING" | string;
  desiredStart: string;
  partySize: number;
}

export interface UmarellaSeoResponse {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  openGraph: {
    type: string;
    title: string;
    description: string;
    url: string;
    image: string | null;
  };
  jsonLd: Record<string, unknown>[];
  menuFiles: unknown[];
  sitemap: { path: string; changefreq: string }[];
}

export interface UmarellaApiError {
  code: string;
  message: string;
  details?: { path: string; issue: string }[];
  requestId?: string;
}
