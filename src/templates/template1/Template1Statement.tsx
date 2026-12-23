"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Template1StatementData } from "./data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Template1StatementProps {
  data: Template1StatementData;
}

/**
 * Editorial manifesto featuring inline pill-shaped photography inside
 * display typography, paired with a gentle scroll-scrubbed opacity reveal.
 */
export function Template1Statement({ data }: Template1StatementProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const firstImg = data.images[0] ?? null;
  const secondImg = data.images[1] ?? null;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tokens = gsap.utils.toArray<HTMLElement>("[data-statement-token]");
        if (tokens.length > 0) {
          gsap.fromTo(
            tokens,
            { opacity: 0.16 },
            {
              opacity: 1,
              stagger: 0.08,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 78%",
                end: "center 48%",
                scrub: 0.5,
              },
            }
          );
        }

        gsap.from("[data-statement-body]", {
          y: 18,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: "[data-statement-body]",
            start: "top 88%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const renderWords = (text: string, prefix: string) =>
    text
      .split(/\s+/)
      .filter(Boolean)
      .map((word, index) => (
        <span
          key={`${prefix}-${index}`}
          data-statement-token
          className="inline-block"
        >
          {word}{" "}
        </span>
      ));

  return (
    <section
      ref={sectionRef}
      aria-label="Our approach"
      className="relative w-full bg-[#f8f6f2] py-24 sm:py-32 lg:py-44"
    >
      <div
        aria-hidden="true"
        className="template1-grain pointer-events-none absolute inset-0 opacity-[0.025]"
      />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-5 text-center sm:px-8 lg:px-12">
        <h2
          style={{ fontFamily: "var(--font-template1-serif)" }}
          className="w-full text-[clamp(2.35rem,5.4vw,5.15rem)] leading-[1.08] font-normal tracking-[-0.025em] text-neutral-950"
        >
          {renderWords(data.before, "b")}
          {firstImg && (
            <span
              data-statement-token
              className="group relative mx-1.5 inline-flex h-[0.72em] w-[1.7em] translate-y-[-0.08em] overflow-hidden rounded-full border border-neutral-900/12 align-middle shadow-[0_12px_30px_-14px_rgba(17,20,24,0.45)] sm:mx-2.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={firstImg.src}
                alt={firstImg.alt}
                className="block size-full object-cover contrast-[1.05] transition-transform duration-700 ease-out group-hover:scale-110"
              />
            </span>
          )}{" "}
          {renderWords(data.middle, "m")}
          {secondImg && (
            <span
              data-statement-token
              className="group relative mx-1.5 inline-flex h-[0.72em] w-[1.7em] translate-y-[-0.08em] overflow-hidden rounded-full border border-neutral-900/12 align-middle shadow-[0_12px_30px_-14px_rgba(17,20,24,0.45)] sm:mx-2.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={secondImg.src}
                alt={secondImg.alt}
                className="block size-full object-cover contrast-[1.05] transition-transform duration-700 ease-out group-hover:scale-110"
              />
            </span>
          )}{" "}
          {renderWords(data.after, "a")}
        </h2>

        {data.body && (
          <p
            data-statement-body
            className="mt-8 max-w-2xl text-[15px] leading-relaxed text-neutral-600 sm:mt-10 sm:text-base lg:text-[18px]"
          >
            {data.body}
          </p>
        )}
      </div>
    </section>
  );
}
