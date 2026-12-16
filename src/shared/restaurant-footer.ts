import {
  formatBranchHours,
  formatTagLabel,
  getOptionalMainBranch,
  pick,
  stripHtml,
  summarizeText,
} from "./umarella-helpers";
import type { SiteCapabilities } from "./umarella-capabilities";
import type {
  UmarellaPostSummary,
  UmarellaRestaurant,
  UmarellaSiteResponse,
} from "./umarella-types";

export interface RestaurantFooterLink {
  label: string;
  href: string;
}

export interface RestaurantFooterHoursRow {
  label: string;
  value: string;
}

export interface RestaurantFooterData {
  brandName: string;
  homeHref: string;
  eyebrow: string | null;
  tagline: string;
  aboutLinks: RestaurantFooterLink[];
  exploreLinks: RestaurantFooterLink[];
  contact: {
    addressLines: string[];
    phone: string | null;
    email: string | null;
    directionsHref: string | null;
  } | null;
  hours: RestaurantFooterHoursRow[];
  specialHoursNote: string | null;
  cta: {
    heading: string;
    description: string;
    buttonLabel: string;
    buttonHref: string;
  } | null;
  socials: { label: string; href: string }[];
  legalLinks: RestaurantFooterLink[];
  copyright: string;
}

export interface BuildRestaurantFooterOptions {
  basePath: string;
  siteData: UmarellaSiteResponse;
  restaurant: UmarellaRestaurant;
  posts?: UmarellaPostSummary[];
  capabilities?: Partial<SiteCapabilities>;
  hasGallerySection?: boolean;
  eventsTitle?: string;
}

function joinBase(basePath: string, path: string): string {
  if (!basePath) return path;
  if (path === "/") return basePath;
  return `${basePath}${path}`;
}

export function buildRestaurantFooterData({
  basePath,
  siteData,
  restaurant,
  posts = [],
  capabilities,
  hasGallerySection,
  eventsTitle,
}: BuildRestaurantFooterOptions): RestaurantFooterData {
  const mainBranch = getOptionalMainBranch(restaurant);
  const lang = mainBranch?.defaultLocale || "en";
  const standard = siteData.website.pages?.standard ?? {};
  const ctas = siteData.website.navigation?.ctas ?? {};
  const footerConfig = siteData.website.navigation?.footer;
  const homeHref = joinBase(basePath, "/");

  const visibleBranches = (restaurant.branches ?? []).filter(
    (b) => b.onWebsite !== false
  );

  const hasReservations =
    capabilities?.hasReservations ??
    (standard.reservations !== false &&
      standard.book !== false &&
      ctas.book !== false &&
      visibleBranches.some((b) => b.booking?.enabled));
  const hasMenuPage = capabilities?.hasMenuPage ?? standard.menu !== false;
  const hasAboutPage =
    capabilities?.hasAboutPage ??
    (standard.about !== false &&
      (restaurant.entryPages ?? []).some((p) => p.slug === "about"));
  const hasEventsPage =
    capabilities?.hasEventsPage ??
    (standard.events !== false &&
      (restaurant.entryPages ?? []).some(
        (p) => p.slug === "private-events" || p.slug === "events"
      ));
  const hasPrivacyPage =
    capabilities?.hasPrivacyPage ??
    (standard.privacy !== false &&
      (restaurant.entryPages ?? []).some((p) => p.slug === "privacy"));
  const hasContactPage =
    capabilities?.hasContactPage ?? standard.contact !== false;
  const hasBlog =
    capabilities?.hasBlog ?? (Boolean(restaurant.hasPosts) && posts.length > 0);
  const galleryEnabled =
    hasGallerySection ??
    ((siteData.website.sections ?? []).some(
      (s) => s.enabled !== false && (s.id === "gallery" || s.type === "gallery")
    ) &&
      (restaurant.images ?? []).length > 0);

  const cuisineTags = (restaurant.cuisines ?? [])
    .slice(0, 2)
    .map(formatTagLabel);
  const city = mainBranch?.address.city?.trim() || "";
  const eyebrow =
    [city, cuisineTags.join(" · ")].filter(Boolean).join(" · ") || null;

  const rawTagline =
    pick(footerConfig?.text, lang, "en")?.trim() ||
    summarizeText(stripHtml(restaurant.description), 130) ||
    restaurant.name;

  const aboutLinks: RestaurantFooterLink[] = [
    ...(hasAboutPage
      ? [{ label: "Our Story", href: joinBase(basePath, "/about") }]
      : []),
    ...(hasMenuPage
      ? [{ label: "Our Menu", href: joinBase(basePath, "/menu") }]
      : []),
    ...(galleryEnabled
      ? [{ label: "Gallery", href: `${homeHref}#gallery` }]
      : []),
    ...(hasBlog
      ? [{ label: "Journal", href: joinBase(basePath, "/blog") }]
      : []),
  ];

  const exploreLinks: RestaurantFooterLink[] = [
    { label: "Home", href: homeHref },
    ...(hasReservations
      ? [{ label: "Reservations", href: joinBase(basePath, "/reserve") }]
      : []),
    ...(hasEventsPage
      ? [
          {
            label: eventsTitle?.trim() || "Private Events",
            href: joinBase(basePath, "/private-events"),
          },
        ]
      : []),
    ...(hasContactPage
      ? [{ label: "Contact", href: joinBase(basePath, "/contact") }]
      : []),
  ];

  const addressLines = mainBranch
    ? [
        mainBranch.address.line1?.trim(),
        mainBranch.address.line2?.trim(),
        [mainBranch.address.postalCode, mainBranch.address.city]
          .map((s) => s?.trim())
          .filter(Boolean)
          .join(" "),
      ].filter((line): line is string => Boolean(line))
    : [];

  const phone = mainBranch?.phone?.trim() || null;
  const email = mainBranch?.email?.trim() || null;

  const directionsHref =
    ctas.directions === false || !mainBranch
      ? null
      : mainBranch.location
        ? `https://www.google.com/maps/search/?api=1&query=${mainBranch.location.latitude},${mainBranch.location.longitude}`
        : addressLines.length > 0
          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              addressLines.join(", ")
            )}`
          : null;

  const contact =
    addressLines.length > 0 || phone || email || directionsHref
      ? {
          addressLines,
          phone,
          email,
          directionsHref,
        }
      : null;

  const hours = mainBranch ? formatBranchHours(mainBranch).slice(0, 4) : [];

  const upcomingSpecial = (mainBranch?.hours.special ?? []).find((entry) =>
    Boolean(entry.note?.trim())
  );
  const specialHoursNote = upcomingSpecial?.note?.trim() ?? null;

  const cta = hasReservations
    ? {
        heading: "An evening worth remembering.",
        description:
          "Experience seasonal dishes, thoughtfully prepared for your table.",
        buttonLabel: "Reserve a Table",
        buttonHref: joinBase(basePath, "/reserve"),
      }
    : hasMenuPage
      ? {
          heading: "Explore tonight’s table.",
          description:
            "Browse seasonal dishes, house plates, and curated pairings.",
          buttonLabel: "View Menu",
          buttonHref: joinBase(basePath, "/menu"),
        }
      : hasContactPage
        ? {
            heading: "Plan your next visit.",
            description:
              "Reach our team directly for seating, directions, or private inquiries.",
            buttonLabel: "Contact Us",
            buttonHref: joinBase(basePath, "/contact"),
          }
        : null;

  const socialLabels: Record<string, string> = {
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
    tripadvisor: "Tripadvisor",
  };
  const socials =
    footerConfig?.showSocials === false
      ? []
      : Object.entries(restaurant.socials ?? {})
          .filter(([, url]) => Boolean(url && /^https:/i.test(url)))
          .map(([key, url]) => ({
            label: socialLabels[key.toLowerCase()] ?? formatTagLabel(key),
            href: url as string,
          }));

  const legalLinks: RestaurantFooterLink[] = [
    ...(hasPrivacyPage
      ? [{ label: "Privacy Policy", href: joinBase(basePath, "/privacy") }]
      : []),
  ];

  const year = siteData.website.publishedAt?.slice(0, 4) ?? "2026";

  return {
    brandName: restaurant.name,
    homeHref,
    eyebrow,
    tagline: rawTagline,
    aboutLinks,
    exploreLinks,
    contact,
    hours,
    specialHoursNote,
    cta,
    socials,
    legalLinks,
    copyright: `© ${year} ${restaurant.name}. All rights reserved.`,
  };
}
