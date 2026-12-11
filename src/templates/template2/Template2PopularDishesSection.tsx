"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Flame,
  Leaf,
  UtensilsCrossed,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
    <div className="flex items-center gap-3">
      <Button
        type="button"
        variant="outline"
        size="icon-lg"
        onClick={scrollPrev}
        disabled={!canScrollPrev}
        aria-label="Previous dishes"
        className={cn(
          "size-12 rounded-full border-[#231E41] bg-white text-[#231E41] shadow-none transition-colors hover:bg-[#F3F4F8]",
          "disabled:border-[#E2E5EE] disabled:text-[#9EA0B3] disabled:opacity-100"
        )}
      >
        <ArrowLeft className="size-4 stroke-[1.75]" />
      </Button>

      <Button
        type="button"
        variant="outline"
        size="icon-lg"
        onClick={scrollNext}
        disabled={!canScrollNext}
        aria-label="Next dishes"
        className={cn(
          "size-12 rounded-full border-[#231E41] bg-white text-[#231E41] shadow-none transition-colors hover:bg-[#F3F4F8]",
          "disabled:border-[#E2E5EE] disabled:text-[#9EA0B3] disabled:opacity-100"
        )}
      >
        <ArrowRight className="size-4 stroke-[1.75]" />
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
      className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-24 lg:px-12 lg:py-28"
    >
      <Carousel opts={{ align: "start" }} className="w-full">
        {/* Header row: title + subtitle left, carousel arrows + Full menu CTA right */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col items-start">
            <h2 className="text-3xl leading-[1.12] font-extrabold tracking-[-0.02em] text-[#231E41] sm:text-4xl lg:text-[42px]">
              {data.heading}
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#6F6F87]">
              {data.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <PopularDishesNavButtons />

            <Button
              asChild
              className="h-12 rounded-none bg-[#F5C332] px-6 text-sm font-semibold text-[#231E41] shadow-none transition-colors hover:bg-[#e7b524]"
            >
              <Link
                href={data.ctaHref}
                className="inline-flex items-center gap-2.5"
              >
                <UtensilsCrossed className="size-4 stroke-[2]" />
                <span>{data.ctaLabel}</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* 4-column responsive dish carousel */}
        <CarouselContent className="mt-10 -ml-6">
          {data.items.map((dish) => (
            <CarouselItem
              key={dish.id}
              className="basis-full pl-6 sm:basis-1/2 lg:basis-1/4"
            >
              <Card className="group gap-0 rounded-none border-0 bg-transparent p-0 shadow-none ring-0">
                <div className="relative aspect-square w-full overflow-hidden bg-neutral-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    loading="lazy"
                    className="block size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                  />

                  {dish.tag && (
                    <Badge
                      className={cn(
                        "absolute top-3 left-3 h-auto gap-1 rounded-none px-2.5 py-1 text-xs font-semibold text-white",
                        dish.tag.tone === "hot"
                          ? "bg-[#F04438]"
                          : "bg-[#78B833]"
                      )}
                    >
                      {dish.tag.tone === "hot" ? (
                        <Flame className="size-3.5 fill-current" />
                      ) : (
                        <Leaf className="size-3.5" />
                      )}
                      <span>{dish.tag.label}</span>
                    </Badge>
                  )}
                </div>

                {/* Title + yellow price split bar */}
                <div className="flex items-stretch justify-between bg-[#F3F4F8]">
                  <h3 className="min-w-0 flex-1 truncate px-4 py-3.5 text-base font-bold text-[#231E41]">
                    {dish.name}
                  </h3>
                  <div className="flex shrink-0 items-center justify-center bg-[#F5C332] px-4 py-3.5 text-base font-bold text-[#231E41] tabular-nums">
                    {dish.price}
                  </div>
                </div>

                <p className="mt-3.5 line-clamp-3 text-sm leading-relaxed text-[#6F6F87]">
                  {dish.description}
                </p>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
