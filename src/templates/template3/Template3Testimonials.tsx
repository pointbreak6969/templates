"use client";

import { useEffect, useState } from "react";
import { Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import type { Template3TestimonialsData } from "./data";

interface Template3TestimonialsProps {
  data: Template3TestimonialsData;
}

export function Template3Testimonials({ data }: Template3TestimonialsProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);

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

  if (data.items.length === 0) return null;

  return (
    <section
      id="testimonials"
      aria-label={data.title}
      className="mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 sm:py-28 lg:px-12"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
          {data.eyebrow}
        </p>
        <h2
          style={{ fontFamily: "var(--font-template3-serif)" }}
          className="mt-3 text-4xl leading-tight font-medium tracking-[-0.02em] text-[#183D32] sm:text-5xl"
        >
          {data.title}
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-[#183D32]/75 sm:text-base">
          {data.subtitle}
        </p>
      </div>

      <div className="relative mt-14 px-2 sm:px-12">
        <Carousel
          setApi={setApi}
          opts={{ align: "start", loop: true }}
          className="w-full"
        >
          <CarouselContent className="-ml-6">
            {data.items.map((item) => (
              <CarouselItem
                key={item.id}
                className="pl-6 md:basis-1/2"
              >
                <Card className="h-full rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-[0_8px_28px_rgba(24,61,50,0.05)] ring-0">
                  <CardContent className="flex h-full flex-col gap-5 p-8 sm:flex-row sm:items-start sm:gap-6 sm:p-10">
                    <div className="flex size-16 shrink-0 items-center justify-center rounded-full border border-[#C6A15B]/50 bg-[#183D32] text-[#F4EBDD]">
                      <span
                        style={{ fontFamily: "var(--font-template3-serif)" }}
                        className="text-xl font-medium text-[#C6A15B]"
                      >
                        {item.initials}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3
                            style={{ fontFamily: "var(--font-template3-serif)" }}
                            className="text-2xl font-medium text-[#183D32]"
                          >
                            {item.name}
                          </h3>
                          <span className="mt-0.5 block text-xs font-medium tracking-wider text-[#285C46] uppercase">
                            {item.role}
                          </span>
                        </div>
                        <Quote className="size-5 shrink-0 text-[#C6A15B]" />
                      </div>

                      <p className="mt-5 text-[15px] leading-relaxed text-[#183D32]/80">
                        “{item.quote}”
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>

          <CarouselPrevious
            variant="outline"
            size="icon-lg"
            className="hidden border-[#183D32]/20 bg-[#FAF5EC] text-[#183D32] shadow-sm hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#183D32] sm:inline-flex"
          />
          <CarouselNext
            variant="outline"
            size="icon-lg"
            className="hidden border-[#183D32]/20 bg-[#FAF5EC] text-[#183D32] shadow-sm hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#183D32] sm:inline-flex"
          />
        </Carousel>

        <div className="mt-8 flex items-center justify-center gap-2">
          {data.items.map((item, index) => {
            const active = index === selectedIndex;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={`Show testimonial ${index + 1} from ${item.name}`}
                aria-current={active ? "true" : undefined}
                onClick={() => api?.scrollTo(index)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B]",
                  active
                    ? "w-8 bg-[#C6A15B]"
                    : "w-5 bg-[#183D32]/20 hover:bg-[#285C46]/45"
                )}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
