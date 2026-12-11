import type { Metadata } from "next";
import { Rubik } from "next/font/google";

const rubik = Rubik({
  variable: "--font-template2-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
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
      className={`${rubik.className} ${rubik.variable} w-full bg-[#F7F0ED] text-[#30262D]`}
    >
      {children}
    </div>
  );
}
