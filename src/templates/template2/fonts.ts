import { Instrument_Sans, Newsreader } from "next/font/google";

/** Shared font declarations so both the template layout and its tenant Shell use identical typography. */
export const instrumentSans = Instrument_Sans({
  variable: "--font-template2-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const newsreader = Newsreader({
  variable: "--font-template2-display",
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
});

/** Class string applied by both the template layout and the tenant Shell. */
export const template2FontClassName = `${instrumentSans.className} ${instrumentSans.variable} ${newsreader.variable}`;
