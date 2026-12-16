import {
  RestaurantFooter,
  type RestaurantFooterTheme,
} from "@/shared/RestaurantFooter";
import type { Template8ChromeData } from "./data";

const TEMPLATE8_FOOTER_THEME: RestaurantFooterTheme = {
  rootClassName: "border-t border-white/10 bg-[#1c1a18] text-white",
  brandClassName: "t8-serif font-bold text-white",
  eyebrowClassName: "text-[#d6ad86]",
  taglineClassName: "text-[#bdb8b2]",
  headingClassName: "t8-serif font-bold text-white",
  linkClassName: "text-[#d0cbc5] hover:text-[#d6ad86]",
  mutedTextClassName: "text-[#bdb8b2]",
  strongTextClassName: "text-white",
  accentTextClassName: "text-[#d6ad86]",
  separatorClassName: "bg-white/12 border-white/12",
  ctaBoxClassName: "rounded-none border border-[#d6ad86]/30 bg-[#24211e]",
  ctaHeadingClassName: "t8-serif font-bold text-white",
  ctaDescriptionClassName: "text-[#d0cbc5]",
  ctaButtonClassName:
    "t8-sans rounded-none border-0 bg-[#d6ad86] text-[#1c1a18] shadow-none hover:bg-[#ffb830]",
  bottomTextClassName: "text-[#bdb8b2]",
  bottomLinkClassName: "text-[#d0cbc5] hover:text-[#d6ad86]",
};

interface Template8FooterProps {
  data: Template8ChromeData;
}

export function Template8Footer({ data }: Template8FooterProps) {
  return (
    <RestaurantFooter
      data={data.restaurantFooter}
      theme={TEMPLATE8_FOOTER_THEME}
    />
  );
}
