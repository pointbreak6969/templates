import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-template3-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Casa Demo · Charcoal grill in Lisbon",
  description: "Meat, fish and vegetables over oak charcoal. Book online.",
};

export default function Template3Layout({
  children,
}: LayoutProps<"/templates/template3">) {
  return (
    <div
      className={`${cormorantGaramond.variable} w-full bg-[#F4EBDD] text-[#183D32]`}
    >
      {children}
    </div>
  );
}
