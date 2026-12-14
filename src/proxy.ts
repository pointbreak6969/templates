import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  FAKE_TENANTS,
  SCENARIO_COOKIE_NAME,
  SCENARIO_OVERRIDES,
  slugFromHost,
} from "@/shared/fake-tenants";

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const requested =
    searchParams.get("scenario") ?? searchParams.get("tenant");

  // Persist scenario selection in a cookie and redirect to the clean URL so
  // clicking links across pages and templates preserves the active scenario.
  if (requested) {
    const cleanUrl = request.nextUrl.clone();
    cleanUrl.searchParams.delete("scenario");
    cleanUrl.searchParams.delete("tenant");

    const response = NextResponse.redirect(cleanUrl);
    if (
      requested === "reset" ||
      requested === "default" ||
      requested === "demo" ||
      requested === "full"
    ) {
      response.cookies.delete(SCENARIO_COOKIE_NAME);
    } else if (requested in SCENARIO_OVERRIDES || requested in FAKE_TENANTS) {
      response.cookies.set(SCENARIO_COOKIE_NAME, requested, {
        path: "/",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
      });
    }
    return response;
  }

  // Transparently rewrite `/templates/templateN(/...)` to `/sites/tN-<scenario>(/...)`
  // when a non-default scenario cookie is active, keeping every route statically prerenderable.
  // Live restaurant slug previews (anything other than known demo sub-routes) are excluded.
  const DEMO_SUB_ROUTES = new Set([
    "",
    "about",
    "menu",
    "reserve",
    "book",
    "contact",
    "events",
    "private-events",
    "privacy",
    "blog",
  ]);
  const activeScenario = request.cookies.get(SCENARIO_COOKIE_NAME)?.value;
  const templateMatch = pathname.match(/^\/templates\/(template[1-5])(\/.*)?$/);
  const templateSubPath = templateMatch?.[2] ?? "";
  const firstSubSegment = templateSubPath.replace(/^\/+/, "").split("/")[0] ?? "";
  if (
    activeScenario &&
    activeScenario !== "demo" &&
    activeScenario !== "full" &&
    templateMatch &&
    DEMO_SUB_ROUTES.has(firstSubSegment)
  ) {
    const short = templateMatch[1].replace("template", "t");
    const matrixKey = `${short}-${activeScenario}`;
    if (matrixKey in FAKE_TENANTS) {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = `/sites/${matrixKey}${templateSubPath}`;
      return NextResponse.rewrite(rewriteUrl);
    }
  }

  // Subdomain routing: `{tenant}.localhost:3000/menu` -> `/sites/{tenant}/menu`
  const subdomain = slugFromHost(request.headers.get("host"));
  if (
    subdomain &&
    !pathname.startsWith("/sites/") &&
    !pathname.startsWith("/templates/") &&
    !pathname.startsWith("/api/")
  ) {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname =
      pathname === "/" ? `/sites/${subdomain}` : `/sites/${subdomain}${pathname}`;
    return NextResponse.rewrite(rewriteUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
