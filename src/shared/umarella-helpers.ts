import type {
  LangMap,
  UmarellaBlock,
  UmarellaBranch,
  UmarellaMenuItem,
  UmarellaMoney,
  UmarellaPostSummary,
  UmarellaRestaurant,
  UmarellaSiteResponse,
  UmarellaWebsitePageSeo,
  UmarellaWebsiteSeo,
} from "./umarella-types";

/**
 * Private events and events pages are hidden across all templates until v2.
 * Flip to `true` to restore routes, nav/footer links, and home sections.
 */
export const EVENTS_PAGES_ENABLED = false;

/**
 * Picks the best localized string from an Umarella language map.
 */
export function pick(
  map: LangMap | undefined | null,
  lang = "en",
  fallback = "en"
): string | undefined {
  if (!map) return undefined;
  const base = lang.split("-")[0];
  return (
    map[lang] ??
    Object.entries(map).find(([key]) => key.split("-")[0] === base)?.[1] ??
    map[fallback] ??
    Object.values(map)[0]
  );
}

/**
 * Resolves page-level SEO title/description from `website.seo`, supporting both
 * the OpenAPI per-page map (`seo.home.title`) and flat `{ title, description }`.
 */
export function resolveWebsiteSeo(
  seo: UmarellaWebsiteSeo | undefined | null,
  page = "home",
  lang = "en",
  fallback = "en"
): { title?: string; description?: string; noindex?: boolean } {
  if (!seo) return {};
  const entry = seo[page] as UmarellaWebsitePageSeo | undefined;
  const pageTitle =
    entry && typeof entry === "object" && ("title" in entry || "description" in entry)
      ? pick(entry.title, lang, fallback)
      : undefined;
  const pageDesc =
    entry && typeof entry === "object" && ("title" in entry || "description" in entry)
      ? pick(entry.description, lang, fallback)
      : undefined;
  const flatTitle = pick(seo.title as LangMap | undefined, lang, fallback);
  const flatDesc = pick(seo.description as LangMap | undefined, lang, fallback);
  return {
    title: pageTitle ?? flatTitle,
    description: pageDesc ?? flatDesc,
    noindex:
      entry && typeof entry === "object" && "noindex" in entry
        ? entry.noindex
        : undefined,
  };
}

/**
 * Resolves a link written by an owner against a template's base path,
 * optionally remapping canonical Umarella paths (such as `/book` -> `/reserve`).
 */
export function siteHref(
  base: string,
  href: string | undefined | null,
  pathAliases: Record<string, string> = {}
): string | undefined {
  if (!href) return undefined;
  if (href.startsWith("/") && !href.startsWith("//")) {
    const [pathAndQuery, hash] = href.split("#");
    const [rawPath, query] = pathAndQuery.split("?");
    const mappedPath = pathAliases[rawPath] ?? rawPath;
    const suffix =
      (query ? `?${query}` : "") + (hash ? `#${hash}` : "");
    if (mappedPath === "/") {
      return (base || "/") + suffix;
    }
    return `${base}${mappedPath}${suffix}`;
  }
  return /^(https:|mailto:|tel:)/.test(href) ? href : undefined;
}

/**
 * Formats integer minor currency units into a localized display price.
 * Returns empty string when `showPrices` is explicitly `false`.
 */
export function formatMoney(
  money: UmarellaMoney,
  locale = "en-GB",
  showPrices = true
): string {
  if (!showPrices) return "";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: money.currency,
  }).format(money.amountMinor / 100);
}

/**
 * Formats a UTC ISO timestamp as local HH:MM in the branch's IANA timezone.
 */
export function formatTimeInZone(
  iso: string,
  timeZone: string,
  locale = "en-GB"
): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

/**
 * Formats an ISO date or timestamp into a readable date string.
 */
export function formatDateInZone(
  iso: string | null | undefined,
  timeZone = "UTC",
  locale = "en-US"
): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

/**
 * Strips HTML tags into plain text for summaries and subtitles.
 */
export function stripHtml(html: string | null | undefined): string {
  if (!html) return "";
  return html
    .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Plain-text excerpt that ends on a sentence when possible. */
export function summarizeText(
  html: string | null | undefined,
  maxLength = 180
): string {
  const text = stripHtml(html);
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const sentenceEnd = Math.max(
    cut.lastIndexOf(". "),
    cut.lastIndexOf("! "),
    cut.lastIndexOf("? ")
  );
  if (sentenceEnd >= Math.floor(maxLength * 0.55)) {
    return cut.slice(0, sentenceEnd + 1).trim();
  }
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : maxLength).trimEnd()}\u2026`;
}

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
  "img",
]);

/**
 * Sanitizes rich HTML from Umarella text pages, posts, and Text blocks.
 * Preserves basic formatting tags and safe `https:`/`mailto:`/`tel:`/`/` URLs.
 */
export function sanitizeRichHtml(html: string | null | undefined): string {
  if (!html) return "";
  // Drop script/style/iframe/object blocks completely
  const stripped = html
    .replace(/<(script|style|iframe|object|embed|svg)[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|svg)[^>]*\/?>/gi, "");

  return stripped.replace(
    /<\/?([a-zA-Z0-9]+)([^>]*)>/g,
    (fullMatch, rawTag: string, rawAttrs: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) return "";
      if (fullMatch.startsWith("</")) return `</${tag}>`;
      if (tag === "br") return "<br />";

      if (tag === "a") {
        const hrefMatch = rawAttrs.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
        const href = hrefMatch?.[1] ?? hrefMatch?.[2] ?? "";
        if (!/^(https:\/\/|mailto:|tel:|\/[^/])/i.test(href)) {
          return "<a>";
        }
        const safeHref = href.replace(/"/g, "&quot;");
        const isExternal = href.startsWith("https://");
        return isExternal
          ? `<a href="${safeHref}" target="_blank" rel="noopener noreferrer">`
          : `<a href="${safeHref}">`;
      }

      if (tag === "img") {
        const srcMatch = rawAttrs.match(/src\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
        const altMatch = rawAttrs.match(/alt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
        const src = srcMatch?.[1] ?? srcMatch?.[2] ?? "";
        if (!/^(https:\/\/|\/[^/])/i.test(src)) return "";
        const safeSrc = src.replace(/"/g, "&quot;");
        const safeAlt = (altMatch?.[1] ?? altMatch?.[2] ?? "").replace(
          /"/g,
          "&quot;"
        );
        return `<img src="${safeSrc}" alt="${safeAlt}" loading="lazy" />`;
      }

      return `<${tag}>`;
    }
  );
}

const FALLBACK_EMPTY_BRANCH: UmarellaBranch = {
  id: "fallback-branch",
  name: "",
  slug: "main",
  onWebsite: true,
  isDefault: true,
  address: {
    line1: "",
    line2: null,
    city: "",
    region: null,
    postalCode: "",
    countryCode: "",
  },
  location: null,
  mapEmbedUrl: null,
  phone: null,
  email: null,
  timezone: "UTC",
  currency: "EUR",
  locales: ["en"],
  defaultLocale: "en",
  hours: { days: [], special: [] },
  booking: { enabled: false },
};

/**
 * Returns the main default branch if at least one branch exists, or `null`.
 */
export function getOptionalMainBranch(
  restaurant: UmarellaRestaurant
): UmarellaBranch | null {
  const branches = restaurant.branches ?? [];
  const visible = branches.filter((b) => b.onWebsite !== false);
  const pool = visible.length > 0 ? visible : branches;
  return pool.find((branch) => branch.isDefault) ?? pool[0] ?? null;
}

/**
 * Returns the main default branch for a restaurant (or a safe empty shell if `branches` is empty).
 */
export function getMainBranch(
  restaurant: UmarellaRestaurant
): UmarellaBranch {
  return (
    getOptionalMainBranch(restaurant) ?? {
      ...FALLBACK_EMPTY_BRANCH,
      name: restaurant.name,
    }
  );
}

const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Groups consecutive weekdays with identical opening shifts into compact lines.
 */
export function formatBranchHours(
  branch: UmarellaBranch
): { label: string; value: string }[] {
  // Reorder Monday (1) through Sunday (0) for readable restaurant display
  const ordered = [1, 2, 3, 4, 5, 6, 0]
    .map((weekday) =>
      branch.hours.days.find((day) => day.weekday === weekday)
    )
    .filter((day): day is NonNullable<typeof day> => Boolean(day));

  const groups: {
    startDay: number;
    endDay: number;
    value: string;
  }[] = [];

  for (const day of ordered) {
    const value =
      day.shifts.length === 0
        ? "Closed"
        : day.shifts.map((s) => `${s.opens} – ${s.closes}`).join(", ");
    const prev = groups[groups.length - 1];
    if (prev && prev.value === value) {
      prev.endDay = day.weekday;
    } else {
      groups.push({ startDay: day.weekday, endDay: day.weekday, value });
    }
  }

  return groups.map((group) => ({
    label:
      group.startDay === group.endDay
        ? WEEKDAY_NAMES[group.startDay]
        : `${WEEKDAY_NAMES[group.startDay]} – ${WEEKDAY_NAMES[group.endDay]}`,
    value: group.value,
  }));
}

const KIND_LABELS: Record<string, string> = {
  STARTERS: "Starters",
  MAIN: "Main Courses",
  SIDES: "Sides",
  BREAKFAST: "Breakfast",
  LUNCH: "Lunch",
  DINNER: "Dinner",
  DRINKS: "Drinks",
  DESSERT: "Desserts",
  SEASONAL: "Seasonal",
  SPECIAL_OFFERS: "Set Menus & Offers",
  OTHER: "Specialties",
};

export interface GroupedMenuSection {
  id: string;
  title: string;
  imageUrl: string | null;
  items: UmarellaMenuItem[];
}

/**
 * Groups branch menu items by their custom `group`, `groups` array, or built-in `kind`,
 * preserving API order.
 */
export function groupMenuItems(
  items: UmarellaMenuItem[]
): GroupedMenuSection[] {
  const sections = new Map<string, GroupedMenuSection>();

  for (const item of items) {
    const primaryGroup = item.groups?.[0];
    const groupId = item.group?.id ?? primaryGroup?.id ?? null;
    const groupName = item.group?.name ?? primaryGroup?.name ?? null;
    const groupImage = item.group?.imageUrl ?? primaryGroup?.imageUrl ?? null;
    const effectiveKind = primaryGroup?.kind ?? item.kind;

    const key = groupId
      ? `group:${groupId}`
      : primaryGroup?.key
        ? `kind:${primaryGroup.key}`
        : `kind:${effectiveKind}`;
    const title =
      groupName ??
      KIND_LABELS[effectiveKind] ??
      effectiveKind.replace(/_/g, " ");
    const existing = sections.get(key);
    if (existing) {
      existing.items.push(item);
      if (!existing.imageUrl && item.imageUrl) {
        existing.imageUrl = item.imageUrl;
      }
    } else {
      sections.set(key, {
        id: key,
        title,
        imageUrl: groupImage ?? item.imageUrl ?? null,
        items: [item],
      });
    }
  }

  return Array.from(sections.values());
}

/**
 * Formats API priceRange enums (`LOW`, `MEDIUM`, `HIGH`, `LUXURY`) or literal symbols (`€€`).
 */
export function formatPriceRange(priceRange: string | null | undefined): string | null {
  if (!priceRange?.trim()) return null;
  const map: Record<string, string> = {
    LOW: "€",
    MEDIUM: "€€",
    MODERATE: "€€",
    HIGH: "€€€",
    EXPENSIVE: "€€€",
    LUXURY: "€€€€",
  };
  const upper = priceRange.trim().toUpperCase();
  return map[upper] ?? priceRange.trim();
}

export interface NormalizedTestimonial {
  quote: string;
  name: string;
  role?: string;
  rating?: number;
  source?: string;
  photoUrl?: string | null;
}

/**
 * Collects guest testimonials from `restaurant.reviews.items` first,
 * falling back to a `Testimonials` CMS block if no reviews exist.
 */
export function collectTestimonials(
  restaurant: UmarellaRestaurant,
  testimonialsBlock?: UmarellaBlock
): NormalizedTestimonial[] {
  const reviewItems = (restaurant.reviews?.items ?? []).filter((review) =>
    Boolean(review.text?.trim() && review.author?.trim())
  );
  if (reviewItems.length > 0) {
    return reviewItems.map((review) => ({
      quote: review.text.trim(),
      name: review.author.trim(),
      role: review.source === "GOOGLE" ? "Google Review" : "Guest Review",
      rating: review.rating,
      source: review.source,
      photoUrl: review.photoUrls?.[0] ?? null,
    }));
  }

  const raw = Array.isArray(testimonialsBlock?.props.items)
    ? (testimonialsBlock.props.items as {
        quote?: string;
        name?: string;
        role?: string;
      }[])
    : [];

  return raw
    .filter((item) => Boolean(item.quote?.trim()))
    .map((item) => ({
      quote: item.quote?.trim() ?? "",
      name: item.name?.trim() || "Guest",
      role: typeof item.role === "string" ? item.role.trim() : undefined,
    }));
}

/**
 * Formats dietary or allergen slugs (`gluten_free`, `cereals_gluten`) into readable labels.
 */
export function formatTagLabel(slug: string): string {
  return slug
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Flattens nested blocks (Section, Columns, Grid) so pages can detect
 * live block dependencies (`Menu`, `Posts`) ahead of rendering.
 */
export function collectAllBlocks(blocks: UmarellaBlock[]): UmarellaBlock[] {
  const result: UmarellaBlock[] = [];
  for (const block of blocks) {
    result.push(block);
    if (block.type === "Section" && Array.isArray(block.props.content)) {
      result.push(
        ...collectAllBlocks(block.props.content as UmarellaBlock[])
      );
    } else if (block.type === "Columns") {
      for (const colKey of ["first", "second", "third"] as const) {
        const col = block.props[colKey];
        if (Array.isArray(col)) {
          result.push(...collectAllBlocks(col as UmarellaBlock[]));
        }
      }
    } else if (block.type === "Grid" && Array.isArray(block.props.items)) {
      result.push(...collectAllBlocks(block.props.items as UmarellaBlock[]));
    }
  }
  return result;
}

export interface DoormatFooterLink {
  label: string;
  href: string;
  badge?: string;
  external?: boolean;
}

export interface DoormatFooterColumn {
  title: string;
  items: DoormatFooterLink[];
}

export interface DoormatFooterData {
  topColumns: DoormatFooterColumn[];
  bottomColumns: DoormatFooterColumn[];
  bottomLinks: DoormatFooterLink[];
}

export interface DoormatFooterOptions {
  hasReservations?: boolean;
  hasMenuPage?: boolean;
  hasAboutPage?: boolean;
  hasEventsPage?: boolean;
  hasPrivacyPage?: boolean;
  hasContactPage?: boolean;
  hasBlog?: boolean;
  hasGallerySection?: boolean;
  eventsTitle?: string;
}

/**
 * Builds a dynamic NN/g doormat footer structure strictly from enabled Umarella routes,
 * active branches, and live posts — omitting disabled sections or hardcoded demo copy.
 */
export function buildDoormatFooterData(
  basePath: string,
  siteData: UmarellaSiteResponse,
  restaurantData: UmarellaRestaurant,
  posts: UmarellaPostSummary[],
  options: DoormatFooterOptions = {}
): DoormatFooterData {
  const mainBranch = getOptionalMainBranch(restaurantData);
  const standard = siteData.website.pages?.standard ?? {};
  const ctas = siteData.website.navigation?.ctas ?? {};

  const visibleBranches = (restaurantData.branches ?? []).filter(
    (branch) => branch.onWebsite !== false
  );
  const hasReservations =
    options.hasReservations ??
    (standard.reservations !== false &&
      standard.book !== false &&
      ctas.book !== false &&
      visibleBranches.some((branch) => branch.booking?.enabled));
  const hasMenuPage = options.hasMenuPage ?? standard.menu !== false;
  const hasAboutPage =
    options.hasAboutPage ??
    (standard.about !== false &&
      (restaurantData.entryPages ?? []).some((p) => p.slug === "about"));
  const hasEventsPage =
    EVENTS_PAGES_ENABLED &&
    (options.hasEventsPage ??
      (standard.events !== false &&
        (restaurantData.entryPages ?? []).some(
          (p) => p.slug === "private-events" || p.slug === "events"
        )));
  const hasPrivacyPage =
    options.hasPrivacyPage ??
    (standard.privacy !== false &&
      (restaurantData.entryPages ?? []).some((p) => p.slug === "privacy"));
  const hasContactPage = options.hasContactPage ?? standard.contact !== false;
  const hasBlog =
    options.hasBlog ?? (Boolean(restaurantData.hasPosts) && posts.length > 0);
  const hasGallerySection =
    options.hasGallerySection ??
    ((siteData.website.sections ?? []).some(
      (s) => s.enabled !== false && (s.id === "gallery" || s.type === "gallery")
    ) &&
      (restaurantData.images ?? []).length > 0);

  const branchHours = mainBranch ? formatBranchHours(mainBranch) : [];
  const whatsapp = siteData.website.integrations?.whatsapp;
  const whatsappUrl = whatsapp?.phone
    ? `https://wa.me/${whatsapp.phone.replace(/[^\d]/g, "")}${
        whatsapp.message
          ? `?text=${encodeURIComponent(whatsapp.message)}`
          : ""
      }`
    : null;

  const homeHref = basePath || "/";
  const topColumns: DoormatFooterColumn[] = [];

  const diningItems: DoormatFooterLink[] = [
    ...(hasMenuPage
      ? [{ label: "Full Menu", href: `${basePath}/menu` }]
      : []),
    ...(hasReservations
      ? [
          {
            label: "Book a Table",
            href: `${basePath}/reserve`,
            badge: "Open",
          },
        ]
      : []),
    ...(hasGallerySection
      ? [{ label: "Gallery", href: `${homeHref}#gallery` }]
      : []),
  ];
  if (diningItems.length > 0) {
    topColumns.push({
      title: "Menu & Dining",
      items: diningItems,
    });
  }

  const locationItems: DoormatFooterLink[] = [
    ...visibleBranches.map((branch) => ({
      label: branch.name,
      href:
        hasReservations && branch.booking?.enabled
          ? `${basePath}/reserve?branch=${branch.slug}`
          : hasContactPage
            ? `${basePath}/contact`
            : homeHref,
    })),
    ...(hasContactPage
      ? [
          {
            label: "Directions & Hours",
            href: `${basePath}/contact`,
          },
        ]
      : []),
  ];
  if (locationItems.length > 0) {
    topColumns.push({
      title: visibleBranches.length > 1 ? "Locations" : "Location",
      items: locationItems,
    });
  }

  if (hasEventsPage) {
    topColumns.push({
      title: options.eventsTitle ?? "Private Events",
      items: [
        {
          label: options.eventsTitle ?? "Private Events & Gatherings",
          href: `${basePath}/private-events`,
        },
        ...(hasContactPage
          ? [{ label: "Event Inquiries", href: `${basePath}/contact` }]
          : []),
      ],
    });
  }

  if (hasBlog) {
    topColumns.push({
      title: "Journal",
      items: [
        { label: "All Stories", href: `${basePath}/blog` },
        ...posts.slice(0, 4).map((post, idx) => ({
          label: post.title,
          href: `${basePath}/blog/${post.slug}`,
          ...(idx === 0 ? { badge: "New" } : {}),
        })),
      ],
    });
  }

  const bottomColumns: DoormatFooterColumn[] = [];

  if (hasAboutPage) {
    bottomColumns.push({
      title: "About",
      items: [{ label: "Our Story", href: `${basePath}/about` }],
    });
  }

  if (mainBranch) {
    const addressSummary = [mainBranch.address.line1, mainBranch.address.city]
      .filter(Boolean)
      .join(", ");
    const hoursItems: DoormatFooterLink[] = [
      ...branchHours.map((entry) => ({
        label: `${entry.label}: ${entry.value}`,
        href: hasContactPage ? `${basePath}/contact` : homeHref,
      })),
      ...(addressSummary
        ? [
            {
              label: addressSummary,
              href: hasContactPage ? `${basePath}/contact` : homeHref,
            },
          ]
        : []),
    ];
    if (hoursItems.length > 0) {
      bottomColumns.push({
        title: mainBranch.address.city
          ? `Hours · ${mainBranch.address.city}`
          : "Hours",
        items: hoursItems,
      });
    }
  }

  const contactItems: DoormatFooterLink[] = [
    ...(mainBranch?.phone
      ? [
          {
            label: mainBranch.phone,
            href: `tel:${mainBranch.phone}`,
            external: true,
          },
        ]
      : []),
    ...(mainBranch?.email
      ? [
          {
            label: mainBranch.email,
            href: `mailto:${mainBranch.email}`,
            external: true,
          },
        ]
      : []),
    ...(hasContactPage
      ? [{ label: "Contact Us", href: `${basePath}/contact` }]
      : []),
    ...(whatsappUrl
      ? [
          {
            label: "Chat on WhatsApp",
            href: whatsappUrl,
            external: true,
          },
        ]
      : []),
  ];
  if (contactItems.length > 0) {
    bottomColumns.push({
      title: "Contact",
      items: contactItems,
    });
  }

  const socialLabels: Record<string, string> = {
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
    tripadvisor: "Tripadvisor",
  };
  const showSocials = siteData.website.navigation?.footer?.showSocials !== false;
  const socials: DoormatFooterLink[] = showSocials
    ? Object.entries(restaurantData.socials ?? {})
        .filter(([, url]) => Boolean(url && /^https:/i.test(url)))
        .map(([key, url]) => ({
          label: socialLabels[key] ?? key,
          href: url as string,
          external: true,
        }))
    : [];

  const bottomLinks: DoormatFooterLink[] = [
    ...(hasPrivacyPage
      ? [{ label: "Privacy", href: `${basePath}/privacy` }]
      : []),
    ...(hasAboutPage ? [{ label: "About", href: `${basePath}/about` }] : []),
    ...(hasContactPage
      ? [{ label: "Contact", href: `${basePath}/contact` }]
      : []),
    ...socials,
  ];

  return {
    topColumns,
    bottomColumns,
    bottomLinks,
  };
}
