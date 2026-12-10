import type { GalleryItem } from "@/components/ui/perspective-gallery";

export interface Template1NavItem {
  id: string;
  label: string;
  href: string;
  icon: "home" | "info" | "utensils" | "calendar" | "mail";
}

export interface Template1MenuCategory {
  id: string;
  title: string;
  description: string;
  image: {
    src: string;
    alt: string;
  };
}

export interface Template1CarouselItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: {
    src: string;
    alt: string;
  };
}

export interface Template1SplitFeatureData {
  id: string;
  eyebrow: string;
  heading: string;
  description: string;
  ctaLabel: string;
  image: {
    src: string;
    alt: string;
  };
}

export interface Template1MenuDish {
  name: string;
  price: string;
  description: string;
  note?: string;
}

export interface Template1MenuSection {
  id: string;
  title: string;
  subtitle?: string;
  items: Template1MenuDish[];
}

export interface Template1MenuPeriod {
  id: "breakfast" | "lunch" | "night";
  label: string;
  serviceHours: string;
  sections: Template1MenuSection[];
}

export const template1Data = {
  brandName: "Brand's Name",
  welcomePrefix: "WELCOME",
  welcomeSubjectPrefix: "to",
  menuButtonLabel: "MENU",
  reserveButtonLabel: "RESERVE",
  viewMenuButtonLabel: "VIEW MENU",
  menuDescription: "Explore our kitchen, seasonal plates, and dining hours.",
  heroImage: {
    src: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1800&q=85",
    alt: "Fine dining plated dish on a dark wooden table",
  },
  navItems: [
    { id: "home", label: "Home", href: "/templates/template1", icon: "home" },
    {
      id: "about",
      label: "About Us",
      href: "/templates/template1#private-events",
      icon: "info",
    },
    {
      id: "menu",
      label: "Menu",
      href: "/templates/template1/menu",
      icon: "utensils",
    },
    {
      id: "reserve",
      label: "Reserve",
      href: "/templates/template1/reserve",
      icon: "calendar",
    },
    { id: "contact", label: "Contact", href: "#footer", icon: "mail" },
  ] satisfies Template1NavItem[],
  menuCategories: [
    {
      id: "pastry",
      title: "Pastry",
      description:
        "Flaky laminated viennoiserie, seasonal fruit tarts, and morning loaves baked fresh before dawn.",
      image: {
        src: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1400&q=85",
        alt: "Assortment of freshly baked artisan pastries and loaves",
      },
    },
    {
      id: "brunch",
      title: "Brunch",
      description:
        "Morning and midday plates served daily from 8am to 2pm featuring farm eggs and hearth bread.",
      image: {
        src: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=1400&q=85",
        alt: "Seasonal brunch spread plated on stoneware",
      },
    },
    {
      id: "dinner",
      title: "Dinner",
      description:
        "Tuesday through Saturday until 10pm—highlighting seasonal local harvests and market seafood.",
      image: {
        src: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=85",
        alt: "Wood-fired dinner course served with seasonal accompaniments",
      },
    },
    {
      id: "cocktails",
      title: "Cocktails",
      description:
        "Inventive cocktail list with small-batch spirits, house bitters, and botanical infusions.",
      image: {
        src: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1400&q=85",
        alt: "Craft cocktail garnished at the bar",
      },
    },
    {
      id: "wine",
      title: "Wine",
      description:
        "Thoughtfully curated Old and New World bottles selected to pair across every course.",
      image: {
        src: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1400&q=85",
        alt: "Red wine poured into stemmed crystal glasses",
      },
    },
  ] satisfies Template1MenuCategory[],
  carouselItems: [
    {
      id: "duck-breast",
      eyebrow: "Signature Dish",
      title: "Wood-Roasted Duck Breast",
      description:
        "Cherry gastrique, charred salsify, and crisp thyme jus finished tableside.",
      image: {
        src: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1800&q=85",
        alt: "Wood-roasted duck breast served with seasonal accompaniments",
      },
    },
    {
      id: "brioche-feuilletee",
      eyebrow: "Morning Bakery",
      title: "Brioche Feuilletée",
      description:
        "Cultured butter layers glazed with wildflower honey and flaky sea salt.",
      image: {
        src: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1800&q=85",
        alt: "Freshly baked laminated pastries arranged on wooden boards",
      },
    },
    {
      id: "sea-bass",
      eyebrow: "Coastal Catch",
      title: "Hearth-Seared Sea Bass",
      description:
        "Sweet fennel pollen, saffron fumet, and cold-pressed spring herb oil.",
      image: {
        src: "https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=1800&q=85",
        alt: "Hearth-seared seafood course plated in a shallow ceramic bowl",
      },
    },
    {
      id: "smoked-negroni",
      eyebrow: "From the Bar",
      title: "Smoked Fig Negroni",
      description:
        "Small-batch botanical gin, aged vermouth, and house-steeped roasted fig bitters.",
      image: {
        src: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1800&q=85",
        alt: "Craft cocktail poured over clear ice with citrus peel",
      },
    },
    {
      id: "chanterelle-tagliatelle",
      eyebrow: "Handmade Pasta",
      title: "Chanterelle Tagliatelle",
      description:
        "Hand-cut egg ribbons tossed with wild chanterelles, browned sage butter, and aged parmigiano.",
      image: {
        src: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1800&q=85",
        alt: "Handmade pasta garnished with herbs and shaved cheese",
      },
    },
  ] satisfies Template1CarouselItem[],
  privateEvents: {
    id: "private-events",
    eyebrow: "Private Events",
    heading: "Gather Around Our Table",
    description:
      "Host intimate celebrations, milestone dinners, and curated receptions in our private dining room with custom seasonal menus and cellar pairings.",
    ctaLabel: "Reserve",
    image: {
      src: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1400&q=85",
      alt: "Candlelit private dining table set for an evening celebration",
    },
  } satisfies Template1SplitFeatureData,
  reserveNow: {
    id: "reserve-now",
    eyebrow: "Reserve Now",
    heading: "Book Your Evening",
    description:
      "Join us for morning pastries, relaxed midday brunch, or an unhurried dinner by the hearth. Walk-ins are always welcome at our counter and bar.",
    ctaLabel: "Reserve",
    image: {
      src: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=85",
      alt: "Warmly lit restaurant table set with glassware and linen",
    },
  } satisfies Template1SplitFeatureData,
  gallery: {
    eyebrow: "Inside the Dining Room",
    title: "Moments at the Table",
    description:
      "Move the pointer across the strip, or use the arrow keys to explore our plates, cellar, and kitchen.",
    items: [
      {
        title: "Morning Viennoiserie",
        subtitle: "Laminated pastry straight from the hearth",
        hue: 38,
        imageSrc:
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=85",
        imageAlt: "Fresh morning pastries arranged on wooden boards",
      },
      {
        title: "Midday Table",
        subtitle: "Bright seasonal plates and warm bread",
        hue: 48,
        imageSrc:
          "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=1000&q=85",
        imageAlt: "Brunch dishes served on stoneware plates",
      },
      {
        title: "Evening Service",
        subtitle: "Wood-fired courses at dusk",
        hue: 24,
        imageSrc:
          "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=85",
        imageAlt: "Wood-roasted dinner plate with jus",
      },
      {
        title: "Main Salon",
        subtitle: "Candlelight, linen, and lively conversation",
        hue: 32,
        imageSrc:
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=85",
        imageAlt: "Warm restaurant dining room at night",
      },
      {
        title: "Aperitif Hour",
        subtitle: "Botanical spirits and house infusions",
        hue: 16,
        imageSrc:
          "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1000&q=85",
        imageAlt: "Craft cocktail garnished with citrus",
      },
      {
        title: "The Cellar",
        subtitle: "Small-grower vintages poured by the glass",
        hue: 350,
        imageSrc:
          "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1000&q=85",
        imageAlt: "Red wine poured into stemmed crystal glasses",
      },
    ] satisfies GalleryItem[],
  },
  menuPage: {
    title: "Menu",
    subtitle:
      "Seasonal plates, hearth-baked viennoiserie, and cellar pours crafted daily.",
    periods: [
      {
        id: "breakfast",
        label: "Breakfast",
        serviceHours: "Served Daily · 8:00 AM – 11:30 AM",
        sections: [
          {
            id: "breakfast-pastry",
            title: "Morning Pastry & Viennoiserie",
            subtitle: "Baked fresh each dawn",
            items: [
              {
                name: "Cultured Butter Croissant",
                price: "$7",
                description:
                  "Hand-laminated sourdough pastry with a honeycomb crumb and flaky golden crust.",
                note: "V",
              },
              {
                name: "Cardamom & Brown Butter Kouign-Amann",
                price: "$8",
                description:
                  "Caramelized folded layers finished with freshly cracked green cardamom and sea salt.",
                note: "V",
              },
              {
                name: "Seasonal Fruit Galette",
                price: "$9",
                description:
                  "Roasted orchard stone fruit over almond frangipane in crisp spelt pastry.",
                note: "V",
              },
              {
                name: "Brioche Feuilletée",
                price: "$8",
                description:
                  "Warm pull-apart brioche brushed with wildflower honey and thyme blossom.",
                note: "V",
              },
            ],
          },
          {
            id: "breakfast-plates",
            title: "Eggs & Hearth Plates",
            subtitle: "From the wood oven & griddle",
            items: [
              {
                name: "Soft-Scrambled Farm Eggs & Brioche",
                price: "$18",
                description:
                  "Folded with crème fraîche, garden chives, and charred country levain.",
                note: "V",
              },
              {
                name: "Baked Eggs Piperade",
                price: "$21",
                description:
                  "Slow-simmered sweet peppers, blistered tomatoes, cured ham, and grilled sourdough.",
              },
              {
                name: "Buckwheat Crêpe & Smoked Trout",
                price: "$22",
                description:
                  "Crème fraîche, shaved fennel, dill, capers, and soft-poached egg.",
              },
              {
                name: "Ricotta & Lemon Pancakes",
                price: "$19",
                description:
                  "Whipped cultured butter, toasted hazelnuts, and warm dark maple.",
                note: "V",
              },
            ],
          },
          {
            id: "breakfast-drinks",
            title: "Coffee, Tea & Juices",
            subtitle: "Morning pours",
            items: [
              {
                name: "Single-Origin Pour Over",
                price: "$6",
                description:
                  "Rotating washed Ethiopian and Colombian harvests brewed to order.",
              },
              {
                name: "House Vanilla Cortado",
                price: "$6",
                description:
                  "Double espresso pulled over steamed organic milk and Madagascar bean syrup.",
              },
              {
                name: "Freshly Pressed Blood Orange",
                price: "$8",
                description:
                  "Cold-pressed to order with a hint of ginger and Meyer lemon.",
              },
              {
                name: "Roasted Oolong & Chamomile",
                price: "$6",
                description:
                  "Whole-leaf botanical infusions steeped tableside in cast iron.",
              },
            ],
          },
        ],
      },
      {
        id: "lunch",
        label: "Lunch Time",
        serviceHours: "Served Daily · 11:30 AM – 3:00 PM",
        sections: [
          {
            id: "lunch-starters",
            title: "Starters & Market Salads",
            subtitle: "Crisp midday plates",
            items: [
              {
                name: "Little Gem & Fines Herbes",
                price: "$16",
                description:
                  "Shallot champagne vinaigrette, crisp shallots, and aged sheep's milk pecorino.",
                note: "GF · V",
              },
              {
                name: "Roasted Heirloom Beets & Burrata",
                price: "$19",
                description:
                  "Pistachio dukkah, blood orange segments, and aged balsamic.",
                note: "GF · V",
              },
              {
                name: "Charred Leek & Potato Velouté",
                price: "$15",
                description:
                  "Silky broth finished with chive oil and toasted sourdough croutons.",
                note: "V",
              },
              {
                name: "Hamachi Crudo",
                price: "$23",
                description:
                  "Yuzu kosho, pickled green strawberry, and cold-pressed olive oil.",
                note: "GF",
              },
            ],
          },
          {
            id: "lunch-tartines",
            title: "Sandwiches & Hearth Tartines",
            subtitle: "Served on house-milled levain",
            items: [
              {
                name: "Wild Mushroom & Gruyère Tartine",
                price: "$21",
                description:
                  "Roasted maitake, caramelized onions, thyme, and melted cave-aged gruyère.",
                note: "V",
              },
              {
                name: "Jambon Beurre on Baguette",
                price: "$18",
                description:
                  "Heritage cured ham, Normandy cultured butter, and cornichons on warm crust.",
              },
              {
                name: "Crispy Chicken Paillard",
                price: "$24",
                description:
                  "Arugula, shaved fennel, preserved lemon caper butter, and grilled ciabatta.",
              },
              {
                name: "Albacore Confit Niçoise",
                price: "$23",
                description:
                  "Olive oil-poached tuna, haricots verts, soft egg, and tapenade.",
              },
            ],
          },
          {
            id: "lunch-mains",
            title: "Midday Mains & Sides",
            subtitle: "Warm plates from the kitchen",
            items: [
              {
                name: "Hand-Cut Tagliatelle & Chanterelles",
                price: "$27",
                description:
                  "Browned sage butter, aged parmigiano reggiano, and cracked black pepper.",
                note: "V",
              },
              {
                name: "Pan-Roasted Salmon & Lentils",
                price: "$31",
                description:
                  "Puy lentils, braised shallots, and Dijon herb emulsion.",
                note: "GF",
              },
              {
                name: "Steak Frites",
                price: "$36",
                description:
                  "Grilled prime bavette, green peppercorn jus, and crisp twice-cooked fries.",
                note: "GF",
              },
              {
                name: "Pommes Purée & Roasted Carrots",
                price: "$13",
                description:
                  "Velvety Yukon potatoes and honey-glazed heirloom carrots with tarragon.",
                note: "GF · V",
              },
            ],
          },
        ],
      },
      {
        id: "night",
        label: "Night Time",
        serviceHours: "Tuesday – Saturday · 5:30 PM – 10:00 PM",
        sections: [
          {
            id: "night-starters",
            title: "Small Plates & Raw Bar",
            subtitle: "To begin the evening",
            items: [
              {
                name: "Half-Dozen Coastal Oysters",
                price: "$26",
                description:
                  "Champagne mignonette, grated fresh horseradish, and charred lemon.",
                note: "GF",
              },
              {
                name: "Beef Tartare & Smoked Marrow",
                price: "$24",
                description:
                  "Hand-cut prime tenderloin, caperberries, cured egg yolk, and grilled sourdough.",
              },
              {
                name: "Warm Country Bread & Cultured Butter",
                price: "$11",
                description:
                  "House-fermented hearth loaf served with whipped sea-salt butter and olive oil.",
                note: "V",
              },
              {
                name: "Seared Diver Scallops",
                price: "$28",
                description:
                  "Cauliflower silk, brown butter hazelnut crumble, and Meyer lemon.",
                note: "GF",
              },
            ],
          },
          {
            id: "night-mains",
            title: "Hearth Mains & Handmade Pasta",
            subtitle: "Centerpieces from the wood fire",
            items: [
              {
                name: "Wood-Roasted Duck Breast",
                price: "$44",
                description:
                  "Sour cherry gastrique, charred salsify, turnip greens, and thyme jus.",
                note: "GF",
              },
              {
                name: "Hearth-Seared Sea Bass",
                price: "$42",
                description:
                  "Sweet fennel pollen, saffron shellfish fumet, and spring herb oil.",
                note: "GF",
              },
              {
                name: "Dry-Aged Prime Ribeye for Two",
                price: "$118",
                description:
                  "Roasted bone marrow, sauce béarnaise, and crispy smashed fingerlings.",
                note: "GF",
              },
              {
                name: "Black Truffle Agnolotti",
                price: "$36",
                description:
                  "Whipped ricotta pasta pillows glazed in roasted chicken jus and shaved truffle.",
              },
            ],
          },
          {
            id: "night-desserts",
            title: "Desserts & Digestifs",
            subtitle: "Sweet finishes",
            items: [
              {
                name: "Dark Chocolate Soufflé Tart",
                price: "$16",
                description:
                  "70% Valrhona ganache, salted caramel, and espresso crème anglaise.",
                note: "V",
              },
              {
                name: "Burnt Honey Mille-Feuille",
                price: "$15",
                description:
                  "Crisp puff pastry layered with vanilla bean diplomat cream.",
                note: "V",
              },
              {
                name: "Smoked Fig Negroni",
                price: "$19",
                description:
                  "Botanical gin, sweet vermouth, and house-roasted fig bitters over clear ice.",
              },
              {
                name: "Aged Armagnac & Amaro Flight",
                price: "$24",
                description:
                  "Curated trio of cellar digestifs poured with candied orange peel.",
              },
            ],
          },
        ],
      },
    ] satisfies Template1MenuPeriod[],
  },
  reservePage: {
    heroImage: {
      src: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1800&q=85",
      alt: "Warmly lit restaurant dining room ready for evening service",
    },
    photos: [
      {
        title: "Main Dining Room",
        caption: "High ceilings, linen-draped tables, and warm brass sconces.",
        src: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=85",
        alt: "Main dining room tables set with glassware",
      },
      {
        title: "Candlelit Private Salon",
        caption: "Intimate seating for milestone dinners and group celebrations.",
        src: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=85",
        alt: "Private dining table set with candles",
      },
      {
        title: "The Aperitif Bar",
        caption: "Walk-in friendly counter serving craft cocktails and raw bar plates.",
        src: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1200&q=85",
        alt: "Craft cocktail poured over clear ice at the bar",
      },
      {
        title: "Hearth & Kitchen",
        caption: "Front-row views of our wood oven and seasonal tasting prep.",
        src: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=85",
        alt: "Plated dish prepared in the kitchen",
      },
      {
        title: "Morning Bakery Counter",
        caption: "Freshly laminated croissants, tarts, and hearth loaves each dawn.",
        src: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85",
        alt: "Artisan pastries arranged on wooden boards",
      },
      {
        title: "Sunlit Brunch Table",
        caption: "Midday plates, seasonal greens, and warm sourdough service.",
        src: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=1200&q=85",
        alt: "Brunch dishes plated on stoneware",
      },
      {
        title: "Wood-Fired Evening Plates",
        caption: "Dry-aged cuts, coastal seafood, and herb-infused reductions.",
        src: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=85",
        alt: "Wood-roasted dinner plate with jus",
      },
      {
        title: "The Wine Cellar",
        caption: "Small-grower vintages curated to complement every course.",
        src: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1200&q=85",
        alt: "Red wine poured into crystal glasses",
      },
    ],
    video: {
      title: "Inside Evening Service",
      caption:
        "Experience the rhythm of our dining room—from glowing hearth flames to final cellar pours.",
      src: "https://assets.mixkit.co/videos/32457/32457-720.mp4",
      poster:
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=85",
    },
    reviews: [
      {
        id: "review-1",
        author: "Elena M.",
        occasion: "Anniversary Dinner",
        date: "November 2026",
        rating: 5,
        quote:
          "Effortless hospitality from the moment we stepped inside. The duck breast and cellar pairing made our anniversary unforgettable.",
      },
      {
        id: "review-2",
        author: "Marcus T.",
        occasion: "Sunday Brunch",
        date: "October 2026",
        rating: 5,
        quote:
          "Warm morning light, flaky laminated pastry straight from the oven, and attentive pacing without ever feeling rushed.",
      },
      {
        id: "review-3",
        author: "Claire & Julian R.",
        occasion: "Chef's Counter",
        date: "October 2026",
        rating: 5,
        quote:
          "Sitting at the counter watching the hearth kitchen in motion is the best seat in the house. Every plate felt thoughtful and unpretentious.",
      },
      {
        id: "review-4",
        author: "Devon K.",
        occasion: "Private Tasting",
        date: "September 2026",
        rating: 5,
        quote:
          "Reserved for a group of eight and the team tailored the entire evening around seasonal seafood and incredible cocktails.",
      },
      {
        id: "review-5",
        author: "Nadia & Tomas V.",
        occasion: "Date Night",
        date: "September 2026",
        rating: 5,
        quote:
          "The candlelit corners feel intimate even on a lively Friday night. Do not skip the chanterelle tagliatelle or the smoked fig negroni.",
      },
      {
        id: "review-6",
        author: "Hannah L.",
        occasion: "Garden Courtyard",
        date: "August 2026",
        rating: 5,
        quote:
          "Our favorite spot in town for unhurried lunch meetings—bright atmosphere, crisp service, and bread you dream about days later.",
      },
      {
        id: "review-7",
        author: "Samuel P.",
        occasion: "Bar & Lounge",
        date: "August 2026",
        rating: 5,
        quote:
          "Walked up to the bar for oysters and a glass of Burgundy, ended up staying for the ribeye. Warm, knowledgeable staff throughout.",
      },
      {
        id: "review-8",
        author: "Priya S.",
        occasion: "Family Celebration",
        date: "July 2026",
        rating: 5,
        quote:
          "Every detail—from accommodating dietary requests to bringing out a warm honey mille-feuille with candles—was handled with care.",
      },
    ],
    timeSlots: [
      "5:30 PM",
      "6:00 PM",
      "6:30 PM",
      "7:00 PM",
      "7:30 PM",
      "8:00 PM",
      "8:30 PM",
      "9:00 PM",
    ],
    partySizes: [
      "1 Guest",
      "2 Guests",
      "3 Guests",
      "4 Guests",
      "5 Guests",
      "6 Guests",
      "8 Guests",
      "10 Guests",
    ],
    seatingAreas: [
      "Main Dining Room",
      "Garden Courtyard",
      "Chef's Counter",
      "Bar & Lounge",
    ],
  },
  footer: {
    tagline:
      "Seasonal hearth cooking, morning viennoiserie, and thoughtful hospitality.",
    hours: [
      { label: "Bakery & Brunch", value: "Daily, 8:00 AM – 2:00 PM" },
      { label: "Dinner", value: "Tue – Sat, 5:30 PM – 10:00 PM" },
      { label: "Bar & Lounge", value: "Tue – Sat, 5:00 PM – 11:00 PM" },
    ],
    location: {
      addressLine1: "124 Market Street",
      addressLine2: "Downtown District, Suite 100",
      phone: "(555) 234-5678",
      email: "reservations@brandname.example",
    },
    links: [
      { label: "Home", href: "/templates/template1" },
      { label: "Menu", href: "/templates/template1/menu" },
      { label: "Signature Dishes", href: "/templates/template1#signatures" },
      { label: "Private Events", href: "/templates/template1#private-events" },
      { label: "Reserve Now", href: "/templates/template1/reserve" },
      { label: "Gallery", href: "/templates/template1#gallery" },
    ],
    copyright: "© 2026 Brand's Name. All rights reserved.",
  },
} as const;
