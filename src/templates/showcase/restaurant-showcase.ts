import { LIVE_API_URL } from "@/shared/umarella-demo";
import { pickDistinctImages } from "@/shared/umarella-capabilities";
import { formatBranchHours } from "@/shared/umarella-helpers";
import type { UmarellaBranch, UmarellaRestaurant } from "@/shared/umarella-types";

interface UmarellaReviewItem {
  id: string;
  source: string;
  author: string;
  rating: number;
  text: string;
}

interface RestaurantReviews {
  rating?: number | null;
  count?: number | null;
  googleUrl?: string | null;
  items?: UmarellaReviewItem[];
}

type RestaurantPayload = UmarellaRestaurant & { reviews?: RestaurantReviews };

export interface ShowcaseImage {
  src: string;
  alt: string;
}

export interface ShowcaseReview {
  author: string;
  rating: number;
  text: string;
  source: string;
}

export interface ShowcaseHours {
  label: string;
  value: string;
}

export interface ShowcaseSocial {
  label: string;
  href: string;
}

export interface RestaurantShowcaseData {
  name: string;
  slug: string;
  sourceUrl: string;
  sourceHost: string;
  apiOrigin: string | null;
  typeLabel: string;
  descriptionParagraphs: string[];
  shortDescription: string;
  cuisines: string[];
  priceRangeLabel: string;
  dietaryOptions: string[];
  facilities: string[];
  rating: number | null;
  reviewCount: number | null;
  reviewsUrl: string | null;
  reviews: ShowcaseReview[];
  images: ShowcaseImage[];
  cover: ShowcaseImage | null;
  logoUrl: string | null;
  address: {
    line1: string;
    city: string;
    postalCode: string;
    countryCode: string;
  } | null;
  mapsUrl: string | null;
  phone: string | null;
  email: string | null;
  hours: ShowcaseHours[];
  hoursSummary: string;
  socials: ShowcaseSocial[];
  booking: {
    enabled: boolean;
    maxPartySize: number | null;
  } | null;
}

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&nbsp;": " ",
  "&#39;": "'",
  "&apos;": "'",
  "&quot;": '"',
  "&lt;": "<",
  "&gt;": ">",
  "&rsquo;": "\u2019",
  "&lsquo;": "\u2018",
  "&ldquo;": "\u201c",
  "&rdquo;": "\u201d",
  "&mdash;": "\u2014",
  "&ndash;": "\u2013",
};

function decodeEntities(value: string): string {
  return value.replace(/&[a-z#0-9]+;/gi, (entity) => ENTITIES[entity] ?? entity);
}

function toParagraphs(html: string | null | undefined): string[] {
  if (!html) return [];
  return html
    .split(/<\/p>|<br\s*\/?>/i)
    .map((chunk) =>
      decodeEntities(chunk.replace(/<[^>]+>/g, " "))
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter(Boolean);
}

function excerpt(value: string, maxLength: number): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  const cut = normalized.slice(0, maxLength);
  const sentenceEnd = Math.max(
    cut.lastIndexOf(". "),
    cut.lastIndexOf("! "),
    cut.lastIndexOf("? ")
  );
  if (sentenceEnd >= Math.floor(maxLength * 0.6)) {
    return cut.slice(0, sentenceEnd + 1).trim();
  }
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : maxLength).trimEnd()}\u2026`;
}

function formatClock(value: string): string {
  const [rawHour, rawMinute] = value.split(":");
  const hour = Number(rawHour);
  const minute = Number(rawMinute);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return value;
  if (hour === 0 && minute === 0) return "midnight";
  if (hour === 12 && minute === 0) return "noon";
  const suffix = hour >= 12 ? "pm" : "am";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return minute === 0
    ? `${displayHour} ${suffix}`
    : `${displayHour}:${String(minute).padStart(2, "0")} ${suffix}`;
}

function formatRange(value: string): string {
  return value
    .split("\u2013")
    .map((part) => formatClock(part.trim()))
    .join(" \u2013 ");
}

function summarizeHours(hours: ShowcaseHours[]): string {
  if (hours.length === 0) return "Hours unavailable";
  if (hours.length === 1) {
    return `${hours[0].label} \u00b7 ${formatRange(hours[0].value)}`;
  }
  const counts = new Map<string, number>();
  for (const entry of hours) {
    counts.set(entry.value, (counts.get(entry.value) ?? 0) + 1);
  }
  const [mostCommon] = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  if (!mostCommon) return "Hours unavailable";
  return `${formatRange(mostCommon[0])} most days`;
}

function priceLabel(priceRange: string | null | undefined): string {
  if (!priceRange) return "Price on request";
  const key = priceRange.trim().toUpperCase();
  if (key === "HIGH" || key === "PREMIUM") return "Premium";
  if (key === "MEDIUM") return "Mid-range";
  if (key === "LOW") return "Everyday";
  return priceRange
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase());
}

function socialLabel(key: string): string {
  if (key.includes(".")) return "Website";
  return key
    .replace(/_/g, " ")
    .replace(/^\w/, (character) => character.toUpperCase());
}

function pickReviewItems(
  reviews: UmarellaReviewItem[] | undefined
): ShowcaseReview[] {
  if (!reviews?.length) return [];
  const substantive = reviews.filter((review) => review.text?.trim().length >= 80);
  const source = substantive.length >= 3 ? substantive : reviews;
  return source
    .filter((review) => review.text?.trim().length > 0)
    .slice()
    .sort((a, b) => b.rating - a.rating || b.text.length - a.text.length)
    .slice(0, 4)
    .map((review) => ({
      author: review.author,
      rating: review.rating,
      text: excerpt(review.text, 220),
      source: review.source === "GOOGLE" ? "Google" : "Guest review",
    }));
}

function pickBranch(payload: RestaurantPayload): UmarellaBranch | null {
  const branches = Array.isArray(payload.branches) ? payload.branches : [];
  return (
    branches.find((branch) => branch.isDefault) ??
    branches.find((branch) => branch.onWebsite) ??
    branches[0] ??
    null
  );
}

function buildMapsUrl(branch: UmarellaBranch | null): string | null {
  if (branch?.location) {
    return `https://www.google.com/maps/search/?api=1&query=${branch.location.latitude},${branch.location.longitude}`;
  }
  if (branch?.address?.line1 || branch?.address?.city) {
    const query = [branch.address.line1, branch.address.city, branch.address.postalCode]
      .filter(Boolean)
      .join(", ");
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }
  return null;
}

function normalize(
  payload: RestaurantPayload,
  sourceUrl: string,
  apiOrigin: string | null
): RestaurantShowcaseData {
  const branch = pickBranch(payload);
  const paragraphs = toParagraphs(payload.description);
  const hours = branch ? formatBranchHours(branch) : [];
  const cover: ShowcaseImage | null = payload.coverUrl
    ? { src: payload.coverUrl, alt: `${payload.name} dining room` }
    : null;

  const rawImages = Array.isArray(payload.images) ? payload.images : [];
  const images = pickDistinctImages(
    [
      ...(payload.coverUrl
        ? [{ url: payload.coverUrl, alt: `${payload.name} dining room` }]
        : []),
      ...rawImages,
    ],
    6,
    payload.name
  );

  const socials = Object.entries(payload.socials ?? {})
    .filter((entry): entry is [string, string] => Boolean(entry[1]))
    .filter(([, href]) => /^https?:\/\//i.test(href))
    .map(([key, href]) => ({ label: socialLabel(key), href }));

  const reviews = pickReviewItems(payload.reviews?.items);
  const parsedSource = new URL(sourceUrl);

  return {
    name: payload.name,
    slug: payload.slug,
    sourceUrl,
    sourceHost: parsedSource.host,
    apiOrigin,
    typeLabel: (payload.type || "Restaurant")
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/^\w/, (character) => character.toUpperCase()),
    descriptionParagraphs: paragraphs,
    shortDescription: excerpt(paragraphs[0] ?? "", 260),
    cuisines: Array.isArray(payload.cuisines) ? payload.cuisines : [],
    priceRangeLabel: priceLabel(payload.priceRange),
    dietaryOptions: Array.isArray(payload.dietaryOptions)
      ? payload.dietaryOptions
      : [],
    facilities: Array.isArray(payload.facilities) ? payload.facilities : [],
    rating: payload.reviews?.rating ?? null,
    reviewCount:
      typeof payload.reviews?.count === "number" && payload.reviews.count > 0
        ? payload.reviews.count
        : null,
    reviewsUrl: payload.reviews?.googleUrl ?? null,
    reviews,
    images: images.length > 0 ? images : cover ? [cover] : [],
    cover: cover ?? images[0] ?? null,
    logoUrl: payload.logoUrl ?? null,
    address: branch?.address
      ? {
          line1: branch.address.line1,
          city: branch.address.city,
          postalCode: branch.address.postalCode,
          countryCode: branch.address.countryCode,
        }
      : null,
    mapsUrl: buildMapsUrl(branch),
    phone: branch?.phone ?? null,
    email: branch?.email ?? null,
    hours,
    hoursSummary: summarizeHours(hours),
    socials,
    booking: branch?.booking
      ? {
          enabled: branch.booking.enabled,
          maxPartySize: branch.booking.maxPartySize ?? null,
        }
      : null,
  };
}

export function buildTemplatePreviewHref(
  templateKey: string,
  data: RestaurantShowcaseData
): string {
  const base = `/templates/${templateKey}/${encodeURIComponent(data.slug)}`;
  if (!data.apiOrigin) return base;
  return `${base}?api=${encodeURIComponent(data.apiOrigin)}`;
}

async function fetchJson(url: string): Promise<{ ok: boolean; status: number; data: unknown }> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  const data = await response.json().catch(() => null);
  return { ok: response.ok, status: response.status, data };
}

function resolveCandidateUrl(rawInput: string): URL | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Plain slug (e.g. "testing1") -> Umarella public restaurant endpoint
  if (/^[a-z0-9-]+$/i.test(trimmed)) {
    return new URL(`${LIVE_API_URL}/v1/public/restaurants/${encodeURIComponent(trimmed)}`);
  }

  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url;
  } catch {
    return null;
  }
}

export async function fetchRestaurantShowcase(
  rawLink: string
): Promise<{ data?: RestaurantShowcaseData; error?: string }> {
  const parsed = resolveCandidateUrl(rawLink);
  if (!parsed) {
    return {
      error:
        "Please enter a valid link (for example, an Umarella restaurant API URL).",
    };
  }

  try {
    let targetUrl = parsed.toString();
    let apiOrigin: string | null =
      parsed.origin !== LIVE_API_URL ? parsed.origin : null;

    const isRestaurantApiPath = /\/v1\/public\/restaurants\/[^/]+\/?$/i.test(
      parsed.pathname
    );
    const isSiteResolvePath = /\/v1\/public\/sites\/resolve\/?$/i.test(
      parsed.pathname
    );

    // If user shared a restaurant website URL (e.g. https://testing1.umarella.cloud),
    // resolve it via Umarella's public sites/resolve endpoint first.
    if (!isRestaurantApiPath && !isSiteResolvePath && parsed.pathname === "/") {
      const resolveUrl = `${LIVE_API_URL}/v1/public/sites/resolve?host=${encodeURIComponent(parsed.host)}`;
      const siteRes = await fetchJson(resolveUrl);
      const resolvedSlug = (
        siteRes.data as { restaurant?: { slug?: string } } | null
      )?.restaurant?.slug;
      if (siteRes.ok && resolvedSlug) {
        targetUrl = `${LIVE_API_URL}/v1/public/restaurants/${encodeURIComponent(resolvedSlug)}`;
        apiOrigin = null;
      }
    }

    const res = await fetchJson(targetUrl);
    if (!res.ok || !res.data || typeof res.data !== "object") {
      const errMsg = (
        res.data as { error?: { message?: string }; message?: string } | null
      )?.error?.message ??
        (res.data as { message?: string } | null)?.message;
      return {
        error: errMsg || `The link returned HTTP ${res.status}.`,
      };
    }

    let payload = res.data as Partial<RestaurantPayload> & {
      restaurant?: { slug?: string };
      website?: unknown;
    };

    // If the URL was a /sites/resolve response, follow through to /restaurants/{slug}.
    if (!("branches" in payload) && payload.restaurant?.slug) {
      const origin = new URL(targetUrl).origin;
      const restaurantUrl = `${origin}/v1/public/restaurants/${encodeURIComponent(payload.restaurant.slug)}`;
      const restRes = await fetchJson(restaurantUrl);
      if (!restRes.ok || !restRes.data || typeof restRes.data !== "object") {
        return {
          error: `Could not load restaurant details from ${restaurantUrl}.`,
        };
      }
      targetUrl = restaurantUrl;
      apiOrigin = origin !== LIVE_API_URL ? origin : null;
      payload = restRes.data as RestaurantPayload;
    }

    if (typeof payload.name !== "string" || typeof payload.slug !== "string") {
      return {
        error:
          "The response did not match the expected restaurant format (missing name or slug).",
      };
    }

    return {
      data: normalize(payload as RestaurantPayload, targetUrl, apiOrigin),
    };
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "Could not reach that link. Please check the URL and try again.",
    };
  }
}
