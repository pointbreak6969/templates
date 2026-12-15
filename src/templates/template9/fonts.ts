import { Merriweather, Playfair_Display } from "next/font/google";

/** Foodee editorial serif display face (hero title, headings, italic logo). */
export const template9Serif = Playfair_Display({
  variable: "--font-template9-serif",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

/** Foodee editorial body face (paragraphs, quotes, form controls). */
export const template9Body = Merriweather({
  variable: "--font-template9-body",
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  style: ["normal", "italic"],
});

/** Class that activates both CSS font variables on the template root. */
export const template9FontClassName = `${template9Serif.variable} ${template9Body.variable}`;

/** Root style shared by the /templates/template9 layout and portal sheets. */
export const template9RootStyle = {
  fontFamily: "var(--font-template9-body), Georgia, serif",
} as const;
