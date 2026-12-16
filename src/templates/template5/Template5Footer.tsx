import {
  RestaurantFooter,
  type RestaurantFooterTheme,
} from "@/shared/RestaurantFooter";
import type { Template5ChromeData } from "./data";

const TEMPLATE5_FOOTER_THEME: RestaurantFooterTheme = {
  rootClassName: "border-t border-white/10 bg-[#16161a] text-white",
  brandClassName: "t5-heading font-bold text-white",
  eyebrowClassName: "text-[#ff8547]",
  taglineClassName: "text-[#b4bac4]",
  headingClassName: "t5-heading text-white",
  linkClassName: "text-[#c3c8d1] hover:text-[#ff8547]",
  mutedTextClassName: "text-[#b4bac4]",
  strongTextClassName: "text-white",
  accentTextClassName: "text-[#ff8547]",
  separatorClassName: "bg-white/12 border-white/12",
  ctaBoxClassName: "rounded-[6px] border border-white/12 bg-[#202026]",
  ctaHeadingClassName: "t5-heading font-semibold text-white",
  ctaDescriptionClassName: "text-[#c3c8d1]",
  ctaButtonClassName:
    "rounded-[4px] border-0 bg-[#d94800] text-white shadow-none hover:bg-[#b83d00]",
  bottomTextClassName: "text-[#b4bac4]",
  bottomLinkClassName: "text-[#c3c8d1] hover:text-[#ff8547]",
};

interface Template5FooterProps {
  data: Template5ChromeData;
}

export function Template5Footer({ data }: Template5FooterProps) {
  return (
    <RestaurantFooter
      data={data.restaurantFooter}
      theme={TEMPLATE5_FOOTER_THEME}
    />
  );
}
