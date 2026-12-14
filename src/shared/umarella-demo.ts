import type {
  UmarellaAvailabilityResponse,
  UmarellaBlock,
  UmarellaBookingResponse,
  UmarellaBranch,
  UmarellaMenuItem,
  UmarellaMenusResponse,
  UmarellaMoney,
  UmarellaPageDetail,
  UmarellaPostDetail,
  UmarellaPostsResponse,
  UmarellaReservationDetail,
  UmarellaRestaurant,
  UmarellaSeoResponse,
  UmarellaSiteResponse,
  UmarellaWaitlistResponse,
} from "./umarella-types";
import { findTenant, slugFromHost, type FakeTenant } from "./fake-tenants";

/**
 * Sample data in the exact shape of Umarella's public API, to build a restaurant website before the API is deployed.
 * The restaurant is made up: three branches, a full menu, posts, pages with every kind of block, and booking.
 *
 *   import { umarella } from "@/shared/umarella-demo"
 *   const restaurant = await umarella<UmarellaRestaurant>("/v1/public/restaurants/demo")
 *
 * When the API is live, set UMARELLA_API_URL (or NEXT_PUBLIC_UMARELLA_API_URL). Nothing else changes.
 */
export const API_URL =
  typeof process !== "undefined"
    ? (process.env.NEXT_PUBLIC_UMARELLA_API_URL ??
      process.env.UMARELLA_API_URL ??
      "")
    : "";

/**
 * The live public API. Used by explicitly live contexts (the template preview
 * routes) even when no API URL env var is configured, so previews show real
 * restaurant data instead of the mock sample.
 */
export const LIVE_API_URL = "https://api.umarella.cloud";

/**
 * Where the sample pictures come from: the photos of Grilli by codewithsadee (MIT), straight from GitHub.
 * To work offline, copy them into your project and change this one line. The real API sends full addresses too.
 */
export const IMAGES =
  "https://raw.githubusercontent.com/codewithsadee/grilli/87881dc560cf50c908471b90db95adffe1c0a866/assets/images";

const img = (file: string) => `${IMAGES}/${file}`;
const hero = [1, 2, 3].map((n) => img(`hero-slider-${n}.jpg`));
const food = [1, 2, 3, 4, 5, 6].map((n) => img(`menu-${n}.png`));
const rooms = [1, 2, 3].map((n) => img(`service-${n}.jpg`));
const events = [1, 2, 3].map((n) => img(`event-${n}.jpg`));
const icons = [1, 2, 3, 4].map((n) => img(`features-icon-${n}.png`));
const about = img("about-banner.jpg");
const special = img("special-dish-banner.jpg");
const face = img("testi-avatar.jpg");

const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const eur = (amountMinor: number): UmarellaMoney => ({
  amountMinor,
  currency: "EUR",
});
const [LISBOA, PORTO, MARKET] = [id(1), id(2), id(3)];

// ---------------------------------------------------------------- website

/** GET /v1/public/sites/resolve?host={host} */
export const site: UmarellaSiteResponse = {
  preview: false,
  restaurant: { slug: "demo", name: "Casa Demo" },
  website: {
    subdomain: "demo",
    publishedAt: "2026-12-01T10:00:00.000Z",
    // "classic", "elegant", "cafe" or "grill".
    template: { key: "grill", version: 1 },
    theme: {
      logoUrl: img("logo.svg"),
      primaryColor: "#e4c590",
      secondaryColor: "#0b0a09",
      backgroundColor: "#0e0d0b",
      fontHeading: "cormorant-garamond",
      fontBody: "dm-sans",
    },
    // The default home page, in order. Text here is a language map: { en, "pt-PT" }.
    sections: [
      {
        id: "hero",
        type: "hero",
        enabled: true,
        content: {
          title: {
            en: "Fire, smoke and good company",
            "pt-PT": "Fogo, fumo e boa companhia",
          },
          subtitle: {
            en: "A charcoal grill in the old town, open since 2009.",
            "pt-PT": "Uma churrasqueira na baixa, desde 2009.",
          },
          buttonLabel: { en: "See the menu", "pt-PT": "Ver a ementa" },
          buttonHref: "/menu",
          imageUrl: hero[0],
        },
      },
      {
        id: "about",
        type: "about",
        enabled: true,
        content: {
          title: {
            en: "Every flavour tells a story",
            "pt-PT": "Cada sabor conta uma história",
          },
          body: {
            en: "We cook over oak charcoal and buy from the market each morning.\nWhat is good today is what we serve.",
            "pt-PT":
              "Cozinhamos em carvão de carvalho e compramos no mercado todas as manhãs.\nO que está bom hoje é o que servimos.",
          },
        },
      },
      {
        id: "menu",
        type: "menu",
        enabled: true,
        content: {
          title: { en: "From the grill", "pt-PT": "Da grelha" },
          subtitle: { en: "Special selection", "pt-PT": "Seleção especial" },
          limit: 8,
        },
      },
      {
        id: "features",
        type: "features",
        enabled: true,
        content: {
          subtitle: { en: "Why choose us", "pt-PT": "Porquê nós" },
          title: { en: "Our strength", "pt-PT": "A nossa força" },
          items: [
            {
              imageUrl: icons[0],
              title: { en: "Hygienic food", "pt-PT": "Higiene" },
              text: {
                en: "A kitchen you can see into, inspected and spotless.",
                "pt-PT": "Uma cozinha à vista, inspecionada e impecável.",
              },
            },
            {
              imageUrl: icons[1],
              title: { en: "Fresh produce", "pt-PT": "Produtos frescos" },
              text: {
                en: "Fish, meat and vegetables from the market each morning.",
                "pt-PT": "Peixe, carne e legumes do mercado todas as manhãs.",
              },
            },
            {
              imageUrl: icons[2],
              title: { en: "Skilled chefs", "pt-PT": "Chefes experientes" },
              text: {
                en: "Twenty years at the grill between the two of them.",
                "pt-PT": "Vinte anos de grelha entre os dois.",
              },
            },
            {
              imageUrl: icons[3],
              title: { en: "Events and parties", "pt-PT": "Eventos e festas" },
              text: {
                en: "A private room upstairs for up to 40 guests.",
                "pt-PT": "Uma sala privada no piso de cima para 40 pessoas.",
              },
            },
          ],
        },
      },
      {
        id: "gallery",
        type: "gallery",
        enabled: true,
        content: {
          title: { en: "A look around", "pt-PT": "Um olhar à volta" },
          limit: 12,
        },
      },
      {
        id: "custom-sunday",
        type: "custom",
        enabled: true,
        content: {
          title: { en: "Sunday lunch", "pt-PT": "Almoço de domingo" },
          body: {
            en: "Three courses and a glass of wine, served family style.",
            "pt-PT": "Três pratos e um copo de vinho, à moda de família.",
          },
          buttonLabel: { en: "Book a table", "pt-PT": "Reservar mesa" },
          buttonHref: "/book",
          imageUrl: special,
        },
      },
      {
        id: "custom-vouchers",
        type: "custom",
        enabled: true,
        content: {
          title: { en: "Gift vouchers", "pt-PT": "Cheques-oferta" },
          body: {
            en: "Give someone an evening with us.",
            "pt-PT": "Ofereça uma noite connosco.",
          },
          buttonLabel: { en: "Ask us", "pt-PT": "Pergunte-nos" },
          buttonHref: "mailto:hello@example.com",
        },
      },
      {
        id: "contact",
        type: "contact",
        enabled: true,
        content: { title: { en: "Visit us", "pt-PT": "Visite-nos" } },
      },
    ],
    pages: {
      standard: {
        home: true,
        about: true,
        menu: true,
        gallery: true,
        reservations: true,
        contact: true,
        events: true,
        privacy: true,
        terms: false,
      },
      homePage: null,
    },
    // "AUTO" builds the links from what the restaurant has; "MANUAL" uses these.
    navigation: {
      header: {
        mode: "MANUAL",
        items: [
          { label: { en: "Home", "pt-PT": "Início" }, href: "/" },
          { label: { en: "Menu", "pt-PT": "Ementa" }, href: "/menu" },
          {
            label: { en: "Events", "pt-PT": "Eventos" },
            href: "/private-events",
            children: [
              {
                label: { en: "Private room", "pt-PT": "Sala privada" },
                href: "/private-events",
              },
              {
                label: { en: "Our story", "pt-PT": "A nossa história" },
                href: "/about",
              },
            ],
          },
          { label: { en: "Journal", "pt-PT": "Notícias" }, href: "/blog" },
        ],
      },
      ctas: { book: true, menu: true, contact: true, directions: true },
      footer: {
        text: {
          en: "Charcoal grill in the heart of the old town.",
          "pt-PT": "Churrasqueira no coração da baixa.",
        },
        showSocials: true,
        mode: "MANUAL",
        columns: [
          {
            title: { en: "Eat", "pt-PT": "Comer" },
            links: [
              { label: { en: "Menu", "pt-PT": "Ementa" }, href: "/menu" },
              {
                label: { en: "Book a table", "pt-PT": "Reservar" },
                href: "/book",
              },
            ],
          },
          {
            title: { en: "About", "pt-PT": "Sobre" },
            links: [
              {
                label: { en: "Our story", "pt-PT": "A nossa história" },
                href: "/about",
              },
              {
                label: { en: "Privacy", "pt-PT": "Privacidade" },
                href: "/privacy",
              },
            ],
          },
        ],
      },
    },
    seo: {
      title: { en: "Casa Demo · Charcoal grill in Lisbon" },
      description: {
        en: "Meat, fish and vegetables over oak charcoal. Book online.",
      },
    },
    integrations: {
      whatsapp: {
        phone: "+351912345678",
        message: "Hello! I'd like to ask about a table.",
      },
      googleAnalytics: "G-DEMO000000",
    },
  },
};

// ---------------------------------------------------------------- restaurant

/** `closed` are the weekdays with no service (0 is Sunday). */
const week = (closed: number[], shifts: { opens: string; closes: string }[]) =>
  [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
    weekday,
    shifts: closed.includes(weekday) ? [] : shifts,
  }));
const lunchAndDinner = [
  { opens: "12:00", closes: "15:00" },
  { opens: "19:00", closes: "23:00" },
];

const branch = (
  branchId: string,
  name: string,
  slug: string,
  extra: Partial<UmarellaBranch> & Pick<UmarellaBranch, "address" | "hours" | "booking">
): UmarellaBranch => ({
  id: branchId,
  name,
  slug,
  onWebsite: true,
  isDefault: false,
  location: null,
  mapEmbedUrl: null,
  email: "hello@example.com",
  phone: null,
  timezone: "Europe/Lisbon",
  currency: "EUR",
  locales: ["en", "pt-PT"],
  defaultLocale: "en",
  ...extra,
});

/** GET /v1/public/restaurants/{slug} */
export const restaurant: UmarellaRestaurant = {
  slug: "demo",
  name: "Casa Demo",
  description:
    "<p>A neighbourhood grill. Meat, fish and vegetables over <strong>oak charcoal</strong> since 2009.</p><p>Come hungry, stay late.</p>",
  type: "RESTAURANT",
  cuisines: ["portuguese", "grill", "seafood", "mediterranean"],
  priceRange: "€€",
  dietaryOptions: ["vegetarian", "vegan", "gluten_free", "lactose_free"],
  facilities: [
    "wifi",
    "outdoor_seating",
    "wheelchair_access",
    "private_dining",
    "parking",
    "high_chairs",
  ],
  paymentMethods: ["visa", "mastercard", "amex", "mbway", "cash"],
  socials: {
    instagram: "https://instagram.com/example",
    facebook: "https://facebook.com/example",
    tiktok: "https://tiktok.com/@example",
    tripadvisor: "https://tripadvisor.com/example",
  },
  cancellationPolicy:
    "<p>Cancel free of charge up to two hours before your booking.</p><p>For groups of eight or more, please give a day's notice.</p>",
  entryPages: [
    { slug: "about", title: "Our story", showInNav: true },
    { slug: "private-events", title: "Private events", showInNav: true },
    { slug: "privacy", title: "Privacy policy", showInNav: false },
  ],
  hasPosts: true,
  logoUrl: img("logo.svg"),
  coverUrl: hero[0],
  images: [
    { url: hero[0], kind: "COVER", alt: "The dining room in the evening" },
    ...(
      [
        [hero[1], "A table set for two"],
        [hero[2], "The chef plating a dish"],
        [about, "The counter by the grill"],
        [rooms[0], "Breakfast on the terrace"],
        [rooms[1], "Appetisers to share"],
        [rooms[2], "Drinks at the bar"],
        [events[0], "A wine evening"],
        [events[1], "Fresh from the kitchen"],
        [events[2], "A dessert course"],
        [special, "Tonight's special"],
      ] as const
    ).map(([url, alt]) => ({ url, kind: "GALLERY", alt })),
  ],
  branches: [
    branch(LISBOA, "Casa Demo Lisboa", "lisboa", {
      isDefault: true,
      address: {
        line1: "Rua Augusta 100",
        line2: null,
        city: "Lisboa",
        region: "Lisboa",
        postalCode: "1100-053",
        countryCode: "PT",
      },
      location: { latitude: 38.7103, longitude: -9.1369 },
      phone: "+351211234567",
      hours: {
        days: week([1], lunchAndDinner),
        special: [
          {
            startDate: "2026-12-24",
            endDate: "2026-12-24",
            closed: false,
            note: "Christmas Eve, lunch only",
            shifts: [{ opens: "12:00", closes: "16:00" }],
          },
          {
            startDate: "2026-12-25",
            endDate: "2026-12-25",
            closed: true,
            note: "Christmas Day",
            shifts: [],
          },
          {
            startDate: "2027-08-02",
            endDate: "2027-08-15",
            closed: true,
            note: "Summer holidays",
            shifts: [],
          },
        ],
      },
      booking: {
        enabled: true,
        minPartySize: 1,
        maxPartySize: 10,
        maxAdvanceDays: 60,
        cancellationCutoffMin: 120,
        waitlist: true,
        policy: "<p>We hold your table for 15 minutes.</p>",
      },
    }),
    branch(PORTO, "Casa Demo Porto", "porto", {
      address: {
        line1: "Rua das Flores 25",
        line2: "Loja 2",
        city: "Porto",
        region: "Porto",
        postalCode: "4050-262",
        countryCode: "PT",
      },
      location: { latitude: 41.1437, longitude: -8.6145 },
      phone: "+351221234567",
      hours: {
        days: week([0, 1], [{ opens: "18:30", closes: "00:00" }]),
        special: [],
      },
      booking: {
        enabled: true,
        minPartySize: 2,
        maxPartySize: 6,
        maxAdvanceDays: 30,
        cancellationCutoffMin: 240,
        waitlist: false,
        policy: null,
      },
    }),
    // A branch without online booking, with only what it must have.
    branch(MARKET, "Casa Demo Market Stall", "market", {
      address: {
        line1: "Mercado da Ribeira",
        line2: null,
        city: "Lisboa",
        region: null,
        postalCode: "1200-481",
        countryCode: "PT",
      },
      phone: null,
      email: null,
      hours: {
        days: week([], [{ opens: "10:00", closes: "18:00" }]),
        special: [],
      },
      booking: { enabled: false },
    }),
  ],
};

// ---------------------------------------------------------------- menu

let next = 100;
const dish = (
  name: string,
  price: number,
  description: string | null,
  extra: Partial<UmarellaMenuItem> = {}
): UmarellaMenuItem => ({
  id: id(next++),
  branchId: LISBOA,
  name,
  description,
  imageUrl: null,
  featured: false,
  dishOfDay: false,
  price: eur(price),
  offer: null,
  kind: "MAIN",
  group: null,
  allergens: [],
  dietary: [],
  spiceLevel: 0,
  options: [],
  soldOut: false,
  validFrom: null,
  validTo: null,
  files: [],
  categories: [],
  ...extra,
});

// Groups the restaurant made itself: the items' `kind` is OTHER and `group` has the name and picture.
const fromTheSea = { id: id(50), name: "From the sea", imageUrl: food[1] };
const sweet = { id: id(51), name: "Sweet things", imageUrl: food[5] };
// A built-in group the restaurant renamed: `kind` stays, `group` says what to call it.
const toShare = { id: id(52), name: "To share", imageUrl: food[0] };

const part = (name: string, items: string[]) => ({
  id: id(next++),
  name,
  description: null,
  items: items.map((n) => ({
    id: id(next++),
    name: n,
    description: null,
    price: eur(0),
    imageUrl: null,
    dietary: [],
    allergens: [],
    prepInfo: null,
    featured: false,
    soldOut: false,
    variants: [],
    extras: [],
  })),
});
const cooked = {
  name: "Cooked",
  choices: ["Rare", "Medium rare", "Medium", "Well done"].map((name) => ({
    name,
    priceDeltaMinor: 0,
  })),
};
const side = {
  name: "Side",
  choices: [
    { name: "Roast potatoes", priceDeltaMinor: 0 },
    { name: "Green salad", priceDeltaMinor: 0 },
    { name: "Truffle fries", priceDeltaMinor: 300 },
  ],
};
const starter = { kind: "STARTERS", group: toShare };
const sea = { kind: "OTHER", group: fromTheSea };
const dessert = { kind: "OTHER", group: sweet };

/** GET /v1/public/restaurants/{slug}/menus, in the order to show them. Money is in minor units: 1450 is €14.50. */
export const menus: UmarellaMenusResponse = {
  menus: [
    dish(
      "Greek salad",
      850,
      "Tomatoes, green peppers, cucumber, onion, olives and feta.",
      {
        ...starter,
        imageUrl: food[0],
        featured: true,
        allergens: ["milk"],
        dietary: ["vegetarian", "gluten_free"],
      }
    ),
    dish("Charred octopus", 1250, "With smoked paprika, potato and olive oil.", {
      ...starter,
      imageUrl: food[1],
      allergens: ["molluscs"],
      dietary: ["gluten_free"],
    }),
    dish(
      "Padrón peppers",
      600,
      "Blistered on the grill with sea salt. One in ten is hot.",
      { ...starter, dietary: ["vegan", "gluten_free"], spiceLevel: 1 }
    ),
    dish("Chorizo flambé", 750, "Flamed at your table.", {
      ...starter,
      imageUrl: food[3],
      spiceLevel: 2,
    }),
    dish("Bread, butter and olives", 350, null, {
      ...starter,
      allergens: ["cereals_gluten", "milk"],
      dietary: ["vegetarian"],
    }),

    dish("Ribeye 300g", 2400, "Dry-aged for 28 days, with chimichurri.", {
      imageUrl: food[2],
      featured: true,
      dishOfDay: true,
      options: [
        cooked,
        side,
        {
          name: "Extra",
          choices: [
            { name: "Fried egg", priceDeltaMinor: 150 },
            { name: "Pepper sauce", priceDeltaMinor: 200 },
          ],
        },
      ],
    }),
    dish("Piri-piri chicken", 1450, "Half a chicken, marinated overnight.", {
      imageUrl: food[4],
      featured: true,
      spiceLevel: 3,
      options: [side],
      offer: {
        kind: "PERCENT",
        value: 20,
        label: "Lunch offer",
        endsAt: "2027-01-31T23:00:00.000Z",
        salePriceMinor: 1160,
      },
    }),
    dish("Lamb chops", 2100, "With rosemary and roast garlic.", {
      imageUrl: food[3],
      featured: true,
      options: [cooked, side],
      dietary: ["gluten_free", "halal"],
    }),
    dish("Black pork secretos", 1850, "Iberian pork with orange and coriander.", {
      imageUrl: food[5],
    }),
    dish("Mushroom risotto", 1400, "Wild mushrooms, parmesan and thyme.", {
      imageUrl: food[0],
      featured: true,
      allergens: ["milk"],
      dietary: ["vegetarian", "gluten_free"],
      offer: {
        kind: "AMOUNT",
        value: 200,
        label: null,
        endsAt: null,
        salePriceMinor: 1200,
      },
    }),
    dish("Grilled aubergine", 1250, "Tahini, pomegranate and mint.", {
      allergens: ["sesame"],
      dietary: ["vegan", "gluten_free"],
    }),

    dish("Grilled sea bass", 1950, "Whole fish, lemon and capers.", {
      ...sea,
      imageUrl: food[1],
      featured: true,
      allergens: ["fish"],
      soldOut: true,
    }),
    dish("Tiger prawns", 2200, "Six prawns in garlic butter.", {
      ...sea,
      imageUrl: food[4],
      featured: true,
      allergens: ["crustaceans", "milk"],
      spiceLevel: 1,
    }),
    dish(
      "Bacalhau à lagareiro",
      1900,
      "Salt cod baked with olive oil and punched potatoes.",
      { ...sea, imageUrl: food[2], allergens: ["fish"], dietary: ["gluten_free"] }
    ),

    dish("Roast potatoes", 400, null, {
      kind: "SIDES",
      dietary: ["vegan", "gluten_free"],
    }),
    dish("Truffle fries", 550, "With parmesan.", {
      kind: "SIDES",
      allergens: ["milk"],
      dietary: ["vegetarian"],
    }),
    dish("Tomato rice", 450, "Soft and soupy, the Portuguese way.", {
      kind: "SIDES",
      dietary: ["vegan"],
    }),

    dish("Chocolate mousse", 550, "Dark chocolate with olive oil and salt.", {
      ...dessert,
      imageUrl: food[5],
      allergens: ["eggs", "milk"],
      dietary: ["vegetarian"],
    }),
    dish("Pastel de nata", 250, "Baked this morning.", {
      ...dessert,
      featured: true,
      imageUrl: food[3],
      allergens: ["cereals_gluten", "eggs", "milk"],
    }),
    dish("Almond tart", 500, null, {
      ...dessert,
      allergens: ["nuts", "eggs", "cereals_gluten"],
    }),

    dish("House red", 400, "Alentejo, by the glass.", {
      kind: "DRINKS",
      allergens: ["sulphites"],
      options: [
        {
          name: "Size",
          choices: [
            { name: "Glass", priceDeltaMinor: 0 },
            { name: "Bottle", priceDeltaMinor: 1400 },
          ],
        },
      ],
    }),
    dish("Draught beer", 300, "33 cl.", {
      kind: "DRINKS",
      allergens: ["cereals_gluten"],
    }),
    dish("Fresh lemonade", 350, null, { kind: "DRINKS", dietary: ["vegan"] }),

    // A set menu lists what is in it.
    dish("Sunday lunch", 2900, "Three courses and a glass of wine.", {
      kind: "SPECIAL_OFFERS",
      imageUrl: special,
      validFrom: "2026-12-01T00:00:00.000Z",
      validTo: "2027-06-30T23:00:00.000Z",
      categories: [
        part("To start", ["Soup of the day", "Greek salad"]),
        part("Main", ["Piri-piri chicken", "Grilled sea bass", "Mushroom risotto"]),
        part("To finish", ["Chocolate mousse", "Pastel de nata"]),
      ],
      files: [{ name: "Sunday lunch menu", kind: "IMAGE", url: events[1] }],
    }),

    // Each branch has its own menu: filter by `branchId`.
    dish(
      "Francesinha",
      1350,
      "Porto's own sandwich, under cheese and beer sauce.",
      {
        branchId: PORTO,
        imageUrl: food[4],
        featured: true,
        spiceLevel: 1,
        allergens: ["cereals_gluten", "milk", "eggs"],
      }
    ),
    dish("Grilled sardines", 1100, "With peppers and cornbread.", {
      branchId: PORTO,
      imageUrl: food[1],
      featured: true,
      allergens: ["fish", "cereals_gluten"],
    }),
    dish("Bifana", 550, "Pork in a roll, from the stall.", {
      branchId: MARKET,
      imageUrl: food[2],
      allergens: ["cereals_gluten", "mustard"],
    }),
  ],
};

// ---------------------------------------------------------------- posts

const article = (
  slug: string,
  title: string,
  excerpt: string,
  coverUrl: string,
  category: string,
  day: string,
  body: string,
  tags: string[]
): UmarellaPostDetail => ({
  slug,
  title,
  excerpt,
  coverUrl,
  category,
  publishedAt: `2026-${day}T09:00:00.000Z`,
  content: `<p>${excerpt}</p>${body}`,
  blocks: [],
  author: "The kitchen",
  tags,
  seo: { title: null, description: excerpt, noindex: false },
});

/** GET /v1/public/restaurants/{slug}/posts/{post}. A post is rich text in `content`. */
export const post: Record<string, UmarellaPostDetail> = {
  "new-winter-menu": article(
    "new-winter-menu",
    "Our new winter menu",
    "Slow-cooked dishes are back.",
    events[0],
    "News",
    "12-02",
    `<h2>What's new</h2><p>Three dishes return for the cold months:</p><ul><li>Beef cheek in red wine</li><li>White bean stew</li><li>Roast pumpkin</li></ul><p><img src="${food[2]}" alt="A winter dish"></p><blockquote>The cheek takes six hours. Worth it.</blockquote><p><a href="https://example.com">Read about our suppliers</a>.</p>`,
    ["menu", "winter"]
  ),
  "meet-the-butcher": article(
    "meet-the-butcher",
    "Meet our butcher",
    "Three generations behind the same counter.",
    events[1],
    "People",
    "11-18",
    "<h2>Since 1961</h2><p>Every cut we serve comes from one family shop, ten minutes away on foot.</p><h3>Why it matters</h3><p>We know where each animal was raised.</p>",
    ["suppliers"]
  ),
  "wine-evenings": article(
    "wine-evenings",
    "Wine evenings start in January",
    "A producer, five wines and dinner.",
    events[2],
    "Events",
    "11-05",
    "<p>The first Thursday of each month. Twenty seats.</p><ol><li>Book online</li><li>Arrive at 19:30</li><li>Bring a friend</li></ol>",
    ["wine", "events"]
  ),
  "how-to-grill-fish": article(
    "how-to-grill-fish",
    "How we grill a whole fish",
    "Hot grill, dry skin and patience.",
    rooms[1],
    "Recipes",
    "10-21",
    "<h2>Three rules</h2><p>Dry the skin. Oil the fish, not the grill. Turn it once.</p>",
    ["recipes", "fish"]
  ),
  "terrace-open": article(
    "terrace-open",
    "The terrace is open",
    "Twelve more seats in the sun.",
    rooms[0],
    "News",
    "09-30",
    "<p>No booking needed for lunch.</p>",
    ["terrace"]
  ),
};

/** GET /v1/public/restaurants/{slug}/posts, newest first. */
export const posts: UmarellaPostsResponse = {
  data: Object.values(post).map(
    ({ slug, title, excerpt, coverUrl, category, publishedAt }) => ({
      slug,
      title,
      excerpt,
      coverUrl,
      category,
      publishedAt,
    })
  ),
};

// ---------------------------------------------------------------- pages

let blocks = 0;
const b = (
  type: string,
  props: Record<string, unknown> = {}
): UmarellaBlock => ({
  type,
  props: { id: `${type}-${++blocks}`, ...props },
});
const heading = (text: string, level = "2", align = "left") =>
  b("Heading", { text, level, align });
const text = (body: string, align = "left") => b("Text", { body, align });
const button = (label: string, href: string) =>
  b("Button", {
    label,
    href,
    align: "center",
    style: "filled",
    size: "medium",
    width: "auto",
  });
const section = (
  background: string,
  content: UmarellaBlock[],
  extra: Record<string, unknown> = {}
) =>
  b("Section", {
    background,
    width: "full",
    spacing: "medium",
    content,
    ...extra,
  });

const page = (
  slug: string,
  title: string,
  excerpt: string,
  content: string,
  list: UmarellaBlock[] = [],
  coverUrl: string | null = null
): UmarellaPageDetail => ({
  slug,
  title,
  excerpt,
  coverUrl,
  category: null,
  publishedAt: "2026-12-01T10:00:00.000Z",
  content,
  blocks: list,
  author: null,
  tags: [],
  seo: { title: null, description: excerpt, noindex: false },
});

/**
 * GET /v1/public/restaurants/{slug}/pages/{page}. A block page has `blocks`; a text page has `content` and no blocks.
 * "private-events" uses every kind of block, so you can test your renderer against it.
 */
export const pages: Record<string, UmarellaPageDetail> = {
  "private-events": page(
    "private-events",
    "Private events",
    "A room of your own for up to 40 guests.",
    "",
    [
      b("Announcement", {
        text: "Now taking bookings for next summer",
        buttonLabel: "Ask about dates",
        buttonHref: "/book",
        background: "brand",
        sticky: false,
      }),
      b("Hero", {
        imageUrl: hero[1],
        title: "Private events",
        subtitle: "Up to 40 guests, one room, your own bar.",
        buttonLabel: "Book a table",
        buttonHref: "/book",
        note: "Replies within a day",
        align: "center",
        height: "large",
      }),
      b("Stats", {
        items: [
          { value: "40", label: "Seats" },
          { value: "200+", label: "Parties hosted" },
          { value: "17", label: "Years open" },
        ],
      }),
      b("Columns", {
        ratio: "1:1",
        align: "middle",
        gap: "large",
        first: [
          heading("The room"),
          text(
            "<p>Upstairs, with its own bar and windows onto the street.</p><ul><li>Projector and speakers</li><li>Step-free access</li></ul>"
          ),
        ],
        second: [
          b("Image", {
            imageUrl: about,
            alt: "The private room",
            caption: "Set for twenty",
            size: "full",
            height: "medium",
            position: "center",
          }),
        ],
        third: [],
      }),
      b("ImageText", {
        imageUrl: rooms[1],
        side: "left",
        title: "Food made to share",
        body: "<p>Platters from the grill, brought to the middle of the table.</p>",
        buttonLabel: "See the menu",
        buttonHref: "/menu",
      }),
      b("Divider"),
      heading("Choose your evening", "2", "center"),
      b("Pricing", {
        plans: [
          {
            title: "Drinks",
            price: 1800,
            period: "per person",
            features: "Two hours\nWine and beer\nSnacks",
            buttonLabel: "Ask",
            buttonHref: "/book",
            featured: false,
          },
          {
            title: "Dinner",
            price: 3900,
            period: "per person",
            features: "Three courses\nWine included\nYour own waiter",
            buttonLabel: "Ask",
            buttonHref: "/book",
            featured: true,
          },
          {
            title: "The whole house",
            price: null,
            period: "",
            features: "All 90 seats\nMenu made with you",
            buttonLabel: "Talk to us",
            buttonHref: "/book",
            featured: false,
          },
        ],
      }),
      b("Cards", {
        columns: "3",
        items: rooms.map((imageUrl, i) => ({
          imageUrl,
          title: ["Breakfast", "Appetisers", "Drinks"][i],
          text: "Set up the way you like it.",
          buttonLabel: "More",
          buttonHref: "/menu",
        })),
      }),
      b("Grid", {
        columns: "3",
        items: [
          heading("Birthdays", "3"),
          heading("Weddings", "3"),
          heading("Work dinners", "3"),
        ],
      }),
      b("Carousel", {
        autoplay: true,
        items: events.map((imageUrl, i) => ({
          imageUrl,
          title: ["Wine night", "Chef's table", "Summer party"][i],
          text: "A recent evening upstairs.",
        })),
      }),
      b("Gallery", {
        images: [hero[0], hero[2], special, about].map((imageUrl, i) => ({
          imageUrl,
          alt: `The room, picture ${i + 1}`,
        })),
      }),
      section(
        "dark",
        [
          heading("What guests say", "2", "center"),
          b("Testimonials", {
            title: "",
            items: [
              {
                quote: "The best night we have had in Lisbon.",
                name: "Sam L.",
              },
              { quote: "They thought of everything.", name: "Inês M." },
              { quote: "We are booking again.", name: "Rui P." },
            ],
          }),
        ],
        {
          imageUrl: img("testimonial-bg.jpg"),
          imagePosition: "center",
          height: "medium",
        }
      ),
      b("Team", {
        title: "Who will look after you",
        members: [
          { imageUrl: face, name: "Ana Costa", role: "Events" },
          { imageUrl: face, name: "Miguel Reis", role: "Head chef" },
          { imageUrl: null, name: "Joana Lima", role: "Bar" },
        ],
      }),
      b("Video", {
        embedUrl: "https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ",
        caption: "An evening upstairs",
      }),
      b("Tabs", {
        items: [
          { title: "Food", body: "Tell us about allergies when you book." },
          {
            title: "Drinks",
            body: "Bring your own wine for a small fee.",
          },
          { title: "Music", body: "Until midnight." },
        ],
      }),
      b("Faq", {
        title: "Questions",
        items: [
          { question: "Is there a minimum?", answer: "Twelve guests." },
          {
            question: "Do you need a deposit?",
            answer: "20%, returned if you cancel a week ahead.",
          },
          { question: "Can we bring a cake?", answer: "Of course." },
        ],
      }),
      b("Logos", {
        moving: true,
        images: icons.map((imageUrl, i) => ({
          imageUrl,
          alt: `Partner ${i + 1}`,
        })),
      }),
      b("Menu", { title: "A taste of the menu", limit: 4 }),
      b("Posts", { title: "From the journal", limit: 3 }),
      b("Spacer", { size: "medium" }),
      b("Hours", { title: "When we're open" }),
      b("Map", { title: "Find us" }),
      b("Banner", {
        title: "Planning something?",
        text: "Tell us the date and how many of you.",
        buttonLabel: "Book",
        buttonHref: "/book",
        background: "brand",
      }),
      b("Booking", {
        title: "Come and see the room",
        body: "We hold it for 48 hours.",
        buttonLabel: "Book a table",
      }),
      button("Back to home", "/"),
    ]
  ),
  // A text page: draw `content` as HTML.
  about: page(
    "about",
    "Our story",
    "A grill, a family and one very old oven.",
    "<h2>How it started</h2><p>In 2009 we took over a bakery and kept the oven.</p><h2>Today</h2><p>The oven bakes our bread. The grill does the rest.</p>",
    [],
    about
  ),
  privacy: page(
    "privacy",
    "Privacy policy",
    "What we keep, and why.",
    "<h2>Bookings</h2><p>We keep your name and contact details to manage your booking.</p>"
  ),
};

// ---------------------------------------------------------------- booking

const time = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
// Every half hour at lunch and dinner. Some are full; some of those take a waitlist.
const starts = [720, 750, 780, 810, 1140, 1170, 1200, 1230, 1260, 1290];

/** GET /v1/public/restaurants/{slug}/availability?date=2026-12-18&partySize=2. Times are UTC; show them in `timezone`. */
export const availability: UmarellaAvailabilityResponse = {
  date: "2026-12-18",
  timezone: "Europe/Lisbon",
  partySize: 2,
  durationMin: 90,
  slots: starts.map((m, i) => ({
    startsAt: `2026-12-18T${time(m)}:00.000Z`,
    endsAt: `2026-12-18T${time(m + 90)}:00.000Z`,
    available: ![2, 6, 7].includes(i),
    waitlistable: [6, 7].includes(i),
  })),
};

const booked = {
  reference: "UMB-DEMO1",
  status: "CONFIRMED",
  startsAt: "2026-12-18T19:00:00.000Z",
  endsAt: "2026-12-18T20:30:00.000Z",
  partySize: 2,
  restaurant: { name: "Casa Demo", slug: "demo" },
};

/** POST /v1/public/restaurants/{slug}/reservations */
export const booking: UmarellaBookingResponse = {
  ...booked,
  manageToken: "demo-token",
};

/** GET /v1/public/restaurants/{slug}/reservations/{reference}?token=… (and POST …/cancel) */
export const reservation: UmarellaReservationDetail = {
  ...booked,
  specialRequests: "A table by the window, please.",
  timezone: "Europe/Lisbon",
  canCancel: true,
  cancelUntil: "2026-12-18T17:00:00.000Z",
};

/** POST /v1/public/restaurants/{slug}/waitlist */
export const waitlist: UmarellaWaitlistResponse = {
  status: "WAITING",
  desiredStart: "2026-12-18T20:00:00.000Z",
  partySize: 2,
};

// ---------------------------------------------------------------- search engines

/** GET /v1/public/restaurants/{slug}/seo?page=home */
export const seo: UmarellaSeoResponse = {
  title: "Casa Demo · Charcoal grill in Lisbon",
  description: "Meat, fish and vegetables over oak charcoal. Book online.",
  canonicalUrl: "https://demo.example.com/",
  robots: "index,follow",
  openGraph: {
    type: "restaurant",
    title: "Casa Demo",
    description: "A charcoal grill in the old town.",
    url: "https://demo.example.com/",
    image: hero[0],
  },
  jsonLd: [
    {
      "@context": "https://schema.org",
      "@type": "Restaurant",
      name: "Casa Demo",
      servesCuisine: ["Portuguese", "Grill"],
      priceRange: "€€",
      telephone: "+351211234567",
      image: hero[0],
    },
  ],
  menuFiles: [],
  sitemap: [
    { path: "/", changefreq: "weekly" },
    { path: "/menu", changefreq: "daily" },
    { path: "/about", changefreq: "monthly" },
  ],
};

// ---------------------------------------------------------------- fetch

// Any slug resolves; the active fake tenant decides the settings.
const R = "^/v1/public/restaurants/[^/]+";
const last = (path: string) => path.split("/").pop() ?? "";
const routes: [
  string,
  string,
  (q: URLSearchParams, path: string, init: RequestInit) => unknown,
][] = [
  ["GET", "^/v1/public/sites/resolve$", () => site],
  ["GET", `${R}$`, () => restaurant],
  ["GET", `${R}/menus$`, () => menus],
  ["GET", `${R}/posts$`, () => posts],
  ["GET", `${R}/posts/[^/]+$`, (_q, path) => post[last(path)]],
  ["GET", `${R}/pages/[^/]+$`, (_q, path) => pages[last(path)]],
  ["GET", `${R}/seo$`, () => seo],
  // The same times on whichever day is asked for.
  [
    "GET",
    `${R}/availability$`,
    (q) => {
      const requestedDate = q.get("date") ?? availability.date;
      const requestedParty = Number(q.get("partySize") ?? availability.partySize);
      const data = JSON.parse(
        JSON.stringify(availability).replaceAll(
          availability.date,
          requestedDate
        )
      ) as UmarellaAvailabilityResponse;
      if (Number.isFinite(requestedParty) && requestedParty > 0) {
        data.partySize = requestedParty;
      }
      return data;
    },
  ],
  [
    "POST",
    `${R}/reservations$`,
    (_q, _path, init) => {
      if (typeof init.body === "string") {
        try {
          const parsed = JSON.parse(init.body) as {
            startsAt?: string;
            partySize?: number;
          };
          const startsAt = parsed.startsAt ?? booking.startsAt;
          const endMs = new Date(startsAt).getTime() + 90 * 60_000;
          return {
            ...booking,
            startsAt,
            endsAt: Number.isNaN(endMs)
              ? booking.endsAt
              : new Date(endMs).toISOString(),
            partySize: parsed.partySize ?? booking.partySize,
          };
        } catch {
          return booking;
        }
      }
      return booking;
    },
  ],
  ["GET", `${R}/reservations/[^/]+$`, () => reservation],
  [
    "POST",
    `${R}/reservations/[^/]+/cancel$`,
    () => ({ ...reservation, status: "CANCELLED", canCancel: false }),
  ],
  [
    "POST",
    `${R}/waitlist$`,
    (_q, _path, init) => {
      if (typeof init.body === "string") {
        try {
          const parsed = JSON.parse(init.body) as {
            desiredStart?: string;
            partySize?: number;
          };
          return {
            ...waitlist,
            desiredStart: parsed.desiredStart ?? waitlist.desiredStart,
            partySize: parsed.partySize ?? waitlist.partySize,
          };
        } catch {
          return waitlist;
        }
      }
      return waitlist;
    },
  ],
];

/** `fetch` for the public API: sample data while API_URL is empty, the real thing once it is set. */
export async function umarella<T = unknown>(
  path: string,
  init: RequestInit = {},
  tenantOverride?: string | null
): Promise<T> {
  const customOrigin =
    tenantOverride && /^https?:\/\//i.test(tenantOverride)
      ? tenantOverride.replace(/\/+$/, "")
      : "";
  const liveBase =
    customOrigin || API_URL || (tenantOverride === "live" ? LIVE_API_URL : "");
  if (liveBase) {
    const response = await fetch(liveBase + path, init);
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      throw body?.error ?? {
        code: `HTTP_${response.status}`,
        message: response.statusText || "Request failed",
      };
    }
    return body as T;
  }
  const { pathname, searchParams } = new URL(path, "http://demo");
  const method = (init.method ?? "GET").toUpperCase();
  const route = routes.find(
    ([routeMethod, pattern]) =>
      routeMethod === method && new RegExp(pattern).test(pathname)
  );
  // Which restaurant row: explicit override, /restaurants/{slug}/..., or /sites/resolve?host={slug}.localhost
  const explicitSlug =
    tenantOverride && tenantOverride !== "live"
      ? tenantOverride
      : (pathname.match(/^\/v1\/public\/restaurants\/([^/]+)/)?.[1] ??
        slugFromHost(searchParams.get("host")));
  const tenant = findTenant(explicitSlug);
  if (!tenant) {
    throw { code: "NOT_FOUND", message: "No restaurant with that slug or host" };
  }
  if (
    !tenant.reservations &&
    /\/(availability|reservations|waitlist)/.test(pathname)
  ) {
    throw { code: "BOOKING_DISABLED", message: "Online booking is turned off" };
  }
  if (tenant.hasPosts === false && /\/posts(\/|$)/.test(pathname)) {
    if (/\/posts\/[^/]+$/.test(pathname)) {
      throw { code: "NOT_FOUND", message: "Post not found" };
    }
    return { data: [] } as T;
  }
  const pageMatch = pathname.match(/\/pages\/([^/]+)$/);
  if (pageMatch && tenant.disabledPages?.includes(pageMatch[1])) {
    throw { code: "NOT_FOUND", message: "Page not enabled" };
  }
  const found = route?.[2](searchParams, pathname, init);
  // The same shape as the API's errors.
  if (!found) {
    throw { code: "NOT_FOUND", message: "Not in the sample data" };
  }
  return applyTenant(structuredClone(found), tenant) as T;
}

const RICH_BLOCK_TYPES = new Set([
  "Team",
  "Testimonials",
  "Video",
  "Stats",
  "Faq",
  "Pricing",
  "Cards",
  "Carousel",
  "Gallery",
  "Logos",
]);

function stripBlocksRecursive(blocks: UmarellaBlock[]): UmarellaBlock[] {
  return blocks
    .filter((block) => !RICH_BLOCK_TYPES.has(block.type))
    .map((block) => {
      if (block.type === "Section" && Array.isArray(block.props.content)) {
        return {
          ...block,
          props: {
            ...block.props,
            content: stripBlocksRecursive(block.props.content as UmarellaBlock[]),
          },
        };
      }
      return block;
    });
}

/** Layers a fake tenant's saved settings (name, theme, booking, prices, sections) over the sample data. */
function applyTenant(data: unknown, tenant: FakeTenant): unknown {
  const d = data as Partial<
    UmarellaSiteResponse &
      UmarellaRestaurant &
      UmarellaMenusResponse &
      UmarellaPageDetail
  >;
  // Site resolve response
  if (d && typeof d === "object" && "website" in d && d.website && d.restaurant) {
    const s = d as UmarellaSiteResponse;
    s.restaurant = { slug: tenant.slug, name: tenant.name };
    s.website.subdomain = tenant.slug;
    s.website.template = { key: tenant.template, version: 1 };
    s.website.theme = {
      ...s.website.theme,
      ...tenant.theme,
      ...(tenant.emptyGallery ? { logoUrl: null } : {}),
    };
    s.website.display = { showPrices: tenant.showPrices };
    s.website.navigation.ctas = {
      ...s.website.navigation.ctas,
      book: tenant.reservations,
    };
    if (!tenant.reservations) {
      s.website.pages.standard = {
        ...s.website.pages.standard,
        reservations: false,
        book: false,
      };
    }
    if (tenant.disabledPages?.length) {
      const updatedStandard = { ...s.website.pages.standard };
      for (const pageKey of tenant.disabledPages) {
        updatedStandard[pageKey] = false;
      }
      s.website.pages.standard = updatedStandard;
    }
    if (tenant.disabledSections?.length) {
      const disabled = new Set(tenant.disabledSections);
      s.website.sections = s.website.sections.map((sec) =>
        disabled.has(sec.id) || disabled.has(sec.type)
          ? { ...sec, enabled: false }
          : sec
      );
    }
    if (tenant.emptyGallery) {
      s.website.sections = s.website.sections.map((sec) => ({
        ...sec,
        content: { ...sec.content, imageUrl: null },
      }));
    }
    if (tenant.stripBranchContacts && s.website.integrations) {
      delete s.website.integrations.whatsapp;
    }
  }
  // Restaurant response
  if (d && typeof d === "object" && "branches" in d && Array.isArray(d.branches)) {
    const r = d as UmarellaRestaurant;
    r.slug = tenant.slug;
    r.name = tenant.name;
    if (tenant.hasPosts === false) {
      r.hasPosts = false;
    }
    if (tenant.disabledPages?.length) {
      const disabled = new Set(tenant.disabledPages);
      r.entryPages = r.entryPages.filter((ep) => !disabled.has(ep.slug));
    }
    if (tenant.emptyGallery) {
      r.coverUrl = null;
      r.logoUrl = null;
      r.images = [];
    }
    if (tenant.stripSocials) {
      r.socials = {};
    }
    if (tenant.singleBranchOnly) {
      r.branches = r.branches.slice(0, 1);
    }
    if (!tenant.reservations || tenant.stripBranchContacts) {
      r.branches = r.branches.map((b) => ({
        ...b,
        ...(!tenant.reservations
          ? { booking: { ...b.booking, enabled: false } }
          : {}),
        ...(tenant.stripBranchContacts ? { phone: null, email: null } : {}),
      }));
    }
  }
  // Menus response
  if (d && typeof d === "object" && "menus" in d && Array.isArray(d.menus)) {
    const m = d as UmarellaMenusResponse;
    if (tenant.emptyMenus) {
      m.menus = [];
    } else {
      if (tenant.singleBranchOnly) {
        m.menus = m.menus.filter((item) => item.branchId === LISBOA);
      }
      if (tenant.stripDishImages) {
        m.menus = m.menus.slice(0, 4).map((item) => ({
          ...item,
          imageUrl: null,
          group: item.group ? { ...item.group, imageUrl: null } : null,
        }));
      }
    }
  }
  // CMS Page response
  if (
    d &&
    typeof d === "object" &&
    "blocks" in d &&
    Array.isArray(d.blocks) &&
    tenant.stripRichBlocks
  ) {
    const p = d as UmarellaPageDetail;
    p.blocks = stripBlocksRecursive(p.blocks);
    if (tenant.emptyGallery) {
      p.coverUrl = null;
    }
  }
  return data;
}
