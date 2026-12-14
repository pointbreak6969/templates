import { Cormorant_Garamond } from "next/font/google";

/**
 * Template 3 display serif. Shared by the /templates/template3 route layout and
 * the tenant-facing `template3Site.Shell` so both render identical typography.
 */
export const template3Serif = Cormorant_Garamond({
  variable: "--font-template3-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
