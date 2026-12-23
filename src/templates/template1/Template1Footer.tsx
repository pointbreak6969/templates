import {
  RestaurantFooter,
  type RestaurantFooterTheme,
} from "@/shared/RestaurantFooter";
import type { Template1ChromeData } from "./data";

const TEMPLATE1_FOOTER_THEME: RestaurantFooterTheme = {
  rootClassName: "border-t border-neutral-900/10 bg-[#f8f6f2] text-neutral-900",
  brandClassName: "font-medium tracking-[-0.02em] text-neutral-950",
  brandStyle: { fontFamily: "var(--font-template1-serif), Georgia, serif" },
  eyebrowClassName: "text-[#3f5973]",
  taglineClassName: "text-neutral-600",
  headingClassName: "text-[#3f5973]",
  linkClassName: "text-neutral-800 hover:text-[#3f5973]",
  mutedTextClassName: "text-neutral-600",
  strongTextClassName: "text-neutral-950",
  accentTextClassName: "text-[#3f5973]",
  separatorClassName: "bg-neutral-900/10 border-neutral-900/10",
  ctaBoxClassName:
    "rounded-[2rem] border border-white/10 bg-[#111418] text-white shadow-[0_28px_70px_-34px_rgba(17,20,24,0.45)]",
  ctaHeadingClassName: "font-normal tracking-[-0.02em] text-white",
  ctaHeadingStyle: { fontFamily: "var(--font-template1-serif), Georgia, serif" },
  ctaDescriptionClassName: "text-[#f5f2ec]/75",
  ctaButtonClassName:
    "rounded-full border-0 bg-[#8bb1d4] text-[#111418] shadow-none hover:bg-white hover:text-[#111418]",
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
