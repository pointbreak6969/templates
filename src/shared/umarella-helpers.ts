import type {
  LangMap,
  UmarellaBlock,
  UmarellaBranch,
  UmarellaMenuItem,
  UmarellaMoney,
  UmarellaRestaurant,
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
