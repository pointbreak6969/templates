"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, UtensilsCrossed } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Template2HeroDish } from "./data";
import {
  Template2DishQuickView,
  type Template2QuickViewDish,
} from "./Template2DishQuickView";

interface Template2HeroCollageProps {
  heroImage?: {
    src: string;
    alt: string;
  } | null;
  dishes: Template2HeroDish[];
  menuHref?: string | null;
  reserveHref?: string | null;
  reserveLabel?: string;
  previewHeading?: string;
}

/**
 * Framed dining-room photograph paired with a grounded menu preview card
 * listing today's featured dishes with origin-anchored quick-view modals.
 */
export function Template2HeroCollage({
  heroImage,
  dishes,
  menuHref,
  reserveHref,
  reserveLabel,
  previewHeading = "Our menu",
}: Template2HeroCollageProps) {
  const [quickView, setQuickView] = useState<{
    dish: Template2QuickViewDish;
    originRect: DOMRect | null;
  } | null>(null);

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
            {previewDishes.map((dish) => (
              <button
                key={dish.id}
                type="button"
                data-t2-hero-chip
                aria-label={`Preview ${dish.name}`}
                onClick={(event) => {
                  setQuickView({
                    dish: {
                      id: dish.id,
                      name: dish.name,
                      description: dish.description,
                      price: dish.price,
                      imageUrl: dish.imageUrl,
                      tag: dish.tag,
                      badgeText: dish.badgeText,
                      categoryKey: dish.categoryKey,
                    },
                    originRect: event.currentTarget.getBoundingClientRect(),
                  });
                }}
                className="group t2-press flex w-full items-center gap-3 rounded-[12px] border border-transparent bg-[var(--t2-bg)] p-2 text-left hover:border-[var(--t2-border-subtle)] hover:bg-[var(--t2-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              >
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
              </button>
            ))}
          </div>
        </Card>
      )}

      <Template2DishQuickView
        dish={quickView?.dish ?? null}
        originRect={quickView?.originRect ?? null}
        onOpenChange={(open) => {
          if (!open) setQuickView(null);
        }}
        menuHref={menuHref}
        reserveHref={reserveHref}
        reserveLabel={reserveLabel}
      />
    </div>
  );
}
