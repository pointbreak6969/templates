import type {
  LangMap,
  UmarellaBlock,
  UmarellaBranch,
  UmarellaMenuItem,
  UmarellaMoney,
  UmarellaPostSummary,
  UmarellaRestaurant,
  UmarellaSiteResponse,
} from "./umarella-types";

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
  iso: string,
  timeZone = "UTC",
  locale = "en-US"
): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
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
  DRINKS: "Drinks",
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
 * Groups branch menu items by their custom `group` or built-in `kind`,
 * preserving API order.
 */
export function groupMenuItems(
  items: UmarellaMenuItem[]
): GroupedMenuSection[] {
  const sections = new Map<string, GroupedMenuSection>();

  for (const item of items) {
    const key = item.group ? `group:${item.group.id}` : `kind:${item.kind}`;
    const title =
      item.group?.name ?? KIND_LABELS[item.kind] ?? item.kind.replace(/_/g, " ");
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
        imageUrl: item.group?.imageUrl ?? item.imageUrl ?? null,
        items: [item],
      });
    }
  }

  return Array.from(sections.values());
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
  copyright: string;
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
    options.hasEventsPage ??
    (standard.events !== false &&
      (restaurantData.entryPages ?? []).some(
        (p) => p.slug === "private-events" || p.slug === "events"
      ));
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

  const year = siteData.website.publishedAt?.slice(0, 4) ?? "2026";

  return {
    topColumns,
    bottomColumns,
    bottomLinks,
    copyright: `${year} © ${restaurantData.name} | All rights reserved.`,
  };
}
