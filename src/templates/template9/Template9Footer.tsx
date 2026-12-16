import {
  RestaurantFooter,
  type RestaurantFooterTheme,
} from "@/shared/RestaurantFooter";
import type { Template9ChromeData } from "./data";

const TEMPLATE9_FOOTER_THEME: RestaurantFooterTheme = {
  rootClassName: "border-t border-white/10 bg-[#141414] text-white",
  brandClassName: "t9-serif font-bold italic text-white",
  eyebrowClassName: "text-[#fb8538]",
  taglineClassName: "t9-body font-light text-white/75",
  headingClassName: "t9-body tracking-[0.16em] text-[#fb8538]",
  linkClassName: "t9-body text-white/85 hover:text-[#fb8538]",
  mutedTextClassName: "t9-body text-white/75",
  strongTextClassName: "text-white",
  accentTextClassName: "text-[#fb8538]",
  separatorClassName: "bg-white/12 border-white/12",
  ctaBoxClassName: "rounded-[6px] border border-[#fb6e14]/30 bg-[#1d1a17]",
  ctaHeadingClassName: "t9-serif font-bold italic text-white",
  ctaDescriptionClassName: "t9-body text-white/80",
  ctaButtonClassName:
    "rounded-[4px] border-0 bg-[#fb6e14] text-[#141414] shadow-none hover:bg-[#ff8538]",
  bottomTextClassName: "text-white/75",
  bottomLinkClassName: "text-white/85 hover:text-[#fb8538]",
};

interface Template9FooterProps {
  data: Template9ChromeData;
}

export function Template9Footer({ data }: Template9FooterProps) {
  return (
    <RestaurantFooter
      data={data.restaurantFooter}
      theme={TEMPLATE9_FOOTER_THEME}
    />
  );
}
