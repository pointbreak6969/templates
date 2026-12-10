import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-template1-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Casa Demo · Charcoal grill in Lisbon",
  description: "Meat, fish and vegetables over oak charcoal. Book online.",
};

export default function Template1Layout({
  children,
}: LayoutProps<"/templates/template1">) {
  return (
    <div className={`${cormorantGaramond.variable} w-full`}>{children}</div>
  );
}
