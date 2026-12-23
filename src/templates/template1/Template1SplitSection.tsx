"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import type { Template1SplitFeatureData } from "./data";
import { Template1ReserveButton } from "./Template1ReserveButton";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Template1SplitSectionProps {
  data: Template1SplitFeatureData;
  imagePosition: "left" | "right";
  surface?: "white" | "alabaster";
}

/**
 * Editorial split chapter powered by GSAP Image Scale & Fade Scroll.
 * Sections without imagery render as a deep charcoal architectural CTA band.
 */
export function Template1SplitSection({
  data,
  imagePosition,
  surface = "white",
}: Template1SplitSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const mediaWrapRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (mediaWrapRef.current && imgRef.current) {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: mediaWrapRef.current,
              start: "top 96%",
              end: "bottom -12%",
              scrub: 0.5,
            },
          });

          tl.fromTo(
            mediaWrapRef.current,
            { scale: 0.86, opacity: 0.45 },
            { scale: 1, opacity: 1, duration: 0.36, ease: "power1.out" }
          )
            .to(mediaWrapRef.current, { scale: 1, opacity: 1, duration: 0.34 })
            .to(mediaWrapRef.current, {
              scale: 0.95,
              opacity: 0.35,
              duration: 0.3,
              ease: "power1.in",
            });

          gsap.fromTo(
            imgRef.current,
            { scale: 1.07 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: mediaWrapRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }

        if (copyRef.current) {
          gsap.from(copyRef.current, {
            y: 26,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: copyRef.current,
              start: "top 86%",
              once: true,
            },
          });
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const isImageRight = imagePosition === "right";
  const hasImage = Boolean(data.image?.src);

  return (
    <section
      id={data.id}
      ref={sectionRef}
      aria-label={data.heading}
      className={cn(
        "relative w-full py-16 sm:py-24 lg:py-32",
        surface === "alabaster" ? "bg-[#f8f6f2]" : "bg-white"
      )}
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {hasImage && data.image ? (
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-20">
            <div
              className={cn(
                "lg:col-span-7",
                isImageRight ? "lg:order-2" : "lg:order-1"
              )}
            >
              <div
                ref={mediaWrapRef}
                className="group relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border border-neutral-900/10 bg-neutral-100 shadow-[0_28px_80px_-42px_rgba(17,20,24,0.35)] will-change-transform sm:aspect-[16/11]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={imgRef}
                  src={data.image.src}
                  alt={data.image.alt}
                  className="block size-full object-cover contrast-[1.04] saturate-[0.96] transition-transform duration-700 ease-out will-change-transform group-hover:scale-105"
                />
              </div>
            </div>

            <div
              ref={copyRef}
              className={cn(
                "flex flex-col items-start text-left lg:col-span-5",
                isImageRight ? "lg:order-1 lg:pr-6" : "lg:order-2 lg:pl-6"
              )}
            >
              {data.eyebrow && (
                <p className="text-sm font-medium tracking-[0.02em] text-[#3f5973]">
                  {data.eyebrow}
                </p>
              )}

              <h2
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className="mt-3 max-w-lg text-[clamp(2.35rem,4.2vw,4.15rem)] leading-[1.03] font-normal tracking-[-0.025em] text-neutral-950 text-balance"
              >
                {data.heading}
              </h2>

              {data.description && (
                <p className="mt-5 max-w-md text-[15px] leading-relaxed text-neutral-600 sm:text-base lg:text-[17px]">
                  {data.description}
                </p>
              )}

              {data.ctaHref && data.ctaLabel && (
                <div className="mt-8">
                  <Template1ReserveButton
                    href={data.ctaHref}
                    label={data.ctaLabel}
                    className="h-12 px-8 text-[15px]"
                  />
                </div>
              )}
            </div>
          </div>
        ) : (
          <div
            ref={copyRef}
            className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#111418] px-7 py-16 text-center text-[#f6f3ee] sm:px-14 sm:py-22 lg:px-20 lg:py-28"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_65%_at_50%_0%,rgba(139,177,212,0.22),transparent_65%)]"
            />
            <div
              aria-hidden="true"
              className="template1-grain pointer-events-none absolute inset-0 opacity-[0.04]"
            />

            <div className="relative mx-auto flex max-w-3xl flex-col items-center">
              {data.eyebrow && (
                <p className="text-sm font-medium tracking-[0.03em] text-[#8bb1d4]">
                  {data.eyebrow}
                </p>
              )}
              <h2
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className="mt-3 text-[clamp(2.35rem,4.5vw,4.35rem)] leading-[1.03] font-normal tracking-[-0.025em] text-white text-balance"
              >
                {data.heading}
              </h2>
              {data.description && (
                <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#f6f3ee]/75 sm:text-base lg:text-[17px]">
                  {data.description}
                </p>
              )}
              {data.ctaHref && data.ctaLabel && (
                <div className="mt-9">
                  <Template1ReserveButton
                    href={data.ctaHref}
                    label={data.ctaLabel}
                    className="h-12 px-9 text-[15px]"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
