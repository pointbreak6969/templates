"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Template1CarouselItem } from "./data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Template1CarouselProps {
  items: Template1CarouselItem[];
  menuHref?: string | null;
  viewMenuLabel?: string;
}

/**
 * Dark charcoal signature chapter implementing GSAP Card Stacking on tablet/desktop
 * and Image Scale & Fade Scroll across all viewports.
 */
export function Template1Carousel({
  items,
  menuHref,
  viewMenuLabel = "Explore full menu",
}: Template1CarouselProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const wrappers = gsap.utils.toArray<HTMLElement>("[data-stack-item]");
        wrappers.forEach((wrapper, index) => {
          const card = wrapper.querySelector<HTMLElement>("[data-stack-card]");
          const img = wrapper.querySelector<HTMLElement>("[data-stack-img]");
          const nextWrapper = wrappers[index + 1];

          if (img) {
            gsap.fromTo(
              img,
              { scale: 0.88 },
              {
                scale: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: wrapper,
                  start: "top 95%",
                  end: "top 32%",
                  scrub: 0.5,
                },
              }
            );
          }

          if (card && nextWrapper) {
            gsap.to(card, {
              scale: 0.93,
              opacity: 0.55,
              filter: "brightness(0.62)",
              ease: "none",
              scrollTrigger: {
                trigger: nextWrapper,
                start: "top 86%",
                end: "top 22%",
                scrub: true,
              },
            });
          }
        });
      });

      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-stack-item]");
        cards.forEach((wrapper) => {
          const img = wrapper.querySelector<HTMLElement>("[data-stack-img]");
          if (!img) return;
          gsap.fromTo(
            img,
            { scale: 0.84, opacity: 0.65 },
            {
              scale: 1,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: wrapper,
                start: "top 92%",
                end: "center 55%",
                scrub: 0.5,
              },
            }
          );
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [items.length] }
  );

  if (items.length === 0) return null;

  return (
    <section
      id="signatures"
      ref={sectionRef}
      aria-label="Signature dishes and drinks"
      className="relative w-full bg-[#111418] py-24 text-[#f5f2ec] sm:py-32 lg:py-40"
    >
      {/* Background atmosphere isolated with overflow-hidden so sticky cards stay unlocked */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(58%_45%_at_18%_12%,rgba(139,177,212,0.14),transparent_65%),radial-gradient(52%_45%_at_84%_88%,rgba(63,89,115,0.22),transparent_70%)]" />
        <div className="template1-grain absolute inset-0 opacity-[0.045]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <h2
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="text-[clamp(2.5rem,4.8vw,4.75rem)] leading-[1.02] font-normal tracking-[-0.025em] text-[#f8f5ef] text-balance"
            >
              Plates the table remembers
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#f5f2ec]/70 sm:text-base lg:text-[17px]">
              Signature pours and dishes brought out nightly, layered with seasonal produce and careful heat.
            </p>
          </div>

          {menuHref && (
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 shrink-0 rounded-full border-white/25 bg-white/5 px-7 text-[15px] font-medium text-white shadow-none backdrop-blur-sm transition-[background-color,color,border-color,transform] duration-200 ease-[var(--ease-out)] hover:border-white hover:bg-white hover:text-[#111418] active:scale-[0.98]"
            >
              <Link href={menuHref} className="inline-flex items-center gap-2">
                <span>{viewMenuLabel}</span>
                <ArrowUpRight className="size-4 stroke-[1.75]" />
              </Link>
            </Button>
          )}
        </div>

        <div className="mt-14 flex flex-col gap-8 sm:mt-16 md:gap-12 lg:mt-20 lg:gap-16">
          {items.map((item, index) => (
            <div
              key={item.id}
              data-stack-item
              style={{
                top: `calc(5.25rem + ${Math.min(index, 4) * 14}px)`,
                zIndex: index + 1,
              }}
              className="md:sticky"
            >
              <article
                data-stack-card
                className="group grid origin-top grid-cols-1 overflow-hidden rounded-[2rem] border border-white/12 bg-[#171c23] shadow-[0_32px_90px_-34px_rgba(0,0,0,0.75)] will-change-transform md:grid-cols-12"
              >
                <div className="relative overflow-hidden bg-[#0c0f13] md:col-span-6 lg:col-span-7">
                  <div className="aspect-[4/3] w-full overflow-hidden md:aspect-auto md:h-full md:min-h-[380px] lg:min-h-[500px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      data-stack-img
                      src={item.image.src}
                      alt={item.image.alt}
                      className="block size-full object-cover contrast-[1.06] saturate-[0.96] transition-transform duration-700 ease-out will-change-transform group-hover:scale-105"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/35 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#171c23]/30"
                  />
                </div>

                <div className="flex flex-col justify-between gap-6 p-7 sm:p-9 md:col-span-6 md:p-8 lg:col-span-5 lg:gap-8 lg:p-12 xl:p-14">
                  <div className="flex flex-col gap-4 lg:gap-5">
                    {item.eyebrow && (
                      <p className="text-sm font-medium tracking-[0.03em] text-[#8bb1d4] tabular-nums">
                        {item.eyebrow}
                      </p>
                    )}

                    <h3
                      style={{ fontFamily: "var(--font-template1-serif)" }}
                      className="text-3xl leading-[1.04] font-normal tracking-[-0.02em] text-[#f8f5ef] sm:text-4xl md:text-[2.35rem] lg:text-[3rem] xl:text-[3.4rem]"
                    >
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="max-w-md text-[15px] leading-relaxed text-[#f5f2ec]/72 sm:text-base">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {menuHref && (
                    <div className="pt-2">
                      <Link
                        href={menuHref}
                        className="group/link inline-flex items-center gap-2 text-sm font-medium text-white underline-offset-4 transition-colors hover:text-[#8bb1d4] hover:underline focus-visible:ring-2 focus-visible:ring-[#8bb1d4] focus-visible:outline-none sm:text-[15px]"
                      >
                        <span>View on menu</span>
                        <ArrowUpRight className="size-4 stroke-[1.75] transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
