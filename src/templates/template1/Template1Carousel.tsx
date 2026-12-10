"use client";

import { useEffect, useState } from "react";
import { cn } from "cn";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { template1Data } from "./data";

export function Template1Carousel() {
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!api) return;

    const handleSelect = () => {
      setSelectedIndex(api.selectedScrollSnap());
    };

    handleSelect();
    api.on("select", handleSelect);
    api.on("reInit", handleSelect);

    return () => {
      api.off("select", handleSelect);
      api.off("reInit", handleSelect);
    };
  }, [api]);

  useEffect(() => {
    if (!api || isPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      api.scrollNext();
    }, 5000);

    return () => {
      window.clearInterval(timer);
    };
  }, [api, isPaused]);

  return (
    <section
      id="signatures"
      aria-label="Signature dishes and drinks"
      className="mt-16 w-full sm:mt-24"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsPaused(false);
        }
      }}
    >
      <Carousel
        setApi={setApi}
        opts={{ loop: true }}
        className="w-full"
      >
        <CarouselContent className="ml-0">
          {template1Data.carouselItems.map((item, index) => (
            <CarouselItem key={item.id} className="pl-0">
              <div className="relative h-[85svh] min-h-[520px] w-full overflow-hidden bg-neutral-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image.src}
                  alt={item.image.alt}
                  className="block h-full w-full object-cover"
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-black/50 to-black/60"
                />

                <div className="absolute inset-0 flex items-center justify-center px-6 sm:px-12 lg:px-16">
                  <div className="mx-auto flex max-w-4xl flex-col items-center gap-3 text-center">
                    <span className="text-xs font-medium tracking-[0.18em] text-white/85 uppercase">
                      {String(index + 1).padStart(2, "0")} /{" "}
                      {String(template1Data.carouselItems.length).padStart(
                        2,
                        "0"
                      )}{" "}
                      — {item.eyebrow}
                    </span>

                    <h2
                      style={{ fontFamily: "var(--font-template1-serif)" }}
                      className="max-w-3xl text-5xl leading-[1.0] font-normal tracking-[-0.01em] text-white sm:text-7xl md:text-8xl"
                    >
                      {item.title}
                    </h2>

                    <p className="max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <CarouselPrevious
          variant="outline"
          size="icon-lg"
          className="left-4 z-20 size-11 border-white/25 bg-black/35 text-white backdrop-blur-sm transition-[background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-black/55 hover:text-white active:scale-[0.95] sm:left-8"
        />
        <CarouselNext
          variant="outline"
          size="icon-lg"
          className="right-4 z-20 size-11 border-white/25 bg-black/35 text-white backdrop-blur-sm transition-[background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-black/55 hover:text-white active:scale-[0.95] sm:right-8"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-20 px-6 sm:bottom-8 sm:px-12 lg:px-16">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
            {template1Data.carouselItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Go to slide ${index + 1}: ${item.title}`}
                  aria-current={isSelected ? "true" : undefined}
                  onClick={() => api?.scrollTo(index)}
                  className={cn(
                    "pointer-events-auto h-1.5 rounded-full transition-[width,background-color] duration-300 ease-[var(--ease-out)] focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none motion-reduce:transition-none",
                    isSelected
                      ? "w-8 bg-white"
                      : "w-2 bg-white/45 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/75"
                  )}
                />
              );
            })}
          </div>
        </div>
      </Carousel>
    </section>
  );
}
