import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  FAKE_TENANTS,
  SCENARIO_COOKIE_NAME,
  slugFromHost,
} from "@/shared/fake-tenants";

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const requested =
    searchParams.get("scenario") ?? searchParams.get("tenant");

  if (requested) {
    const cleanUrl = request.nextUrl.clone();
    cleanUrl.searchParams.delete("scenario");
    cleanUrl.searchParams.delete("tenant");

    const response = NextResponse.redirect(cleanUrl);
    if (requested === "reset" || requested === "default") {
      response.cookies.delete(SCENARIO_COOKIE_NAME);
    } else if (requested in FAKE_TENANTS) {
      response.cookies.set(SCENARIO_COOKIE_NAME, requested, {
        path: "/",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
      });
    }
    return response;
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
