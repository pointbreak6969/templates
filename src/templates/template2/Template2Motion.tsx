"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  prefersReducedMotion,
  T2_DURATION_REVEAL,
  T2_DURATION_SETTLE,
  T2_EASE_OUT,
} from "./motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

interface Template2MotionProps {
  children: ReactNode;
}

/**
 * Choreographs Template 2 hero entrance and gentle ScrollTrigger reveals using GSAP.
 * Respects prefers-reduced-motion by skipping all spatial transforms.
 */
export function Template2Motion({ children }: Template2MotionProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heroItems = root.querySelectorAll<HTMLElement>("[data-t2-hero-item]");
        const heroMedia = root.querySelector<HTMLElement>("[data-t2-hero-media]");
        const heroPreview = root.querySelector<HTMLElement>("[data-t2-hero-preview]");
        const heroChips = root.querySelectorAll<HTMLElement>("[data-t2-hero-chip]");

        if (heroItems.length > 0 || heroMedia || heroPreview) {
          const tl = gsap.timeline({
            defaults: { ease: T2_EASE_OUT },
          });

          if (heroItems.length > 0) {
            tl.from(
              heroItems,
              {
                y: 14,
                opacity: 0,
                duration: 0.52,
                stagger: 0.055,
                clearProps: "transform,opacity",
              },
              0
            );
          }

          if (heroMedia) {
            tl.from(
              heroMedia,
              {
                y: 12,
                scale: 0.985,
                opacity: 0,
                duration: 0.62,
                clearProps: "transform,opacity",
              },
              0.04
            );
          }

          if (heroPreview) {
            tl.from(
              heroPreview,
              {
                y: 10,
                opacity: 0,
                duration: 0.48,
                clearProps: "transform,opacity",
              },
              0.18
            );
          }

          if (heroChips.length > 0) {
            tl.from(
              heroChips,
              {
                y: 6,
                opacity: 0,
                duration: 0.36,
                stagger: 0.045,
                clearProps: "transform,opacity",
              },
              0.24
            );
          }
        }

        const revealSections = root.querySelectorAll<HTMLElement>("[data-t2-reveal]");
        revealSections.forEach((section) => {
          const rect = section.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.94) {
            return;
          }
          gsap.from(section, {
            y: 16,
            opacity: 0,
            duration: T2_DURATION_REVEAL,
            ease: T2_EASE_OUT,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: section,
              start: "top 90%",
              once: true,
            },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="flex flex-1 flex-col">
      {children}
    </div>
  );
}

/**
 * Floating segmented-control indicator that glides behind the active Radix tab.
 * Mount directly inside a `relative` `<TabsList>` container.
 */
export function Template2TabIndicator() {
  const pillRef = useRef<HTMLSpanElement>(null);
  const initializedRef = useRef(false);

  useGSAP(
    () => {
      const pill = pillRef.current;
      const list = pill?.parentElement;
      if (!pill || !list) return;

      const position = (animate: boolean) => {
        const activeTab = list.querySelector<HTMLElement>(
          '[role="tab"][aria-selected="true"], [role="tab"][data-state="active"], [role="tab"][data-active]'
        );
        if (!activeTab) {
          gsap.set(pill, { opacity: 0 });
          return;
        }

        const listRect = list.getBoundingClientRect();
        const tabRect = activeTab.getBoundingClientRect();
        const x = tabRect.left - listRect.left;
        const y = tabRect.top - listRect.top;
        const width = tabRect.width;
        const height = tabRect.height;

        if (!animate || !initializedRef.current || prefersReducedMotion()) {
          gsap.set(pill, { x, y, width, height, opacity: 1 });
          initializedRef.current = true;
          return;
        }

        gsap.to(pill, {
          x,
          y,
          width,
          height,
          opacity: 1,
          duration: T2_DURATION_SETTLE,
          ease: T2_EASE_OUT,
          overwrite: "auto",
        });
      };

      const frame = requestAnimationFrame(() => position(false));

      const mutationObserver = new MutationObserver(() => position(true));
      mutationObserver.observe(list, {
        attributes: true,
        subtree: true,
        attributeFilter: ["aria-selected", "data-state", "data-active"],
      });

      const resizeObserver = new ResizeObserver(() => position(false));
      resizeObserver.observe(list);

      return () => {
        cancelAnimationFrame(frame);
        mutationObserver.disconnect();
        resizeObserver.disconnect();
      };
    },
    { scope: pillRef }
  );

  return (
    <span
      ref={pillRef}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-0 rounded-[6px] bg-[var(--t2-surface)] opacity-0 shadow-[0_1px_2px_rgba(48,38,45,0.08),inset_0_1px_0_rgba(255,255,255,0.85)]"
    />
  );
}
