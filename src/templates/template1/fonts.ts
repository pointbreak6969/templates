import { Cormorant_Garamond } from "next/font/google";

/**
 * Shared font declaration for template1. Imported by both the
 * `/templates/template1` layout and the tenant `site.ts` shell so the
 * rendered CSS variable stays identical in both entry points.
 */
export const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-template1-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
