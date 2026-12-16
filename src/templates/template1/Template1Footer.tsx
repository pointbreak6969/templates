import {
  RestaurantFooter,
  type RestaurantFooterTheme,
} from "@/shared/RestaurantFooter";
import type { Template1ChromeData } from "./data";

const TEMPLATE1_FOOTER_THEME: RestaurantFooterTheme = {
  rootClassName: "border-t border-neutral-900/10 bg-white text-neutral-900",
  brandClassName: "font-medium text-neutral-900",
  brandStyle: { fontFamily: "var(--font-template1-serif), Georgia, serif" },
  eyebrowClassName: "text-[#3f5973]",
  taglineClassName: "text-neutral-600",
  headingClassName: "text-[#3f5973]",
  linkClassName: "text-neutral-800 hover:text-[#3f5973]",
  mutedTextClassName: "text-neutral-600",
  strongTextClassName: "text-neutral-900",
  accentTextClassName: "text-[#3f5973]",
  separatorClassName: "bg-neutral-900/10 border-neutral-900/10",
  ctaBoxClassName: "rounded-2xl border border-neutral-900/10 bg-neutral-50",
  ctaHeadingClassName: "font-medium text-neutral-900",
  ctaHeadingStyle: { fontFamily: "var(--font-template1-serif), Georgia, serif" },
  ctaDescriptionClassName: "text-neutral-600",
  ctaButtonClassName:
    "rounded-full border-0 bg-[#3f5973] text-white shadow-none hover:bg-[#31465b]",
  bottomTextClassName: "text-neutral-600",
  bottomLinkClassName: "text-neutral-700 hover:text-[#3f5973]",
};

interface Template1FooterProps {
  data: Template1ChromeData;
}

export function Template1Footer({ data }: Template1FooterProps) {
  return (
    <RestaurantFooter
      data={data.restaurantFooter}
      theme={TEMPLATE1_FOOTER_THEME}
    />
  );
}
