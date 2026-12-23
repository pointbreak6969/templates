"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Template1HeroProps {
  welcomePrefix: string;
  headline: string;
  subhead: string;
  heroImage: { src: string; alt: string } | null;
  menuHref: string | null;
  viewMenuLabel: string;
  reserveHref?: string | null;
  reserveLabel?: string;
}

/**
 * Editorial Split hero architecture: generous negative space, ultra-wide
 * horizontal H1 locked to 2-3 lines across breakpoints, two high-contrast CTAs,
 * and subtle GSAP scroll-scrubbed image depth.
 */
export function Template1Hero({
  welcomePrefix,
  headline,
  subhead,
  heroImage,
  menuHref,
  viewMenuLabel,
  reserveHref,
  reserveLabel = "Reserve a table",
}: Template1HeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-hero-reveal]", {
          y: 26,
          opacity: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });

        if (imgRef.current && mediaRef.current) {
          gsap.fromTo(
            imgRef.current,
            { scale: 1.07, yPercent: 0 },
            {
              scale: 1,
              yPercent: 0,
              duration: 1.2,
              ease: "power3.out",
            }
          );

          gsap.to(imgRef.current, {
            yPercent: 8,
            scale: 1.05,
            ease: "none",
            scrollTrigger: {
              trigger: mediaRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          });
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const hasImage = Boolean(heroImage?.src);
  const primaryHref = reserveHref ?? menuHref;
  const primaryLabel = reserveHref ? reserveLabel : viewMenuLabel;
  const secondaryHref = reserveHref && menuHref ? menuHref : null;
  const secondaryLabel = viewMenuLabel;

  return (
    <section
      ref={sectionRef}
      aria-label="Welcome"
      className="relative w-full bg-[#f8f6f2] pt-8 pb-16 sm:pt-12 sm:pb-24 lg:pt-14 lg:pb-28 xl:pt-16 xl:pb-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(62%_60%_at_18%_18%,rgba(139,177,212,0.16),transparent_65%),radial-gradient(48%_50%_at_86%_80%,rgba(63,89,115,0.09),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="template1-grain pointer-events-none absolute inset-0 opacity-[0.03]"
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div
          className={cn(
            "grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16",
            !hasImage && "text-center"
          )}
        >
          <div
            className={cn(
              "flex flex-col",
              hasImage
                ? "items-start lg:col-span-6"
                : "items-center lg:col-span-10 lg:col-start-2"
            )}
          >
            {welcomePrefix && (
              <p
                data-hero-reveal
                className="text-sm font-medium tracking-[0.02em] text-[#3f5973] sm:text-[15px]"
              >
                {welcomePrefix}
              </p>
            )}

            <h1
              data-hero-reveal
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className={cn(
                "mt-4 w-full text-[clamp(3rem,5.2vw,5.4rem)] leading-[0.98] font-medium tracking-[-0.03em] text-neutral-950 text-balance",
                hasImage ? "max-w-4xl lg:max-w-5xl" : "max-w-6xl"
              )}
            >
              {headline}
            </h1>

            {subhead && (
              <p
                data-hero-reveal
                className={cn(
                  "mt-6 max-w-lg text-[15px] leading-relaxed text-neutral-600 sm:mt-7 sm:text-base lg:text-[17px]",
                  !hasImage && "max-w-xl"
                )}
              >
                {subhead}
              </p>
            )}

            {(primaryHref || secondaryHref) && (
              <div
                data-hero-reveal
                className={cn(
                  "mt-8 flex flex-wrap items-center gap-3.5 sm:mt-10",
                  !hasImage && "justify-center"
                )}
              >
                {primaryHref && (
                  <Button
                    asChild
                    size="lg"
                    className="h-12 rounded-full border-0 bg-[#14171a] px-7 text-[15px] font-medium text-white shadow-none transition-[background-color,transform] duration-200 ease-[var(--ease-out)] hover:bg-[#3f5973] active:scale-[0.98] sm:h-13 sm:px-8"
                  >
                    <Link href={primaryHref} className="inline-flex items-center gap-2">
                      <span>{primaryLabel}</span>
                      <ArrowUpRight className="size-4 stroke-[1.75]" />
                    </Link>
                  </Button>
                )}

                {secondaryHref && (
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="h-12 rounded-full border-neutral-900/20 bg-white/80 px-7 text-[15px] font-medium text-neutral-950 shadow-none backdrop-blur-sm transition-[background-color,border-color,color,transform] duration-200 ease-[var(--ease-out)] hover:border-neutral-950 hover:bg-neutral-950 hover:text-white active:scale-[0.98] sm:h-13 sm:px-8"
                  >
                    <Link href={secondaryHref}>{secondaryLabel}</Link>
                  </Button>
                )}
              </div>
            )}
          </div>

          {hasImage && heroImage && (
            <div className="lg:col-span-6">
              <div
                ref={mediaRef}
                className="group relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border border-neutral-900/10 bg-neutral-200 shadow-[0_32px_90px_-40px_rgba(17,20,24,0.38)] sm:aspect-[16/11] lg:aspect-[5/4] xl:aspect-[10/9]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={imgRef}
                  src={heroImage.src}
                  alt={heroImage.alt}
                  className="block size-full scale-[1.03] object-cover contrast-[1.04] saturate-[0.96] will-change-transform"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-neutral-950/18 via-transparent to-white/10"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
