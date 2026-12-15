import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

/** Editorial high-contrast serif for Template 10 display titles and wordmark. */
export const template10Serif = Cormorant_Garamond({
  variable: "--font-template10-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

/** Crisp geometric sans for tracked eyebrows, micro-buttons, and body text. */
export const template10Sans = Plus_Jakarta_Sans({
  variable: "--font-template10-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

/** Class that activates both CSS font variables on the template root. */
export const template10FontClassName = `${template10Serif.variable} ${template10Sans.variable}`;

/** Root style shared by /templates/template10 layout and portal sheets. */
export const template10RootStyle = {
  fontFamily: "var(--font-template10-sans), system-ui, sans-serif",
} as const;
