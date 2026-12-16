import {
  RestaurantFooter,
  type RestaurantFooterTheme,
} from "@/shared/RestaurantFooter";
import type { Template10ChromeData } from "./data";

const TEMPLATE10_FOOTER_THEME: RestaurantFooterTheme = {
  rootClassName: "border-t border-[#eae4d7]/12 bg-[#1f1b18] text-[#eae4d7]",
  brandClassName: "t10-serif font-normal tracking-wide text-[#f2efe7]",
  eyebrowClassName: "text-[#c5bdb1]",
  taglineClassName: "text-[#c5bdb1]",
  headingClassName: "tracking-[0.2em] text-[#c5bdb1]",
  linkClassName: "text-[#eae4d7]/90 hover:text-white",
  mutedTextClassName: "text-[#c5bdb1]",
  strongTextClassName: "text-[#f2efe7]",
  accentTextClassName: "text-[#eae4d7]",
  separatorClassName: "bg-[#eae4d7]/12 border-[#eae4d7]/12",
  ctaBoxClassName: "rounded-none border border-[#eae4d7]/18 bg-[#28231f]",
  ctaHeadingClassName: "t10-serif font-normal text-[#f2efe7]",
  ctaDescriptionClassName: "text-[#c5bdb1]",
  ctaButtonClassName:
    "rounded-none border-0 bg-[#f2efe7] text-[#1f1b18] shadow-none hover:bg-[#e2dccf]",
  bottomTextClassName: "text-[#c5bdb1]",
  bottomLinkClassName: "text-[#eae4d7]/90 hover:text-white",
};

interface Template10FooterProps {
  data: Template10ChromeData;
}

export function Template10Footer({ data }: Template10FooterProps) {
  return (
    <RestaurantFooter
      data={data.restaurantFooter}
      theme={TEMPLATE10_FOOTER_THEME}
    />
  );
}
