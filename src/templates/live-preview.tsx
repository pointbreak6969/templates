import type { Metadata } from "next";
import { notFound, unstable_rethrow } from "next/navigation";
import {
  liveContext,
  type SiteSearchParams,
  type TemplateSite,
} from "@/shared/site-context";

function parseApiOrigin(
  searchParams?: SiteSearchParams
): string | undefined {
  const raw = searchParams?.api;
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return undefined;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.origin;
    }
  } catch {
    // ignore malformed query param
  }
  return undefined;
}

export function livePreviewBasePath(templateKey: string, slug: string): string {
  return `/templates/${templateKey}/${encodeURIComponent(slug)}`;
}

/**
 * Metadata for a `/templates/templateN/[slug]` route. The live restaurant
 * is bound dynamically through `liveContext(slug, basePath)` while links keep
 * the composed base path (e.g. `/templates/template2/testing1/menu`).
 */
export function createLivePreviewMetadata(
  site: TemplateSite,
  templateKey: string
) {
  return async function generateMetadata({
    params,
  }: {
    params: Promise<{ slug?: string; page?: string; path?: string[] }>;
  }): Promise<Metadata> {
    const resolved = await params;
    const slug = resolved.slug ?? resolved.page;
    if (!slug) return {};
    const path = resolved.path ?? [];
    try {
      return await site.metadata(
        liveContext(slug, livePreviewBasePath(templateKey, slug)),
        path
      );
    } catch (err) {
      unstable_rethrow(err);
      return {};
    }
  };
}

/** Renders a full template (home + subpages) for any live restaurant slug. */
export async function LivePreviewRoute({
  site,
  templateKey,
  slug,
  path = [],
  searchParams,
}: {
  site: TemplateSite;
  templateKey: string;
  slug: string;
  path?: string[];
  searchParams: Promise<SiteSearchParams>;
}) {
  const resolvedSearch = await searchParams;
  const apiOrigin = parseApiOrigin(resolvedSearch);
  const ctx = liveContext(
    slug,
    livePreviewBasePath(templateKey, slug),
    apiOrigin
  );

  try {
    return await site.render(ctx, path, searchParams);
  } catch (err) {
    unstable_rethrow(err);
    notFound();
  }
}
