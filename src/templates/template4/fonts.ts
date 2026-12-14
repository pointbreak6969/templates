import { Dancing_Script, Roboto } from "next/font/google";

export const template4Sans = Roboto({
  variable: "--font-template4-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
});

export const template4Script = Dancing_Script({
  variable: "--font-template4-script",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/** Class that activates both CSS font variables on the template root. */
export const template4FontClassName = `${template4Sans.variable} ${template4Script.variable}`;

/** Root wrapper shared by the /templates/template4 layout and the tenant Shell. */
export const template4RootStyle = {
  fontFamily: "var(--font-template4-sans), sans-serif",
} as const;
