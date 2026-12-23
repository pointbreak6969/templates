"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import type { Template1ReviewsMeta, Template1Testimonial } from "./data";

interface Template1TestimonialsProps {
  items: Template1Testimonial[];
  reviewsMeta?: Template1ReviewsMeta;
  fallbackImages?: { src: string; alt: string }[];
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Minimalist guest feedback carousel built on shadcn/ui Carousel (Embla).
 * Displays overlapping editorial portraiture beside oversized serif quotes.
 */
export function Template1Testimonials({
  items,
  reviewsMeta,
  fallbackImages = [],
}: Template1TestimonialsProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!api) return;
    const sync = () => setSelectedIndex(api.selectedScrollSnap());
    sync();
    api.on("select", sync);
    api.on("reInit", sync);
    return () => {
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api]);

  if (items.length === 0) return null;

  return (
    <section
      aria-label="Guest reflections"
      className="relative w-full border-t border-neutral-900/8 bg-[#f8f6f2] py-24 sm:py-32 lg:py-40"
    >
      <div
        aria-hidden="true"
        className="template1-grain pointer-events-none absolute inset-0 opacity-[0.025]"
      />
      <div className="relative mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="text-[clamp(2.3rem,4.4vw,4.25rem)] leading-[1.03] font-normal tracking-[-0.025em] text-neutral-950 text-balance"
            >
              From our guests
            </h2>
          </div>

          {reviewsMeta?.rating && (
            <div className="flex items-center gap-2.5 text-sm text-neutral-700">
              <div className="flex items-center gap-0.5 text-[#3f5973]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    aria-hidden="true"
                    className={cn(
                      "size-4",
                      i < Math.round(reviewsMeta.rating ?? 0)
                        ? "fill-current"
                        : "opacity-25"
                    )}
                  />
                ))}
              </div>
              <span className="font-medium tabular-nums text-neutral-950">
                {reviewsMeta.rating.toFixed(1)}
              </span>
              {reviewsMeta.count > 0 && (
                <span className="text-neutral-500">
                  ({reviewsMeta.count} {reviewsMeta.count === 1 ? "review" : "reviews"})
                </span>
              )}
            </div>
          )}
        </div>

        <Carousel
          setApi={setApi}
          opts={{ loop: items.length > 1, align: "start" }}
          className="mt-12 w-full sm:mt-16"
        >
          <CarouselContent className="ml-0">
            {items.map((item, index) => {
              const rating = item.rating ?? 5;
              const backdropPhoto =
                item.photoUrl ||
                fallbackImages[index % Math.max(1, fallbackImages.length)]?.src ||
                null;
              const initials = getInitials(item.name);

              return (
                <CarouselItem key={`${item.name}-${index}`} className="pl-0">
                  <div className="grid grid-cols-1 items-center gap-10 rounded-[2rem] border border-neutral-900/8 bg-white p-7 sm:p-10 md:grid-cols-12 md:gap-12 lg:p-14 xl:p-16">
                    <div className="flex items-center justify-center md:col-span-4 md:justify-start">
                      <div className="relative h-44 w-44 sm:h-52 sm:w-52 lg:h-60 lg:w-60">
                        {backdropPhoto && (
                          <div className="size-full overflow-hidden rounded-[1.75rem] border border-neutral-900/10 bg-neutral-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={backdropPhoto}
                              alt=""
                              aria-hidden="true"
                              className="block size-full object-cover contrast-[1.06] saturate-[0.88]"
                            />
                          </div>
                        )}
                        <div
                          className={cn(
                            "flex items-center justify-center rounded-full border-4 border-white bg-[#3f5973] text-white shadow-[0_14px_34px_-16px_rgba(17,20,24,0.45)]",
                            backdropPhoto
                              ? "absolute -right-3 -bottom-3 size-16 text-lg font-medium tracking-wider sm:size-20 sm:text-xl"
                              : "size-full text-4xl font-normal"
                          )}
                          style={{ fontFamily: "var(--font-template1-serif)" }}
                        >
                          {initials}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-6 md:col-span-8">
                      <div className="flex items-center gap-1 text-[#3f5973]">
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            aria-hidden="true"
                            className={cn(
                              "size-4",
                              starIdx < rating ? "fill-current" : "opacity-20"
                            )}
                          />
                        ))}
                      </div>

                      <blockquote
                        style={{ fontFamily: "var(--font-template1-serif)" }}
                        className="text-[clamp(1.65rem,2.85vw,2.65rem)] leading-[1.22] font-normal tracking-[-0.015em] text-neutral-950 text-balance"
                      >
                        &ldquo;{item.quote}&rdquo;
                      </blockquote>

                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-2">
                        <span className="text-[15px] font-semibold text-neutral-950 sm:text-base">
                          {item.name}
                        </span>
                        {item.role && (
                          <span className="text-sm text-neutral-500">
                            {item.role}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              );
            })}
          </CarouselContent>

          {items.length > 1 && (
            <div className="mt-8 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {items.map((item, idx) => {
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={`dot-${item.name}-${idx}`}
                      type="button"
                      aria-label={`Show testimonial ${idx + 1} by ${item.name}`}
                      aria-current={active ? "true" : undefined}
                      onClick={() => api?.scrollTo(idx)}
                      className={cn(
                        "h-1.5 rounded-full transition-[width,background-color] duration-300 ease-[var(--ease-out)] focus-visible:ring-2 focus-visible:ring-[#3f5973] focus-visible:outline-none",
                        active
                          ? "w-8 bg-[#3f5973]"
                          : "w-2 bg-neutral-900/20 hover:bg-neutral-900/40"
                      )}
                    />
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5">
                <CarouselPrevious
                  variant="outline"
                  size="icon"
                  className="static size-11 translate-y-0 rounded-full border-neutral-900/15 bg-white text-neutral-950 shadow-none transition-colors hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
                />
                <CarouselNext
                  variant="outline"
                  size="icon"
                  className="static size-11 translate-y-0 rounded-full border-neutral-900/15 bg-white text-neutral-950 shadow-none transition-colors hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
                />
              </div>
            </div>
          )}
        </Carousel>
      </div>
    </section>
  );
}
