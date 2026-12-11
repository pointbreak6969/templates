import type { Metadata } from "next";
import { Instrument_Sans, Newsreader } from "next/font/google";
import "@/templates/template2/theme.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-template2-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const newsreader = Newsreader({
  variable: "--font-template2-display",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Casa Demo · Charcoal grill in Lisbon",
  description: "Meat, fish and vegetables over oak charcoal. Book online.",
};

export default function Template2Layout({
  children,
}: LayoutProps<"/templates/template2">) {
  return (
    <div
      className={`${instrumentSans.className} ${instrumentSans.variable} ${newsreader.variable} template2-root w-full bg-[#f7f4ee] text-[#1f1b16] antialiased`}
    >
      {children}
    </div>
  );
}
