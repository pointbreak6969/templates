import type { Metadata } from "next";
import { Dancing_Script, Roboto } from "next/font/google";

const roboto = Roboto({
  variable: "--font-template4-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
});

const dancingScript = Dancing_Script({
  variable: "--font-template4-script",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Casa Demo · Taste.it Edition",
  description:
    "Meat, fish, and vegetables over oak charcoal. Book a table online.",
};

export default function Template4Layout({
  children,
}: LayoutProps<"/templates/template4">) {
  return (
    <div
      style={{ fontFamily: "var(--font-template4-sans), sans-serif" }}
      className={`${roboto.variable} ${dancingScript.variable} w-full bg-white text-[#666666] antialiased`}
    >
      {children}
    </div>
  );
}
