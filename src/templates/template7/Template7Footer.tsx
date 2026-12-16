import {
  RestaurantFooter,
  type RestaurantFooterTheme,
} from "@/shared/RestaurantFooter";
import type { Template7ChromeData } from "./data";

const TEMPLATE7_FOOTER_THEME: RestaurantFooterTheme = {
  rootClassName: "border-t border-[#e9e2d6] bg-[#FFFCF8] text-[#050709]",
  brandClassName: "t7-script font-bold text-[#050709]",
  eyebrowClassName: "text-[#8a6328]",
  taglineClassName: "text-[#5c544a]",
  headingClassName: "t7-body font-bold text-[#050709]",
  linkClassName: "text-[#3f3932] hover:text-[#8a6328]",
  mutedTextClassName: "text-[#5c544a]",
  strongTextClassName: "text-[#050709]",
  accentTextClassName: "text-[#8a6328]",
  separatorClassName: "bg-[#e9e2d6] border-[#e9e2d6]",
  ctaBoxClassName: "rounded-2xl border border-[#e3d7c3] bg-[#f6efe4]",
  ctaHeadingClassName: "t7-script font-bold text-[#050709]",
  ctaDescriptionClassName: "text-[#5c544a]",
  ctaButtonClassName:
    "rounded-full border-0 bg-[#d4a762] text-[#050709] shadow-none hover:bg-[#c5964f]",
  bottomTextClassName: "text-[#5c544a]",
  bottomLinkClassName: "text-[#3f3932] hover:text-[#8a6328]",
};

interface Template7FooterProps {
  data: Template7ChromeData;
}

export function Template7Footer({ data }: Template7FooterProps) {
  return (
    <RestaurantFooter
      data={data.restaurantFooter}
      theme={TEMPLATE7_FOOTER_THEME}
    />
  );
}
