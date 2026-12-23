"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  useCarousel,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import type { Template2PopularDishesData } from "./data";
import {
  Template2DishQuickView,
  type Template2QuickViewDish,
} from "./Template2DishQuickView";

function PopularDishesNavButtons() {
  const { scrollPrev, scrollNext, canScrollPrev, canScrollNext } = useCarousel();

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={scrollPrev}
        disabled={!canScrollPrev}
        aria-label="Previous dishes"
        className="t2-btn-outline size-10 rounded-[8px] shadow-none disabled:border-[var(--t2-border-subtle)] disabled:text-[var(--t2-ink-secondary)] disabled:opacity-45"
      >
        <ArrowLeft className="size-4 stroke-[1.5]" />
      </Button>

      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={scrollNext}
        disabled={!canScrollNext}
        aria-label="Next dishes"
        className="t2-btn-outline size-10 rounded-[8px] shadow-none disabled:border-[var(--t2-border-subtle)] disabled:text-[var(--t2-ink-secondary)] disabled:opacity-45"
      >
        <ArrowRight className="size-4 stroke-[1.5]" />
      </Button>
    </div>
  );
}

function PopularDishesProgressDots() {
  const { api } = useCarousel();
  const [snapCount, setSnapCount] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!api) return;
    const sync = () => {
      setSnapCount(api.scrollSnapList().length);
      setSelectedIndex(api.selectedScrollSnap());
    };
    sync();
    api.on("select", sync);
    api.on("reInit", sync);
    return () => {
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api]);

  if (snapCount <= 1) return null;

  return (
    <div
      role="tablist"
      aria-label="Carousel pages"
      className="mt-6 flex items-center justify-center gap-1.5"
    >
      {Array.from({ length: snapCount }, (_, idx) => {
        const active = idx === selectedIndex;
        return (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={`Go to slide ${idx + 1}`}
            onClick={() => api?.scrollTo(idx)}
            className={cn(
              "t2-press h-1.5 rounded-full transition-all duration-300 ease-[var(--t2-ease)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--t2-bg)]",
              active
                ? "w-6 bg-[var(--t2-primary)]"
                : "w-1.5 bg-[var(--t2-border-strong)] hover:bg-[var(--t2-ink-secondary)]"
            )}
          />
        );
      })}
    </div>
  );
}

interface Template2PopularDishesSectionProps {
  data: Template2PopularDishesData;
  reserveHref?: string | null;
  reserveLabel?: string;
}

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
      className="mx-auto w-full max-w-7xl border-t border-[var(--t2-border-subtle)] px-6 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28"
    >
      <Carousel
        opts={{ align: "start", dragFree: false, duration: 28 }}
        className="w-full"
      >
        {/* Header row */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col items-start">
            <h2 className="template2-display text-[clamp(2rem,3.6vw,2.875rem)] leading-[1.1] font-normal tracking-[-0.025em] text-[var(--t2-ink)]">
              {data.heading}
            </h2>
            <p className="mt-3 max-w-md text-base leading-[1.6] text-[var(--t2-ink-secondary)] sm:text-[17px]">
              {data.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <PopularDishesNavButtons />

            {data.ctaHref && (
              <Button
                asChild
                variant="outline"
                className="t2-btn-outline min-h-10 rounded-[8px] px-4 py-2 text-[15px] font-medium shadow-none"
              >
                <Link
                  href={data.ctaHref}
                  className="inline-flex items-center gap-2"
                >
                  <UtensilsCrossed className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
                  <span>{data.ctaLabel}</span>
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Responsive dish carousel with subtle next-card peek on smaller viewports */}
        <CarouselContent className="mt-10 -ml-5 sm:-ml-6">
          {data.items.map((dish) => (
            <CarouselItem
              key={dish.id}
              className="basis-[84%] pl-5 sm:basis-[46%] sm:pl-6 lg:basis-1/4"
            >
              <Card className="group t2-card t2-card-interactive flex h-full flex-col gap-0 rounded-[16px] p-2 ring-0">
                <button
                  type="button"
                  aria-label={`View details for ${dish.name}`}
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
                  className="flex h-full w-full flex-col rounded-[10px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--t2-surface)]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-[8px] bg-[var(--t2-raised)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={dish.imageUrl}
                      alt={dish.name}
                      loading="lazy"
                      decoding="async"
                      className="t2-media-zoom block size-full object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col gap-2 px-2 pt-3 pb-2">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="line-clamp-2 min-w-0 flex-1 text-[17px] leading-[1.3] font-medium text-[var(--t2-ink)]">
                        {dish.name}
                      </h3>
                      <span className="shrink-0 text-[15px] leading-[1.4] font-medium text-[var(--t2-ink)] tabular-nums">
                        {dish.price}
                      </span>
                    </div>

                    <p className="line-clamp-2 text-[15px] leading-[1.55] text-[var(--t2-ink-secondary)]">
                      {dish.description}
                    </p>

                    {dish.tag && (
                      <div className="mt-auto flex items-center gap-2 pt-2 text-sm text-[var(--t2-ink-secondary)]">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1.5 rounded-full",
                            dish.tag.tone === "hot"
                              ? "bg-[var(--t2-accent-line)]"
                              : "bg-[var(--t2-positive)]"
                          )}
                        />
                        <span>{dish.tag.label}</span>
                      </div>
                    )}
                  </div>
                </button>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>

        <PopularDishesProgressDots />
      </Carousel>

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
