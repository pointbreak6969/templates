import { Open_Sans, Playball } from "next/font/google";

/** CaterServ's script display face (h1–h3 in the original template). */
export const template7Script = Playball({
  variable: "--font-template7-script",
  subsets: ["latin"],
  weight: ["400"],
});

/** CaterServ's body face (Open Sans). */
export const template7Body = Open_Sans({
  variable: "--font-template7-body",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

/** Class that activates both CSS font variables on the template root. */
export const template7FontClassName = `${template7Script.variable} ${template7Body.variable}`;

/** Root wrapper shared by the /templates/template7 layout and the tenant Shell. */
export const template7RootStyle = {
  fontFamily: "var(--font-template7-body), sans-serif",
} as const;
