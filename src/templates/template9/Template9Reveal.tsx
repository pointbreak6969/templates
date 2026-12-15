"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Template9RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Lightweight IntersectionObserver reveal wrapper mirroring Foodee's
 * Waypoints + Animate.css fade-in-up entrance.
 */
export function Template9Reveal({
  children,
  className,
  delay = 0,
}: Template9RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      const timer = setTimeout(() => setVisible(true), 0);
      return () => clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -32px 0px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}s` }}
      className={cn("t9-reveal", visible && "is-visible", className)}
    >
      {children}
    </div>
  );
}
