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
 */
export function formatMoney(
  money: UmarellaMoney,
  locale = "en-GB"
): string {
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

/**
 * Returns the main default branch for a restaurant.
 */
export function getMainBranch(
  restaurant: UmarellaRestaurant
): UmarellaBranch {
  return (
    restaurant.branches.find((branch) => branch.isDefault) ??
    restaurant.branches[0]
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
  MAIN: "From the Grill & Kitchen",
  SIDES: "Sides",
  DRINKS: "Drinks & Cellar",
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

/**
 * Builds an NN/g doormat footer structure from Umarella site, restaurant, and posts data.
 */
export function buildDoormatFooterData(
  basePath: string,
  siteData: UmarellaSiteResponse,
  restaurantData: UmarellaRestaurant,
  posts: UmarellaPostSummary[]
): DoormatFooterData {
  const mainBranch = getMainBranch(restaurantData);
  const hasBookableBranch = restaurantData.branches.some(
    (branch) => branch.booking.enabled
  );
  const branchHours = formatBranchHours(mainBranch);
  const whatsapp = siteData.website.integrations?.whatsapp;
  const whatsappUrl = whatsapp
    ? `https://wa.me/${whatsapp.phone.replace(/[^\d]/g, "")}${
        whatsapp.message
          ? `?text=${encodeURIComponent(whatsapp.message)}`
          : ""
      }`
    : null;

  const topColumns: DoormatFooterColumn[] = [
    {
      title: "Menu & Dining",
      items: [
        { label: "Full Menu", href: `${basePath}/menu` },
        { label: "Sunday Lunch", href: `${basePath}/menu`, badge: "Special" },
        ...(hasBookableBranch
          ? [
              {
                label: "Book a Table",
                href: `${basePath}/reserve`,
                badge: "Open",
              },
            ]
          : []),
        { label: "Our Dining Room", href: `${basePath}#gallery` },
      ],
    },
    {
      title: "Locations",
      items: [
        ...restaurantData.branches
          .filter((branch) => branch.onWebsite)
          .map((branch) => ({
            label: branch.name,
            href: branch.booking.enabled
              ? `${basePath}/reserve?branch=${branch.slug}`
              : `${basePath}/contact#contact-locations-heading`,
          })),
        {
          label: "Maps & Directions",
          href: `${basePath}/contact#contact-map-heading`,
        },
        {
          label: "Opening Hours",
          href: `${basePath}/contact#contact-locations-heading`,
        },
      ],
    },
    {
      title: "Private Events",
      items: [
        { label: "Upstairs Room (40 Seats)", href: `${basePath}/private-events` },
        { label: "Birthday Dinners", href: `${basePath}/private-events` },
        { label: "Weddings & Celebrations", href: `${basePath}/private-events` },
        { label: "Work Dinners", href: `${basePath}/private-events` },
        { label: "Event FAQ", href: `${basePath}/contact#contact-faq-heading` },
      ],
    },
    {
      title: "Journal",
      items: [
        { label: "All Stories", href: `${basePath}/blog` },
        ...posts.slice(0, 4).map((post, idx) => ({
          label: post.title,
          href: `${basePath}/blog/${post.slug}`,
          ...(idx === 0 ? { badge: "New" } : {}),
        })),
      ],
    },
  ];

  const bottomColumns: DoormatFooterColumn[] = [
    {
      title: "About",
      items: [
        { label: "Our Story", href: `${basePath}/about` },
        { label: "Kitchen Standards", href: `${basePath}/about` },
        { label: "Meet the Team", href: `${basePath}/about` },
        { label: "Booking & House Policies", href: `${basePath}/about` },
      ],
    },
    {
      title: `Hours · ${mainBranch.address.city}`,
      items: [
        ...branchHours.map((entry) => ({
          label: `${entry.label}: ${entry.value}`,
          href: `${basePath}/contact#contact-locations-heading`,
        })),
        {
          label: `${mainBranch.address.line1}, ${mainBranch.address.city}`,
          href: `${basePath}/contact#contact-map-heading`,
        },
      ],
    },
    {
      title: "Support & Contact",
      items: [
        ...(mainBranch.phone
          ? [
              {
                label: mainBranch.phone,
                href: `tel:${mainBranch.phone}`,
                external: true,
              },
            ]
          : []),
        ...(mainBranch.email
          ? [
              {
                label: mainBranch.email,
                href: `mailto:${mainBranch.email}`,
                external: true,
              },
            ]
          : []),
        { label: "Contact Us", href: `${basePath}/contact` },
        ...(whatsappUrl
          ? [
              {
                label: "Chat on WhatsApp",
                href: whatsappUrl,
                external: true,
              },
            ]
          : []),
      ],
    },
  ];

  const socialLabels: Record<string, string> = {
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
    tripadvisor: "Tripadvisor",
  };
  const showSocials = siteData.website.navigation.footer?.showSocials !== false;
  const socials: DoormatFooterLink[] = showSocials
    ? Object.entries(restaurantData.socials)
        .filter(([, url]) => Boolean(url && /^https:/.test(url)))
        .map(([key, url]) => ({
          label: socialLabels[key] ?? key,
          href: url as string,
          external: true,
        }))
    : [];

  const bottomLinks: DoormatFooterLink[] = [
    { label: "Privacy", href: `${basePath}/privacy` },
    { label: "Policies", href: `${basePath}/about` },
    { label: "Contact", href: `${basePath}/contact` },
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
