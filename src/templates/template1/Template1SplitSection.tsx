"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { Template1SplitFeatureData } from "./data";
import { Template1ReserveButton } from "./Template1ReserveButton";

interface Template1SplitSectionProps {
  data: Template1SplitFeatureData;
  imagePosition: "left" | "right";
}

/**
 * Two-column editorial split section supporting left or right image placement
 * with a scroll-triggered entrance reveal.
 */
export function Template1SplitSection({
  data,
  imagePosition,
}: Template1SplitSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isImageRight = imagePosition === "right";

  return (
    <section
      id={data.id}
      ref={sectionRef}
      aria-label={data.eyebrow}
      className="mx-auto w-full max-w-7xl px-6 py-5 sm:px-10 sm:py-8 lg:px-12 lg:py-10"
    >
      <div className="grid grid-cols-1 items-center gap-3 sm:gap-4 lg:grid-cols-12 lg:gap-6">
        <div
          className={cn(
            "overflow-hidden rounded-2xl bg-neutral-100 transition-[opacity,transform] duration-500 ease-[var(--ease-out)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none lg:col-span-7",
            isImageRight ? "lg:order-2" : "lg:order-1",
            isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.image.src}
            alt={data.image.alt}
            className="block aspect-[4/3.6] h-auto w-full object-cover lg:aspect-[16/11]"
          />
        </div>

        <div
          className={cn(
            "flex flex-col items-center text-center transition-[opacity,transform] delay-75 duration-500 ease-[var(--ease-out)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none lg:col-span-5",
            isImageRight ? "lg:order-1" : "lg:order-2",
            isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          )}
        >
          <span className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase sm:text-sm">
            {data.eyebrow}
          </span>

          <h2
            style={{ fontFamily: "var(--font-template1-serif)" }}
            className="mt-1.5 max-w-md text-4xl leading-[1.04] font-normal tracking-[-0.01em] text-neutral-900 sm:text-5xl lg:text-6xl"
          >
            {data.heading}
          </h2>

          <p className="mt-2 max-w-md text-base leading-relaxed text-neutral-600 sm:text-lg">
            {data.description}
          </p>

          <div className="mt-4">
            <Template1ReserveButton
              href={data.ctaHref}
              label={data.ctaLabel}
              className="h-12 px-10 text-xs tracking-[0.16em] sm:h-14 sm:px-12 sm:text-sm"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
