export interface ShowcaseThemeMeta {
  id: string;
  key: "template1" | "template2" | "template3" | "template4" | "template5";
  index: string;
  name: string;
  summary: string;
  demoPath: string;
}

export const SHOWCASE_THEMES: ShowcaseThemeMeta[] = [
  {
    id: "theme-editorial",
    key: "template1",
    index: "01",
    name: "Editorial",
    summary: "Crisp white canvas, classic serif headings, and measured spacing.",
    demoPath: "/templates/template1",
  },
  {
    id: "theme-warm",
    key: "template2",
    index: "02",
    name: "Warm",
    summary: "Soft rose-parchment tones, rounded cards, and plum accents.",
    demoPath: "/templates/template2",
  },
  {
    id: "theme-garden",
    key: "template3",
    index: "03",
    name: "Garden",
    summary: "Botanical forest green, warm cream paper, and brass hairline rules.",
    demoPath: "/templates/template3",
  },
  {
    id: "theme-vivid",
    key: "template4",
    index: "04",
    name: "Vivid",
    summary: "High-contrast crimson blocks, bold display type, and sharp grids.",
    demoPath: "/templates/template4",
  },
  {
    id: "theme-allfood",
    key: "template5",
    index: "05",
    name: "Bistro",
    summary: "Burnt-orange accents, Josefin Sans headings, mosaic menus, and dark charcoal footer.",
    demoPath: "/templates/template5",
  },
];
