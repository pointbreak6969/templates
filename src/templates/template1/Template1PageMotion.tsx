"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Template1PageMotionProps {
  children: ReactNode;
  className?: string;
}

/**
 * Shared GSAP entrance controller for template1 subpages.
 * Animates `[data-page-reveal]` on mount and `[data-section-reveal]` once as
 * sections enter the viewport, while honoring `prefers-reduced-motion`.
 */
export function Template1PageMotion({
  children,
  className,
}: Template1PageMotionProps) {
  const scopeRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heroItems = gsap.utils.toArray<HTMLElement>("[data-page-reveal]");
        if (heroItems.length > 0) {
          gsap.from(heroItems, {
            y: 22,
            opacity: 0,
            duration: 0.78,
            stagger: 0.07,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });
        }

        const revealSections = gsap.utils.toArray<HTMLElement>(
          "[data-section-reveal]"
        );
        revealSections.forEach((section) => {
          gsap.from(section, {
            y: 24,
            opacity: 0,
            duration: 0.75,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: section,
              start: "top 86%",
              once: true,
            },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: scopeRef }
  );

  return (
    <div ref={scopeRef} className={cn("w-full max-w-full overflow-x-clip", className)}>
      {children}
    </div>
  );
}
