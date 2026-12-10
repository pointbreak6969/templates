import { Cormorant_Garamond } from "next/font/google";

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-template1-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function Template1Layout({
  children,
}: LayoutProps<"/templates/template1">) {
  return <div className={`${cormorantGaramond.variable} w-full`}>{children}</div>;
}
