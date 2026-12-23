import {
  RestaurantFooter,
  type RestaurantFooterTheme,
} from "@/shared/RestaurantFooter";
import type { Template2ChromeData } from "./data";

const TEMPLATE2_FOOTER_THEME: RestaurantFooterTheme = {
  rootClassName:
    "border-t border-[var(--t2-border-subtle)] bg-[var(--t2-surface)] text-[var(--t2-ink)]",
  brandClassName: "template2-display font-normal tracking-[-0.02em] text-[var(--t2-ink)]",
  eyebrowClassName: "text-[var(--t2-ink-soft)]",
  eyebrowTypographyClassName: "text-sm font-normal tracking-[0.005em]",
  taglineClassName: "text-[var(--t2-ink-soft)]",
  headingClassName: "text-[var(--t2-primary)]",
  headingTypographyClassName: "text-sm font-medium tracking-[0.005em]",
  linkClassName:
    "t2-press text-[var(--t2-ink)] hover:text-[var(--t2-primary)]",
  mutedTextClassName: "text-[var(--t2-ink-soft)]",
  strongTextClassName: "text-[var(--t2-ink)]",
  accentTextClassName: "text-[var(--t2-primary)]",
  separatorClassName: "bg-[var(--t2-border-subtle)] border-[var(--t2-border-subtle)]",
  ctaBoxClassName:
    "rounded-[16px] border border-[var(--t2-border-subtle)] bg-[var(--t2-bg)]",
  ctaHeadingClassName: "template2-display font-normal tracking-[-0.02em] text-[var(--t2-ink)]",
  ctaDescriptionClassName: "text-[var(--t2-ink-soft)]",
  ctaButtonClassName:
    "t2-btn-primary rounded-[8px] border-0 bg-[var(--t2-primary)] text-[var(--t2-primary-fg)] shadow-none",
  ctaButtonTypographyClassName: "text-[15px] font-medium tracking-[-0.005em]",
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
