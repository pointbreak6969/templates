import {
  RestaurantFooter,
  type RestaurantFooterTheme,
} from "@/shared/RestaurantFooter";
import type { Template3ChromeData } from "./data";

const TEMPLATE3_FOOTER_THEME: RestaurantFooterTheme = {
  rootClassName:
    "border-t border-[#183D32]/15 bg-[#183D32] text-[#F4EBDD]",
  brandClassName: "font-medium text-[#F4EBDD]",
  brandStyle: { fontFamily: "var(--font-template3-serif), Georgia, serif" },
  eyebrowClassName: "text-[#D8B673]",
  taglineClassName: "text-[#F4EBDD]/85",
  headingClassName: "text-[#D8B673]",
  linkClassName: "text-[#F4EBDD]/90 hover:text-[#D8B673]",
  mutedTextClassName: "text-[#F4EBDD]/80",
  strongTextClassName: "text-[#F4EBDD]",
  accentTextClassName: "text-[#D8B673]",
  separatorClassName: "bg-[#F4EBDD]/15 border-[#F4EBDD]/15",
  ctaBoxClassName:
    "rounded-2xl border border-[#C6A15B]/30 bg-[#133229]",
  ctaHeadingClassName: "font-medium text-[#F4EBDD]",
  ctaHeadingStyle: { fontFamily: "var(--font-template3-serif), Georgia, serif" },
  ctaDescriptionClassName: "text-[#F4EBDD]/85",
  ctaButtonClassName:
    "rounded-full border-0 bg-[#C6A15B] text-[#183D32] shadow-none hover:bg-[#d6b26d]",
  bottomTextClassName: "text-[#F4EBDD]/75",
  bottomLinkClassName: "text-[#F4EBDD]/85 hover:text-[#D8B673]",
};

interface Template3FooterProps {
  data: Template3ChromeData;
}

export function Template3Footer({ data }: Template3FooterProps) {
  return (
    <RestaurantFooter
      data={data.restaurantFooter}
      theme={TEMPLATE3_FOOTER_THEME}
    />
  );
}
