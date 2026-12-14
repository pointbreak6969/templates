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
  const hasImage = Boolean(data.image?.src);

  return (
    <section
      id={data.id}
      ref={sectionRef}
      aria-label={data.eyebrow}
      className="mx-auto w-full max-w-7xl px-6 py-5 sm:px-10 sm:py-8 lg:px-12 lg:py-10"
    >
      {hasImage && data.image ? (
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div
            className={cn(
              "overflow-hidden rounded-2xl border border-neutral-900/8 bg-neutral-100 transition-[opacity,transform] duration-400 ease-[var(--ease-out)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none lg:col-span-6",
              isImageRight ? "lg:order-2" : "lg:order-1",
              isVisible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.image.src}
              alt={data.image.alt}
              className="block aspect-[4/3] h-auto w-full object-cover"
            />
          </div>

          <div
            className={cn(
              "flex flex-col items-start text-left transition-[opacity,transform] delay-75 duration-400 ease-[var(--ease-out)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none lg:col-span-6",
              isImageRight ? "lg:order-1" : "lg:order-2",
              isVisible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
            )}
          >
            {data.eyebrow && (
              <span className="text-xs font-medium text-neutral-500 sm:text-sm">
                {data.eyebrow}
              </span>
            )}

            <h2
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="mt-3 max-w-md text-4xl leading-[1.06] font-normal tracking-[-0.02em] text-neutral-900 sm:text-5xl lg:text-6xl"
            >
              {data.heading}
            </h2>

            {data.description && (
              <p className="mt-2 max-w-md text-base leading-relaxed text-neutral-600 sm:text-lg">
                {data.description}
              </p>
            )}

            {data.ctaHref && data.ctaLabel && (
              <div className="mt-4">
                <Template1ReserveButton
                  href={data.ctaHref}
                  label={data.ctaLabel}
                  className="h-11 px-8 text-sm sm:h-12 sm:px-10"
                />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          className={cn(
            "flex flex-col items-center rounded-2xl border border-neutral-900/8 bg-neutral-50/70 px-8 py-12 text-center transition-[opacity,transform] duration-400 ease-[var(--ease-out)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none sm:px-12 sm:py-16",
            isVisible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
          )}
        >
          {data.eyebrow && (
            <span className="text-xs font-medium text-neutral-500 sm:text-sm">
              {data.eyebrow}
            </span>
          )}
          <h2
            style={{ fontFamily: "var(--font-template1-serif)" }}
            className="mt-3 max-w-2xl text-4xl leading-[1.06] font-normal tracking-[-0.02em] text-neutral-900 sm:text-5xl"
          >
            {data.heading}
          </h2>
          {data.description && (
            <p className="mt-3 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
              {data.description}
            </p>
          )}
          {data.ctaHref && data.ctaLabel && (
            <div className="mt-6">
              <Template1ReserveButton
                href={data.ctaHref}
                label={data.ctaLabel}
                className="h-11 px-8 text-sm sm:h-12 sm:px-10"
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
