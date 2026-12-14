import { Courgette, Montserrat, Poppins } from "next/font/google";

export const template6Display = Poppins({
  variable: "--font-template6-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

export const template6Script = Courgette({
  variable: "--font-template6-script",
  subsets: ["latin"],
  weight: ["400"],
});

export const template6Body = Montserrat({
  variable: "--font-template6-body",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

/** Class that activates all three CSS font variables on the template root. */
export const template6FontClassName = `${template6Display.variable} ${template6Script.variable} ${template6Body.variable}`;

/** Root wrapper shared by the /templates/template6 layout and the tenant Shell. */
export const template6RootStyle = {
  fontFamily: "var(--font-template6-body), sans-serif",
} as const;
