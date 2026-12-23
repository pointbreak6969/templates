import {
  RestaurantFooter,
  type RestaurantFooterTheme,
} from "@/shared/RestaurantFooter";
import type { Template2ChromeData } from "./data";

const TEMPLATE2_FOOTER_THEME: RestaurantFooterTheme = {
  rootClassName:
    "border-t border-[var(--t2-border-subtle)] bg-[var(--t2-surface)] text-[var(--t2-ink)]",
  brandClassName:
    "template2-display font-medium tracking-[-0.02em] text-[var(--t2-ink)]",
  eyebrowClassName: "text-[var(--t2-ink-secondary)]",
  eyebrowTypographyClassName: "text-sm font-normal tracking-[0.005em]",
  taglineClassName: "text-[var(--t2-ink-secondary)]",
  headingClassName: "text-[var(--t2-accent)]",
  headingTypographyClassName: "text-sm font-medium tracking-[0.005em]",
  linkClassName:
    "t2-press text-[var(--t2-ink)] hover:text-[var(--t2-accent)]",
  mutedTextClassName: "text-[var(--t2-ink-secondary)]",
  strongTextClassName: "text-[var(--t2-ink)]",
  accentTextClassName: "text-[var(--t2-accent)]",
  separatorClassName:
    "bg-[var(--t2-border-subtle)] border-[var(--t2-border-subtle)]",
  ctaBoxClassName:
    "border-t border-[var(--t2-border-subtle)] bg-transparent px-0 sm:px-0 lg:px-0",
  ctaHeadingClassName:
    "template2-display font-medium tracking-[-0.02em] text-[var(--t2-ink)]",
  ctaDescriptionClassName: "text-[var(--t2-ink-secondary)]",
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
