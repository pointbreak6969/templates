"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Template1MenuCategory } from "./data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Mathematically interlocking span definitions for 1..5 bento items.
 * Paired with `grid-flow-dense`, every breakpoint produces zero empty cells.
 */
function getBentoCellClasses(index: number, count: number): string {
  if (count === 1) {
    return "md:col-span-2 lg:col-span-12 min-h-[320px] sm:min-h-[420px] lg:min-h-[480px]";
  }
  if (count === 2) {
    return "md:col-span-1 lg:col-span-6 min-h-[300px] sm:min-h-[360px] lg:min-h-[440px]";
  }
  if (count === 3) {
    if (index === 0) {
      return "md:col-span-2 lg:col-span-7 lg:row-span-2 min-h-[320px] sm:min-h-[380px] lg:min-h-[580px]";
    }
    return "md:col-span-1 lg:col-span-5 min-h-[260px] sm:min-h-[280px] lg:min-h-[278px]";
  }
  if (count === 4) {
    if (index === 0) {
      return "md:col-span-1 lg:col-span-7 min-h-[300px] sm:min-h-[340px] lg:min-h-[380px]";
    }
    if (index === 1) {
      return "md:col-span-1 lg:col-span-5 min-h-[300px] sm:min-h-[340px] lg:min-h-[380px]";
    }
    if (index === 2) {
      return "md:col-span-1 lg:col-span-5 min-h-[280px] sm:min-h-[320px] lg:min-h-[340px]";
    }
    return "md:col-span-1 lg:col-span-7 min-h-[280px] sm:min-h-[320px] lg:min-h-[340px]";
  }
  // count >= 5 (capped to 5 in data builder):
  // Row 1-2: 7 (2 rows) + 5 + 5 = 12 per row -> zero gaps
  // Row 3: 6 + 6 = 12 -> zero gaps
  if (index === 0) {
    return "md:col-span-2 lg:col-span-7 lg:row-span-2 min-h-[340px] sm:min-h-[420px] lg:min-h-[590px]";
  }
  if (index === 1 || index === 2) {
    return "md:col-span-1 lg:col-span-5 min-h-[260px] sm:min-h-[290px] lg:min-h-[283px]";
  }
  return "md:col-span-1 lg:col-span-6 min-h-[270px] sm:min-h-[310px] lg:min-h-[340px]";
}

interface Template1MenuShowcaseProps {
  categories: Template1MenuCategory[];
  viewMenuLabel: string;
  menuHref?: string | null;
}

export function Template1MenuShowcase({
  categories,
  viewMenuLabel,
  menuHref,
}: Template1MenuShowcaseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const items = categories.slice(0, 5);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-bento-card]", {
          y: 34,
          scale: 0.96,
          opacity: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [items.length] }
  );

  if (items.length === 0) return null;

  return (
    <section
      id="menu"
      ref={sectionRef}
      aria-label="Culinary categories"
      className="w-full bg-white py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <h2
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="text-[clamp(2.4rem,4.5vw,4.4rem)] leading-[1.02] font-normal tracking-[-0.025em] text-neutral-950 text-balance"
            >
              A kitchen shaped by the season
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-neutral-600 sm:text-base lg:text-[17px]">
              Explore the plates, pours, and courses that define the dining room from lunch through late evening.
            </p>
          </div>

          {menuHref && (
            <Button
              asChild
              size="lg"
              className="h-12 shrink-0 rounded-full border-0 bg-[#3f5973] px-7 text-[15px] font-medium text-white shadow-none transition-[background-color,transform] duration-200 ease-[var(--ease-out)] hover:bg-[#14171a] active:scale-[0.98]"
            >
              <Link href={menuHref} className="inline-flex items-center gap-2">
                <span>{viewMenuLabel}</span>
                <ArrowUpRight className="size-4 stroke-[1.75]" />
              </Link>
            </Button>
          )}
        </div>

        <div className="mt-12 grid grid-flow-dense grid-cols-1 gap-5 sm:mt-16 sm:gap-6 md:grid-cols-2 lg:grid-cols-12">
          {items.map((category, index) => {
            const hasImage = Boolean(category.image?.src);
            const cellClasses = getBentoCellClasses(index, items.length);

            const cardInner = (
              <Card
                data-bento-card
                className={cn(
                  "group relative flex h-full min-h-[inherit] w-full flex-col justify-end overflow-hidden rounded-[1.75rem] border-0 py-0 ring-1 transition-shadow duration-500 ease-out",
                  hasImage
                    ? "bg-[#14171a] text-white ring-neutral-900/10 hover:shadow-[0_28px_70px_-32px_rgba(17,20,24,0.45)]"
                    : "bg-[#f8f6f2] text-neutral-950 ring-neutral-900/10 hover:shadow-[0_20px_50px_-28px_rgba(17,20,24,0.2)]"
                )}
              >
                {hasImage && category.image && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={category.image.src}
                      alt={category.image.alt}
                      className="absolute inset-0 size-full object-cover contrast-[1.05] saturate-[0.96] transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/30 to-black/8 transition-opacity duration-500 group-hover:from-black/88"
                    />
                  </>
                )}

                <div className="relative z-10 flex items-end justify-between gap-4 p-6 sm:p-8 lg:p-9">
                  <div className="min-w-0 max-w-lg">
                    <h3
                      style={{ fontFamily: "var(--font-template1-serif)" }}
                      className={cn(
                        "leading-[1.04] font-normal tracking-[-0.02em]",
                        index === 0
                          ? "text-3xl sm:text-5xl lg:text-[3.5rem]"
                          : "text-3xl sm:text-[2.15rem] lg:text-[2.45rem]",
                        hasImage ? "text-white" : "text-neutral-950"
                      )}
                    >
                      {category.title}
                    </h3>
                    {category.description && (
                      <p
                        className={cn(
                          "mt-2.5 line-clamp-2 text-sm leading-relaxed sm:text-[15px]",
                          hasImage ? "text-white/85" : "text-neutral-600"
                        )}
                      >
                        {category.description}
                      </p>
                    )}
                  </div>

                  {menuHref && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,color,border-color] duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:size-11",
                        hasImage
                          ? "border-white/25 bg-white/10 text-white backdrop-blur-md group-hover:border-white group-hover:bg-white group-hover:text-neutral-950"
                          : "border-neutral-900/15 bg-white text-neutral-900 group-hover:border-neutral-950 group-hover:bg-neutral-950 group-hover:text-white"
                      )}
                    >
                      <ArrowUpRight className="size-4 stroke-[1.75]" />
                    </span>
                  )}
                </div>
              </Card>
            );

            return menuHref ? (
              <Link
                key={category.id}
                href={menuHref}
                className={cn(
                  "block focus-visible:rounded-[1.75rem] focus-visible:ring-2 focus-visible:ring-[#3f5973] focus-visible:ring-offset-2 focus-visible:outline-none",
                  cellClasses
                )}
              >
                {cardInner}
              </Link>
            ) : (
              <article key={category.id} className={cellClasses}>
                {cardInner}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
