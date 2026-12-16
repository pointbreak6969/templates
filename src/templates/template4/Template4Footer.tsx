import {
  RestaurantFooter,
  type RestaurantFooterTheme,
} from "@/shared/RestaurantFooter";
import type { Template4ChromeData } from "./data";

const TEMPLATE4_FOOTER_THEME: RestaurantFooterTheme = {
  rootClassName: "border-t border-white/10 bg-[#1a1a1a] text-white",
  brandClassName: "font-bold tracking-wider text-white uppercase",
  eyebrowClassName: "text-[#ff757c]",
  taglineClassName: "text-white/75",
  headingClassName: "font-bold text-[#ff757c]",
  linkClassName: "text-white/85 hover:text-[#ff757c]",
  mutedTextClassName: "text-white/75",
  strongTextClassName: "text-white",
  accentTextClassName: "text-[#ff757c]",
  separatorClassName: "bg-white/12 border-white/12",
  ctaBoxClassName: "rounded-[4px] border border-white/12 bg-[#232323]",
  ctaHeadingClassName: "font-bold text-white",
  ctaHeadingStyle: {
    fontFamily: "var(--font-template4-script), cursive",
  },
  ctaDescriptionClassName: "text-white/80",
  ctaButtonClassName:
    "rounded-[3px] border-0 bg-[#d3222b] text-white shadow-none hover:bg-[#b81b23]",
  bottomTextClassName: "text-white/75",
  bottomLinkClassName: "text-white/85 hover:text-[#ff757c]",
};

interface Template4FooterProps {
  data: Template4ChromeData;
}

export function Template4Footer({ data }: Template4FooterProps) {
  return (
    <RestaurantFooter
      data={data.restaurantFooter}
      theme={TEMPLATE4_FOOTER_THEME}
    />
  );
}
