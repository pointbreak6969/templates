import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * Which restaurant a template is rendering, and where its links point.
 * - Theme previews (/templates/templateN):  { slug: "demo", host: "demo.localhost", basePath: "/templates/templateN" }
 * - Live tenant sites (sakura.localhost):    { slug: "sakura", host: "sakura.localhost", basePath: "" }
 * Plain serialisable object, so it can be passed to "use cache" functions (it becomes part of the cache key)
 * and to Client Components as a prop.
 */
export interface SiteContext {
  slug: string;
  host: string;
  basePath: string;
  /** When true, data is fetched from the live Umarella API instead of the local mock layer. */
  live?: boolean;
  /** Optional custom API origin when the user supplies a non-default endpoint. */
  apiOrigin?: string;
}

export function demoContext(basePath: string): SiteContext {
  return { slug: "demo", host: "demo.localhost", basePath };
}

/** Context for the template preview routes that render live API data for a given slug. */
export function liveContext(
  slug: string,
  basePath: string,
  apiOrigin?: string
): SiteContext {
  return {
    slug,
    host: `${slug}.umarella.cloud`,
    basePath,
    live: true,
    ...(apiOrigin ? { apiOrigin } : {}),
  };
}

export function tenantContext(slug: string, basePath = ""): SiteContext {
  return { slug, host: `${slug}.localhost`, basePath };
}

/** Joins a base path and a site path: ("", "/menu") → "/menu", ("/templates/template1", "/") → "/templates/template1". */
export function joinBase(basePath: string, path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (!basePath) return clean;
  return clean === "/" ? basePath : `${basePath}${clean}`;
}

export type SiteSearchParams = Record<string, string | string[] | undefined>;

/**
 * What each template exposes so the subdomain router (src/app/sites/[tenant]) can render it.
 * `path` is the URL path split into segments, e.g. [] for home, ["menu"], ["blog", "my-post"].
 */
export interface TemplateSite {
  /** Fonts + root wrapper (the same one the template's /templates/templateN/layout.tsx uses). */
  Shell: (props: { children: ReactNode }) => ReactNode;
  /**
   * Renders the page for `path`, calling notFound() for unknown paths.
   * searchParams stays a Promise: only await it inside a <Suspense> (e.g. the reserve page), so other pages stay cacheable.
   */
  render: (
    ctx: SiteContext,
    path: string[],
    searchParams: Promise<SiteSearchParams>
  ) => Promise<ReactNode>;
  metadata: (ctx: SiteContext, path: string[]) => Promise<Metadata>;
}
