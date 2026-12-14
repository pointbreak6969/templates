"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface Template7CounterProps {
  value: string;
  className?: string;
}

function parseValue(value: string): { target: number; prefix: string; suffix: string } | null {
  const match = value.trim().match(/^(\D*)(\d+)(.*)$/);
  if (!match) return null;
  return {
    prefix: match[1] ?? "",
    target: Number(match[2]),
    suffix: match[3] ?? "",
  };
}

/** Counter-up animation used by the CaterServ facts band. */
export function Template7Counter({ value, className }: Template7CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const parsed = useMemo(() => parseValue(value), [value]);
  const [display, setDisplay] = useState(parsed ? 0 : null);

  useEffect(() => {
    if (!parsed) return;
    const element = ref.current;
    if (!element) return;

    if (
      typeof IntersectionObserver === "undefined" ||
      typeof requestAnimationFrame === "undefined"
    ) {
      const timeout = setTimeout(() => setDisplay(parsed.target), 0);
      return () => clearTimeout(timeout);
    }

    let frame = 0;
    const start = performance.now();
    const duration = 2000;

    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(parsed.target * eased));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          frame = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [parsed]);

  if (!parsed) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {parsed.prefix}
      {display ?? 0}
      {parsed.suffix}
    </span>
  );
}
