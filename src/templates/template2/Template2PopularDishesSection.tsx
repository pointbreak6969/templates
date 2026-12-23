"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Template2PopularDishesData } from "./data";
import {
  Template2DishQuickView,
  type Template2QuickViewDish,
} from "./Template2DishQuickView";

interface Template2PopularDishesSectionProps {
  data: Template2PopularDishesData;
  reserveHref?: string | null;
  reserveLabel?: string;
}

/**
 * Hairline-ruled restaurant price ledger showing real dishes and upfront prices
 * without repetitive card boxes.
 */
export function Template2PopularDishesSection({
  data,
  reserveHref,
  reserveLabel,
}: Template2PopularDishesSectionProps) {
  const [quickView, setQuickView] = useState<{
    dish: Template2QuickViewDish;
    originRect: DOMRect | null;
  } | null>(null);

  if (data.items.length === 0) return null;

  return (
    <section
      id="popular-dishes"
      aria-label={data.heading}
      data-t2-reveal
      className="mx-auto w-full max-w-7xl border-t border-[var(--t2-border-subtle)] px-6 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="template2-display text-[clamp(2.25rem,4vw,3.25rem)] leading-[1.06] font-medium tracking-[-0.025em] text-[var(--t2-ink)]">
          On the menu
        </h2>

        {data.ctaHref && (
          <Link
            href={data.ctaHref}
            className="t2-press group inline-flex w-fit items-center gap-1.5 text-[15px] font-medium text-[var(--t2-accent)] hover:text-[var(--t2-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <span>See full menu</span>
            <ArrowRight className="size-4 stroke-[1.5] transition-transform duration-150 ease-[var(--t2-ease)] group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      {/* 2-column open hairline price ledger — prices upfront, zero matching cards */}
      <div className="mt-10 grid grid-cols-1 gap-x-14 lg:grid-cols-2">
        {data.items.map((dish) => (
          <button
            key={dish.id}
            type="button"
            onClick={(event) => {
              setQuickView({
                dish: {
                  id: dish.id,
                  name: dish.name,
                  description: dish.description,
                  price: dish.price,
                  imageUrl: dish.imageUrl,
                  tag: dish.tag,
                  categoryKey: dish.categoryKey,
                },
                originRect: event.currentTarget.getBoundingClientRect(),
              });
            }}
            className="group t2-press flex w-full items-center gap-4 border-t border-[var(--t2-border-subtle)] py-5 text-left transition-colors duration-150 ease-[var(--t2-ease)] last:border-b hover:bg-[var(--t2-surface-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] lg:[&:nth-last-child(2)]:border-b"
          >
            {dish.imageUrl && (
              <div className="size-16 shrink-0 overflow-hidden rounded-[6px] bg-[var(--t2-surface)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={dish.imageUrl}
                  alt={dish.name}
                  loading="lazy"
                  decoding="async"
                  className="t2-media-zoom block size-full object-cover"
                />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="template2-display line-clamp-1 text-xl leading-[1.2] font-medium tracking-[-0.015em] text-[var(--t2-ink)] group-hover:text-[var(--t2-accent)]">
                  {dish.name}
                </h3>
                {dish.price && (
                  <span className="shrink-0 text-lg font-medium text-[var(--t2-ink)] tabular-nums">
                    {dish.price}
                  </span>
                )}
              </div>

              {dish.description && (
                <p className="mt-1 line-clamp-1 text-sm leading-[1.5] text-[var(--t2-ink-secondary)]">
                  {dish.description}
                </p>
              )}

              {dish.tag && (
                <span className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--t2-ink-secondary)]">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 rounded-full",
                      dish.tag.tone === "hot"
                        ? "bg-[var(--t2-accent)]"
                        : "bg-[var(--t2-positive)]"
                    )}
                  />
                  <span>{dish.tag.label}</span>
                </span>
              )}
            </div>
          </button>
        ))}
      </div>

      <Template2DishQuickView
        dish={quickView?.dish ?? null}
        originRect={quickView?.originRect ?? null}
        onOpenChange={(open) => {
          if (!open) setQuickView(null);
        }}
        menuHref={data.ctaHref}
        reserveHref={reserveHref}
        reserveLabel={reserveLabel}
      />
    </section>
  );
}
