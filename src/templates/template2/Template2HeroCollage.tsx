import Link from "next/link";
import { ArrowUpRight, UtensilsCrossed } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Template2HeroDish } from "./data";

interface Template2HeroCollageProps {
  heroImage?: {
    src: string;
    alt: string;
  } | null;
  dishes: Template2HeroDish[];
  menuHref?: string | null;
  previewHeading?: string;
}

/**
 * Framed dining-room photograph paired with a grounded menu preview card
 * listing today's featured dishes.
 */
export function Template2HeroCollage({
  heroImage,
  dishes,
  menuHref,
  previewHeading = "Our menu",
}: Template2HeroCollageProps) {
  const leadImage = heroImage?.src
    ? heroImage
    : dishes[0]
      ? { src: dishes[0].imageUrl, alt: dishes[0].alt }
      : null;

  const previewDishes = dishes.slice(0, 3);

  return (
    <div className="flex flex-col gap-4">
      {leadImage && (
        <div
          data-t2-hero-media
          className="t2-card-elevated rounded-[16px] p-2"
        >
          <div className="aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[var(--t2-raised)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={leadImage.src}
              alt={leadImage.alt}
              fetchPriority="high"
              decoding="async"
              className="block size-full object-cover"
            />
          </div>
        </div>
      )}

      {previewDishes.length > 0 && (
        <Card
          data-t2-hero-preview
          className="t2-card gap-0 rounded-[16px] p-4 ring-0"
        >
          <div className="flex items-center justify-between border-b border-[var(--t2-border-subtle)] pb-3">
            <span className="text-sm font-medium text-[var(--t2-ink-secondary)]">
              {previewHeading}
            </span>
            {menuHref && (
              <Link
                href={menuHref}
                className="t2-press group inline-flex items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-sm font-medium text-[var(--t2-primary)] hover:text-[var(--t2-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              >
                <span>See all dishes</span>
                <ArrowUpRight className="size-3.5 stroke-[1.5] transition-transform duration-150 ease-[var(--t2-ease)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            )}
          </div>

          <div
            className={`mt-3 grid grid-cols-1 gap-3 ${
              previewDishes.length === 1
                ? "sm:grid-cols-1"
                : previewDishes.length === 2
                  ? "sm:grid-cols-2"
                  : "sm:grid-cols-3"
            }`}
          >
            {previewDishes.map((dish) => {
              const content = (
                <>
                  <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-[var(--t2-raised)]">
                    {dish.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={dish.imageUrl}
                        alt={dish.alt}
                        decoding="async"
                        className="t2-media-zoom block size-full object-cover"
                      />
                    ) : (
                      <UtensilsCrossed className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[15px] leading-[1.3] font-medium text-[var(--t2-ink)]">
                      {dish.name}
                    </p>
                    {dish.price && (
                      <p className="mt-0.5 text-sm text-[var(--t2-ink-secondary)] tabular-nums">
                        {dish.price}
                      </p>
                    )}
                  </div>
                </>
              );

              if (menuHref) {
                return (
                  <Link
                    key={dish.id}
                    data-t2-hero-chip
                    href={menuHref}
                    className="group t2-press flex items-center gap-3 rounded-[12px] border border-transparent bg-[var(--t2-bg)] p-2 hover:border-[var(--t2-border-subtle)] hover:bg-[var(--t2-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                  >
                    {content}
                  </Link>
                );
              }

              return (
                <div
                  key={dish.id}
                  data-t2-hero-chip
                  className="flex items-center gap-3 rounded-[12px] bg-[var(--t2-bg)] p-2"
                >
                  {content}
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
