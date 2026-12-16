import {
  RestaurantFooter,
  type RestaurantFooterTheme,
} from "@/shared/RestaurantFooter";
import type { Template6ChromeData } from "./data";

const TEMPLATE6_FOOTER_THEME: RestaurantFooterTheme = {
  rootClassName: "border-t border-white/10 bg-[#222222] text-white",
  brandClassName: "t6-display font-medium tracking-[0.06em] text-white uppercase",
  eyebrowClassName: "text-[#f25c62]",
  taglineClassName: "text-[#b8b8b8]",
  headingClassName: "t6-display tracking-[0.14em] text-white",
  linkClassName: "text-[#d0d0d0] hover:text-[#f25c62]",
  mutedTextClassName: "text-[#b8b8b8]",
  strongTextClassName: "text-white",
  accentTextClassName: "text-[#f25c62]",
  separatorClassName: "bg-white/12 border-white/12",
  ctaBoxClassName: "rounded-[10px] border border-white/12 bg-[#181818]",
  ctaHeadingClassName: "t6-script font-normal text-white",
  ctaDescriptionClassName: "text-[#c4c4c4]",
  ctaButtonClassName:
    "t6-display rounded-[8px] border-0 bg-[#d61c22] text-white uppercase tracking-[0.08em] shadow-none hover:bg-[#b9161c]",
  bottomTextClassName: "text-[#b8b8b8]",
  bottomLinkClassName: "text-[#d0d0d0] hover:text-[#f25c62]",
};

interface Template6FooterProps {
  data: Template6ChromeData;
}

export function Template6Footer({ data }: Template6FooterProps) {
  return (
    <RestaurantFooter
      data={data.restaurantFooter}
      theme={TEMPLATE6_FOOTER_THEME}
    />
  );
}
