import { Josefin_Sans, Poppins } from "next/font/google";

export const template5Heading = Josefin_Sans({
  variable: "--font-template5-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const template5Body = Poppins({
  variable: "--font-template5-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

/** Class that activates both CSS font variables on the template root. */
export const template5FontClassName = `${template5Heading.variable} ${template5Body.variable}`;

/** Root wrapper shared by the /templates/template5 layout and the tenant Shell. */
export const template5RootStyle = {
  fontFamily: "var(--font-template5-body), sans-serif",
} as const;
