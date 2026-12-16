import {
  RestaurantFooter,
  type RestaurantFooterTheme,
} from "@/shared/RestaurantFooter";
import type { Template2ChromeData } from "./data";

const TEMPLATE2_FOOTER_THEME: RestaurantFooterTheme = {
  rootClassName:
    "border-t border-[#30262D]/12 bg-[#FCF9F7] text-[#30262D]",
  brandClassName: "template2-display font-normal text-[#30262D]",
  eyebrowClassName: "text-[#68485C]",
  taglineClassName: "text-[#68485C]",
  headingClassName: "text-[#513449]",
  linkClassName:
    "text-[#30262D] ease-[var(--t2-ease)] hover:text-[#513449]",
  mutedTextClassName: "text-[#68485C]",
  strongTextClassName: "text-[#30262D]",
  accentTextClassName: "text-[#513449]",
  separatorClassName: "bg-[#30262D]/10 border-[#30262D]/10",
  ctaBoxClassName:
    "rounded-xl border border-[#30262D]/12 bg-[#F7F0ED]",
  ctaHeadingClassName: "template2-display font-normal text-[#30262D]",
  ctaDescriptionClassName: "text-[#68485C]",
  ctaButtonClassName:
    "rounded-lg border-0 bg-[#513449] text-[#FCF9F7] shadow-none hover:bg-[#3e2738]",
  bottomTextClassName: "text-[#68485C]",
  bottomLinkClassName:
    "text-[#513449] ease-[var(--t2-ease)] hover:text-[#30262D]",
};

interface Template2FooterProps {
  data: Template2ChromeData;
}

export function Template2Footer({ data }: Template2FooterProps) {
  return (
    <RestaurantFooter
      data={data.restaurantFooter}
      theme={TEMPLATE2_FOOTER_THEME}
    />
  );
}
