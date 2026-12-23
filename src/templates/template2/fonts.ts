import { DM_Sans, Fraunces } from "next/font/google";

/** Shared font declarations so both the template layout and its tenant Shell use identical typography. */
export const dmSans = DM_Sans({
  variable: "--font-template2-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal"],
});

export const fraunces = Fraunces({
  variable: "--font-template2-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal"],
});

/** Class string applied by both the template layout and the tenant Shell. */
export const template2FontClassName = `${dmSans.className} ${dmSans.variable} ${fraunces.variable}`;
