/**
 * Fake "database" of restaurants and dynamic backend scenarios.
 * The fake API (umarella-demo.ts) layers these settings on top of the base sample data.
 *
 * Visit `{slug}.localhost:3000` (e.g. `sakura.localhost:3000`), pick via env:
 *   NEXT_PUBLIC_UMARELLA_DEMO_TENANT=sakura npm run dev
 * or switch live on any `/templates/templateN` route:
 *   ?scenario=full | ?scenario=no-reservations | ?scenario=minimal | ?scenario=sparse-media
 *   ?tenant=sakura | ?tenant=olive | ?tenant=ember | ?scenario=reset
 */
export type TemplateKey =
  | "template1"
  | "template2"
  | "template3"
  | "template4"
  | "template5";

export const SCENARIO_COOKIE_NAME = "umarella-scenario";

export interface FakeTenant {
  slug: string;
  name: string;
  template: TemplateKey;
  /** Online reservations on/off (turns off booking on every branch + the Book CTA + /availability). */
  reservations: boolean;
  /** Show menu item prices. */
  showPrices: boolean;
  theme?: { primaryColor?: string; backgroundColor?: string };
  /** Base path used when previewing a scenario under `/templates/templateN`. */
  previewBasePath?: string;
  /** Optional dynamic-data overrides for testing missing sections & sparse payloads. */
  disabledSections?: string[];
  disabledPages?: string[];
  hasPosts?: boolean;
  emptyMenus?: boolean;
  stripDishImages?: boolean;
  emptyGallery?: boolean;
  singleBranchOnly?: boolean;
  stripBranchContacts?: boolean;
  stripSocials?: boolean;
  stripRichBlocks?: boolean;
}

export const FAKE_TENANTS: Record<string, FakeTenant> = {
  demo: {
    slug: "demo",
    name: "Casa Demo",
    template: "template1",
    reservations: true,
    showPrices: true,
  },
  full: {
    slug: "demo",
    name: "Casa Demo",
    template: "template1",
    reservations: true,
    showPrices: true,
  },
  sakura: {
    slug: "sakura",
    name: "Sakura Kitchen",
    template: "template2",
    reservations: false,
    showPrices: true,
  },
  olive: {
    slug: "olive",
    name: "Olive & Thyme",
    template: "template3",
    reservations: true,
    showPrices: false,
  },
  ember: {
    slug: "ember",
    name: "Ember Grill House",
    template: "template4",
    reservations: false,
    showPrices: false,
  },
  "no-reservations": {
    slug: "no-reservations",
    name: "Bistro Walk-In",
    template: "template4",
    reservations: false,
    showPrices: true,
  },
  minimal: {
    slug: "minimal",
    name: "Corner Noodle Bar",
    template: "template1",
    reservations: false,
    showPrices: true,
    disabledSections: [
      "about",
      "features",
      "gallery",
      "custom-sunday",
      "custom-vouchers",
    ],
    disabledPages: ["about", "private-events", "events", "privacy"],
    hasPosts: false,
    stripDishImages: true,
    emptyGallery: true,
    singleBranchOnly: true,
    stripBranchContacts: true,
    stripSocials: true,
    stripRichBlocks: true,
  },
  "sparse-media": {
    slug: "sparse-media",
    name: "Atelier Blanc",
    template: "template2",
    reservations: true,
    showPrices: false,
    disabledSections: ["gallery", "features"],
    disabledPages: ["private-events", "events", "privacy"],
    hasPosts: false,
    emptyMenus: true,
    emptyGallery: true,
    singleBranchOnly: true,
    stripRichBlocks: true,
  },
};

export const ACTIVE_TENANT_SLUG =
  process.env.NEXT_PUBLIC_UMARELLA_DEMO_TENANT ?? "demo";

/**
 * Full test matrix: every template against every data scenario, reachable at
 * `/sites/<template>-<scenario>` (e.g. `/sites/t3-minimal`). This is how missing
 * sections, empty menus, and disabled reservations get exercised per design.
 */
export const SCENARIO_OVERRIDES: Record<
  string,
  { labelName: string } & Omit<FakeTenant, "slug" | "name" | "template">
> = {
  full: {
    labelName: "Casa Demo",
    reservations: true,
    showPrices: true,
  },
  "no-reservations": {
    labelName: "Bistro Walk-In",
    reservations: false,
    showPrices: true,
  },
  minimal: {
    labelName: "Corner Noodle Bar",
    reservations: false,
    showPrices: true,
    disabledSections: [
      "about",
      "features",
      "gallery",
      "custom-sunday",
      "custom-vouchers",
      "testimonials",
      "video",
    ],
    disabledPages: ["about", "private-events", "events", "privacy"],
    hasPosts: false,
    stripDishImages: true,
    emptyGallery: true,
    singleBranchOnly: true,
    stripBranchContacts: true,
    stripSocials: true,
    stripRichBlocks: true,
  },
  "sparse-media": {
    labelName: "Atelier Blanc",
    reservations: true,
    showPrices: false,
    disabledSections: ["gallery", "features", "testimonials", "video"],
    disabledPages: ["private-events", "events", "privacy"],
    hasPosts: false,
    emptyMenus: true,
    emptyGallery: true,
    singleBranchOnly: true,
    stripRichBlocks: true,
  },
  sakura: {
    labelName: "Sakura Kitchen",
    reservations: false,
    showPrices: true,
  },
  olive: {
    labelName: "Olive & Thyme",
    reservations: true,
    showPrices: false,
  },
  ember: {
    labelName: "Ember Grill House",
    reservations: false,
    showPrices: false,
  },
};

for (const templateKey of ["template1", "template2", "template3", "template4", "template5"] as const) {
  const short = templateKey.replace("template", "t");
  for (const [scenarioKey, { labelName, ...overrides }] of Object.entries(
    SCENARIO_OVERRIDES
  )) {
    const slug = `${short}-${scenarioKey}`;
    FAKE_TENANTS[slug] = {
      slug,
      name: labelName,
      template: templateKey,
      previewBasePath: `/templates/${templateKey}`,
      ...overrides,
    };
  }
}

/** Extracts subdomain slug from `{slug}.localhost(:port)` or `{slug}.lvh.me(:port)`. */
export function slugFromHost(host: string | null | undefined): string | null {
  if (!host) return null;
  const hostname = host.split(":")[0].trim().toLowerCase();
  if (!hostname || hostname === "localhost" || hostname === "127.0.0.1") {
    return null;
  }
  if (hostname.endsWith(".localhost")) {
    const sub = hostname.slice(0, -".localhost".length);
    return sub && sub !== "www" ? sub : null;
  }
  if (hostname.endsWith(".lvh.me")) {
    const sub = hostname.slice(0, -".lvh.me".length);
    return sub && sub !== "www" ? sub : null;
  }
  const parts = hostname.split(".");
  if (parts.length >= 3 && parts[0] !== "www") {
    return parts[0];
  }
  return null;
}

function readBrowserScenarioCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${SCENARIO_COOKIE_NAME}=([^;]+)`)
  );
  return match ? decodeURIComponent(match[1]) : null;
}

export function findTenant(
  slugOrKey: string | null | undefined
): FakeTenant | null {
  if (!slugOrKey) {
    return getActiveTenant();
  }
  const normalized = decodeURIComponent(slugOrKey).trim().toLowerCase();
  if (normalized in FAKE_TENANTS) {
    return FAKE_TENANTS[normalized];
  }
  return (
    Object.values(FAKE_TENANTS).find((t) => t.slug === normalized) ?? null
  );
}

export function resolveTenantKey(overrideKey?: string | null): string {
  const candidate =
    overrideKey ?? readBrowserScenarioCookie() ?? ACTIVE_TENANT_SLUG;
  return candidate in FAKE_TENANTS ? candidate : "demo";
}

export function getActiveTenant(overrideKey?: string | null): FakeTenant {
  return FAKE_TENANTS[resolveTenantKey(overrideKey)] ?? FAKE_TENANTS.demo;
}
