"use client";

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
        className={cn(
          "size-10 rounded-[8px] border-[#30262D]/12 bg-[#FCF9F7] text-[#30262D] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#EFE4DF]",
          "disabled:border-[#30262D]/8 disabled:text-[#79576D]/50 disabled:opacity-100"
        )}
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
        className={cn(
          "size-10 rounded-[8px] border-[#30262D]/12 bg-[#FCF9F7] text-[#30262D] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#EFE4DF]",
          "disabled:border-[#30262D]/8 disabled:text-[#79576D]/50 disabled:opacity-100"
        )}
      >
        <ArrowRight className="size-4 stroke-[1.5]" />
      </Button>
    </div>
  );
}

interface Template2PopularDishesSectionProps {
  data: Template2PopularDishesData;
}

export function Template2PopularDishesSection({
  data,
}: Template2PopularDishesSectionProps) {
  if (data.items.length === 0) return null;

  return (
    <section
      id="popular-dishes"
      aria-label={data.heading}
      className="mx-auto w-full max-w-7xl border-t border-[#30262D]/8 px-6 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28"
    >
      <Carousel opts={{ align: "start" }} className="w-full">
        {/* Header row */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col items-start">
            <h2 className="text-3xl leading-[1.15] font-medium tracking-[-0.02em] text-[#30262D] sm:text-4xl lg:text-[44px]">
              {data.heading}
            </h2>
            <p className="mt-3 max-w-md text-base leading-[1.6] text-[#79576D] sm:text-lg">
              {data.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <PopularDishesNavButtons />

            {data.ctaHref && (
              <Button
                asChild
                variant="outline"
                className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] px-4 text-base font-medium text-[#30262D] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#EFE4DF]"
              >
                <Link
                  href={data.ctaHref}
                  className="inline-flex items-center gap-2"
                >
                  <UtensilsCrossed className="size-4 stroke-[1.5] text-[#79576D]" />
                  <span>{data.ctaLabel}</span>
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* 4-column responsive dish carousel */}
        <CarouselContent className="mt-10 -ml-6">
          {data.items.map((dish) => (
            <CarouselItem
              key={dish.id}
              className="basis-full pl-6 sm:basis-1/2 lg:basis-1/4"
            >
              <Card className="flex h-full flex-col gap-0 rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-2 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0 transition-colors duration-150 ease-[var(--t2-ease)] hover:border-[#30262D]/16">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[8px] bg-[#EFE4DF]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    loading="lazy"
                    className="block size-full object-cover"
                  />
                </div>

                <div className="flex flex-1 flex-col gap-2 px-2 pt-3 pb-2">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="min-w-0 flex-1 truncate text-lg font-medium text-[#30262D]">
                      {dish.name}
                    </h3>
                    <span className="shrink-0 text-base font-medium text-[#30262D] tabular-nums">
                      {dish.price}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-base leading-[1.55] text-[#79576D]">
                    {dish.description}
                  </p>

                  {dish.tag && (
                    <div className="mt-auto flex items-center gap-2 pt-2 text-sm text-[#79576D]">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 rounded-full",
                          dish.tag.tone === "hot"
                            ? "bg-[#C9A6A8]"
                            : "bg-[#236b43]"
                        )}
                      />
                      <span>{dish.tag.label}</span>
                    </div>
                  )}
                </div>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
