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
}

export function demoContext(basePath: string): SiteContext {
  return { slug: "demo", host: "demo.localhost", basePath };
}

export function tenantContext(slug: string): SiteContext {
  return { slug, host: `${slug}.localhost`, basePath: "" };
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
