import { Montserrat, Playfair_Display } from "next/font/google";

/** Buri editorial serif display face (headings & dish titles). */
export const template8Serif = Playfair_Display({
  variable: "--font-template8-serif",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

/** Buri sans-serif body face (body copy, navigation & buttons). */
export const template8Sans = Montserrat({
  variable: "--font-template8-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

/** Class that activates both CSS font variables on the template root. */
export const template8FontClassName = `${template8Serif.variable} ${template8Sans.variable}`;

/** Root style shared by the /templates/template8 layout and portal sheets. */
export const template8RootStyle = {
  fontFamily: "var(--font-template8-sans), sans-serif",
} as const;
