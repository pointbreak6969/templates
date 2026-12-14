# Handover Guide — Dynamic Templates & Live API Integration

## 1. Overview & Current Status

Templates 1 through 4 (`template1`–`template4`) have been refactored into capability-driven, adaptive websites backed by the Umarella public API contract in [`src/shared/umarella-types.ts`](src/shared/umarella-types.ts). Every template now handles optional features (such as reservations enabled/disabled, hidden menu prices, missing gallery/hero photos, disabled subpages, empty menus, and single-branch vs. multi-branch restaurants) without breaking layout or rendering broken media or dead links.

### Current Verification Baseline
- `npx tsc --noEmit` — passes with 0 errors.
- `npm run lint` — passes with 0 errors (23 pre-existing `@next/next/no-img-element` warnings in `src/templates/template3/`).
- `npm run build` — passes (`Next.js 16.5.1` Turbopack with `cacheComponents: true` and `partialPrefetching: true`, generating 140 static/partially-prerendered routes including `/sites/[tenant]/[[...path]]` and `/templates/template1`–`/templates/template4`).

### Out of Scope / Untouched
- **`template5`** (`src/app/templates/template5/`, `src/templates/template5/`): Placeholder scaffold only — not yet built.
- **Root page** (`src/app/page.tsx`): Still the starter page per `AGENTS.md` (ask the user before designing).
- **Live API**: Currently running against the mock layer in `src/shared/umarella-demo.ts` because `UMARELLA_API_URL` / `NEXT_PUBLIC_UMARELLA_API_URL` is unset.

---

## 2. Architecture & Key File Map

| Area | File(s) | Responsibility |
| --- | --- | --- |
| **API Types** | `src/shared/umarella-types.ts` | Canonical shapes for `UmarellaSiteResponse`, `UmarellaRestaurant`, `UmarellaMenusResponse`, `UmarellaPostsResponse`, `UmarellaPageDetail`, availability, bookings, waitlist, SEO, and errors. |
| **Fetch Transport** | `src/shared/umarella-demo.ts` | Exports `API_URL` (`NEXT_PUBLIC_UMARELLA_API_URL ?? UMARELLA_API_URL ?? ""`) and `umarella<T>(path, init, tenantOverride?)`. Uses live `fetch(API_URL + path, init)` when `API_URL` is non-empty; otherwise serves mock routes layered with `fake-tenants.ts` settings. |
| **Server Data & Cache Layer** | `src/shared/umarella-client.ts` | `"use cache"` data fetchers (`fetchUmarellaSite`, `fetchUmarellaRestaurant`, `fetchUmarellaMenus`, `fetchUmarellaPosts`, `fetchUmarellaPost`, `fetchUmarellaPage`, `fetchUmarellaAvailability`, `fetchUmarellaBundle`). Uses `site.restaurant.slug` after resolving `/v1/public/sites/resolve?host={host}` and tags cache entries (`umarella`, `website`, `restaurant`, `menus`, `posts`, `pages`, `availability`, `scenario:...`, `host:...`). |
| **Capabilities & Safe Links** | `src/shared/umarella-capabilities.ts` | Computes `SiteCapabilities` via `computeSiteCapabilities(...)` and provides `isHomeSectionEnabled`, `isInternalHrefAllowed`, `resolveSafeCta`, `pickDistinctImages`, and `findBlockAcrossPages`. |
| **Shared Helpers** | `src/shared/umarella-helpers.ts` | Localization (`pick`), path aliasing (`siteHref`), price formatting (`formatMoney(money, locale, showPrices)`), `getMainBranch` / `getOptionalMainBranch`, `formatBranchHours`, `groupMenuItems`, `sanitizeRichHtml`, and dynamic `buildDoormatFooterData`. |
| **Tenant / Subdomain Context** | `src/shared/site-context.ts`, `src/templates/registry.ts`, `src/app/sites/[tenant]/[[...path]]/page.tsx` | Defines `SiteContext` (`slug`, `host`, `basePath`), `TemplateSite`, and `TEMPLATE_SITES` mapping `website.template.key` to `template1Site`–`template4Site`. Also includes `/site` redirect route (`src/app/site/page.tsx`). |
| **Next.js 16 Proxy** | `src/proxy.ts` | Rewrites `{tenant}.localhost` / `{tenant}.lvh.me` to `/sites/{tenant}`, handles `?scenario=<name>` / `?tenant=<name>` cookies, and transparently rewrites `/templates/templateN` previews when a scenario cookie is active. |
| **Mock Scenarios** | `src/shared/fake-tenants.ts` | Defines `FAKE_TENANTS` and `SCENARIO_OVERRIDES` (`full`, `no-reservations`, `minimal`, `sparse-media`, `sakura`, `olive`, `ember`) plus the `t1-`..`t4-` matrix. |
| **Template Modules** | `src/templates/template{1..4}/` | Each template has `data.ts`, `umarella-data.ts`, `fonts.ts`, `site.ts` (and `site-render.tsx` for Template 1), home/subpage components, and client reservation components (`Template{1..4}ReservePage.tsx`, `Template4QuickBookCard.tsx`). |
| **Template Preview Routes** | `src/app/templates/template{1..4}/` | App Router routes wrapping each template for `/templates/template1`–`template4` with `notFound()` guards and dynamic `generateMetadata`. |

---

## 3. Backend API Endpoints & Data Contracts

### Server-Cached Read Endpoints (`src/shared/umarella-client.ts`)
1. **`GET /v1/public/sites/resolve?host={host}`** → `UmarellaSiteResponse`
   - Entry point for every request; provides `restaurant.slug`, `website.template.key`, `website.theme`, `website.sections`, `website.pages.standard`, `website.navigation`, `website.display.showPrices`, and `website.integrations`.
2. **`GET /v1/public/restaurants/{slug}`** → `UmarellaRestaurant`
   - Uses `site.restaurant.slug`. Provides `branches[]`, `images[]`, `coverUrl`, `logoUrl`, `cuisines`, `dietaryOptions`, `facilities`, `paymentMethods`, `socials`, `entryPages[]`, `hasPosts`, and `cancellationPolicy`.
3. **`GET /v1/public/restaurants/{slug}/menus`** → `UmarellaMenusResponse`
   - Returns `{ menus: UmarellaMenuItem[] }`; fails safely to `{ menus: [] }` on catch.
4. **`GET /v1/public/restaurants/{slug}/posts`** → `UmarellaPostsResponse` & **`GET /v1/public/restaurants/{slug}/posts/{postSlug}`** → `UmarellaPostDetail`
   - Only fetched when `restaurant.hasPosts` is truthy.
5. **`GET /v1/public/restaurants/{slug}/pages/{pageSlug}`** → `UmarellaPageDetail`
   - Fetches `"about"`, `"private-events"`, `"events"`, `"privacy"`, plus dynamic `[page]` slugs in Template 1.
6. **`GET /v1/public/restaurants/{slug}/availability?date={YYYY-MM-DD}&partySize={N}`** → `UmarellaAvailabilityResponse`
   - **Capability-gated:** Never called on the server when `capabilities.hasReservations` is `false`.

### Client-Side Interactive Endpoints (`Template{1..4}ReservePage.tsx` & `Template4QuickBookCard.tsx`)
These Client Components import `umarella` from `@/shared/umarella-demo` directly and use `restaurant.slug`:
- `GET /v1/public/restaurants/{slug}/availability?date=...&partySize=...`
- `POST /v1/public/restaurants/{slug}/reservations`
- `GET /v1/public/restaurants/{slug}/reservations/{reference}?token={manageToken}`
- `POST /v1/public/restaurants/{slug}/reservations/{reference}/cancel`
- `POST /v1/public/restaurants/{slug}/waitlist`

### Defined in Types / Not Yet Wired
- `GET /v1/public/restaurants/{slug}/seo?page=...` (`UmarellaSeoResponse`) — metadata is currently built from `site`, `restaurant`, `page`, and `post` data via `getTemplate{1..4}Metadata`.
- Contact form submissions (`Template{1..4}ContactPage.tsx`) and Private Events inquiry forms (`Template1PricingSection.tsx`, `Template{2..4}EventsPage.tsx`) currently confirm submissions in local client state and need backend endpoints if live persistence/emailing is required.

### `SiteCapabilities` Truth Table (`src/shared/umarella-capabilities.ts`)
- `hasReservations`: `true` iff `pages.standard.reservations !== false && pages.standard.book !== false && navigation.ctas.book !== false` AND at least one visible branch (`onWebsite !== false`) has `booking.enabled === true`. When `false`: all Reserve CTAs/cards/buttons hide, surrounding layouts (e.g., Template 4 split About/QuickBook, Template 3 ReserveShowcase) adapt, and `/reserve` & `/book` return `404` (`notFound()`).
- `showPrices`: `site.website.display?.showPrices !== false`. When `false`: `formatMoney` returns `""` and templates omit price columns, offer strikethroughs, price ranges, and currency badges cleanly.
- `hasMenuPage` / `hasMenuItems`: `pages.standard.menu !== false` / `menus.menus.length > 0`. Home menu showcases hide when `hasMenuItems` is `false`; `/menu` shows a clean empty state card instead of `404` if `hasMenuPage` is `true` with `0` items.
- `hasAboutPage` / `hasEventsPage` / `hasPrivacyPage`: Controlled by `pages.standard.* !== false` AND non-null page content/blocks from `/pages/{slug}`. Disabled routes return `notFound()`.
- `hasBlog`: `Boolean(restaurant.hasPosts) && posts.data.length > 0`.
- `hasContactPage`: `pages.standard.contact !== false`.

---

## 4. Step-by-Step Live API Integration Guide

1. **Configure API Base URL & Verify Response / Error Envelope**
   - Set `UMARELLA_API_URL` (server) and `NEXT_PUBLIC_UMARELLA_API_URL` (client booking widgets) in `.env.local` / deployment env.
   - Check `umarella()` in `src/shared/umarella-demo.ts` (lines 1325–1334):
     - Confirm whether your live backend returns raw JSON matching `UmarellaSiteResponse` / `UmarellaRestaurant` directly or wraps payloads in `{ data: ... }`.
     - Confirm error responses match `{ error: UmarellaApiError }` (`throw body.error`), or normalize `body?.error ?? body` and guard non-JSON error responses.
     - If client components (`Template{1..4}ReservePage.tsx`, `Template4QuickBookCard.tsx`) hit CORS restrictions against `API_URL`, add thin Next.js Route Handlers under `src/app/api/umarella/...` and point client calls there.

2. **Map Live Template Keys in `src/templates/registry.ts`**
   - Currently `TEMPLATE_SITES` only maps `"template1"`–`"template4"`.
   - `src/shared/umarella-demo.ts` mentions keys like `"classic"`, `"elegant"`, `"cafe"`, and `"grill"`. Ask the user which backend `website.template.key` strings map to `template1`–`template4`, and add aliases in `src/templates/registry.ts` (and `src/app/site/page.tsx` if needed).

3. **Enable Production Custom-Domain & Subdomain Routing (`src/proxy.ts` & `src/app/sites/[tenant]/[[...path]]/page.tsx`)**
   - Right now `slugFromHost()` only extracts a subdomain from `*.localhost`, `*.lvh.me`, or `>= 3` domain labels (`parts[0]`), and `/sites/[tenant]/[[...path]]/page.tsx` reconstructs `${tenant}.localhost` and keys `generateStaticParams()` off `Object.keys(FAKE_TENANTS)`.
   - For production multi-tenant / custom-domain hosting:
     - Pass the real incoming `host` header through to `/v1/public/sites/resolve?host={fullHost}` (for example via a custom host header or route param encoding the real domain) rather than assuming `${tenant}.localhost`.
     - Update `generateStaticParams()` in `src/app/sites/[tenant]/[[...path]]/page.tsx` so it doesn't prerender fake scenario slugs in production (or returns an empty list / live active slugs so unknown tenant domains resolve dynamically on demand).

4. **Verify Branch-Scoped Booking & Wire Inquiry / Contact Forms**
   - Check `Template{1..4}ReservePage.tsx` and `Template4QuickBookCard.tsx` against your live booking API:
     - Verify whether `GET /availability` and `POST /reservations` / `/waitlist` require `branchId` (currently `Template{1..4}ReservePage.tsx` send `branchId` in POST bodies and may or may not pass `branchId` on `GET /availability`).
     - Replace local `useState` mock confirmation in `Template{1..4}ContactPage.tsx`, `Template1PricingSection.tsx`, and `Template{2..4}EventsPage.tsx` once backend inquiry/contact endpoints exist.

5. **Add On-Demand Cache Revalidation Webhook**
   - `src/shared/umarella-client.ts` already attaches granular `cacheTag(...)` tags: `"umarella"`, `"website"`, `"restaurant"`, `"menus"`, `"posts"`, `"pages"`, `"availability"`, plus `host:${ctx.host}`, `post:${postSlug}`, and `page:${pageSlug}`.
   - Add a secured Route Handler (e.g. `src/app/api/revalidate/route.ts`) calling `revalidateTag(...)` when a restaurant updates its site, menu, hours, or posts in the CMS.

6. **Wire Theme Tokens, Locale Selection & SEO (As Needed)**
   - `website.theme` (`primaryColor`, `secondaryColor`, `backgroundColor`, `fontHeading`, `fontBody`, `logoUrl`) is returned by `/sites/resolve`; currently templates use `logoUrl` where applicable while keeping each template's curated palette. Confirm with the user before overriding per-template color/font tokens.
   - `UmarellaSiteResponse` includes `LangMap` translations and `branch.locales` / `defaultLocale`; currently `langFor` defaults to `mainBranch.defaultLocale || "en"`. Wire URL/cookie locale switching if multi-language rendering is required.
   - Optionally integrate `/v1/public/restaurants/{slug}/seo` into `getTemplate{1..4}Metadata` (`jsonLd`, `canonicalUrl`, `openGraph`).

7. **Disable Mock Scenario Overrides in Production**
   - In `src/proxy.ts`, guard the `?scenario=` / `?tenant=` cookie logic and `/templates/templateN` → `/sites/tN-...` rewrite behind `!API_URL` (or `process.env.NODE_ENV !== "production"`), so production visitors cannot trigger mock overrides.

---

## 5. Testing Scenarios & Project Rules

### Local Scenario Matrix (Zero Backend Required)
Append any scenario query parameter on `/templates/template1`–`/templates/template4` (persists via `umarella-scenario` cookie across navigation):
- `?scenario=full` (or `?scenario=reset`) — Multi-branch restaurant with reservations, prices, blog, gallery, events, and all blocks enabled.
- `?scenario=no-reservations` — Walk-in restaurant (`booking.enabled: false`, `ctas.book: false`, `/availability` throws `BOOKING_DISABLED`).
- `?scenario=minimal` — Single branch, Hero + text-only Menu + Contact only (no reservations, no blog, no gallery, no events/about/privacy, no socials/phone/email).
- `?scenario=sparse-media` — Reservations enabled, hidden prices (`showPrices: false`), 0 menu items, 0 gallery photos, no rich blocks.
- Subdomain routes also work directly at `/sites/t1-minimal`, `/sites/t2-sparse-media`, `/sites/t3-no-reservations`, `/sites/t4-full`, or `sakura.localhost:3000`.

### Verification Commands
```bash
npx tsc --noEmit
npm run lint
npm run build
```

### Critical Repo & Next.js 16 Rules (`AGENTS.md`)
- **Ask before deciding:** Confirm architectural/design choices with the user before altering routing, theming, or component behavior.
- **UI Components:** Compose only existing `shadcn/ui` components (`@/components/ui/*`, added via `npx shadcn@latest add ...`). Ask the user before building any custom UI primitive.
- **Next.js 16 Conventions:**
  - Read `node_modules/next/dist/docs/` before changing Next.js APIs.
  - This project uses `src/proxy.ts` (Next.js 16 replacement for `middleware.ts`).
  - With `cacheComponents: true` in `next.config.ts`, never call `cookies()`, `headers()`, `new Date()`, or `Math.random()` inside `"use cache"` functions or outside a `<Suspense>` boundary. Extract runtime context via `getUmarellaRequestContext()` inside `<Suspense>` and pass it as serializable arguments into `"use cache"` functions.
