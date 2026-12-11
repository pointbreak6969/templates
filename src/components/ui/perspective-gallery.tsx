"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type GalleryItem = {
  title: string;
  subtitle: string;
  hue: number;
  imageSrc?: string;
  imageAlt?: string;
};

const defaults: GalleryItem[] = [
  { title: "Dawn", subtitle: "Warm light, long shadows", hue: 40 },
  { title: "Tide", subtitle: "Slow blues and greens", hue: 200 },
  { title: "Ember", subtitle: "Low glow, high contrast", hue: 20 },
  { title: "Moss", subtitle: "Soft, quiet, organic", hue: 140 },
  { title: "Dusk", subtitle: "Rose into charcoal", hue: 350 },
  { title: "Sand", subtitle: "Dry, bright, minimal", hue: 85 },
];

export function PerspectiveGallery({
  eyebrow,
  title = "Your work, front and centre.",
  description = "Move the pointer across the strip, or use the arrow keys.",
  items = defaults,
  className,
  headingStyle,
  headingClassName,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  items?: GalleryItem[];
  className?: string;
  headingStyle?: React.CSSProperties;
  headingClassName?: string;
}) {
  const [active, setActive] = useState(Math.floor(items.length / 2));
  const stage = useRef<HTMLDivElement>(null);
  const pos = useRef(active);
  const target = useRef(active);
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    target.current = active;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let activeLoop = true;

    const applyTransforms = () => {
      const w = Math.min(280, (stage.current?.clientWidth ?? 800) * 0.46);
      cards.current.forEach((el, i) => {
        if (!el) return;
        const d = i - pos.current;
        const a = Math.min(Math.abs(d), 3);
        el.style.transform = `translate3d(${d * w * 0.74}px,0,${-a * 110}px) rotateY(${Math.max(-1, Math.min(1, -d)) * Math.min(a, 1.4) * 38}deg) scale(${1 - a * 0.04})`;
        el.style.opacity = String(1 - Math.min(a / 3.4, 0.85));
        el.style.zIndex = String(100 - Math.round(a * 10));
      });
    };

    const step = () => {
      if (!activeLoop) return;
      const diff = target.current - pos.current;
      if (reduce || Math.abs(diff) <= 0.002) {
        pos.current = target.current;
        applyTransforms();
        return;
      }
      pos.current += diff * 0.14;
      applyTransforms();
      raf = requestAnimationFrame(step);
    };

    applyTransforms();
    raf = requestAnimationFrame(step);

    const onResize = () => applyTransforms();
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      activeLoop = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [active, items.length]);

  const clamp = (n: number) => Math.max(0, Math.min(items.length - 1, n));

  return (
    <section
      aria-roledescription="carousel"
      aria-label={title}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") setActive((a) => clamp(a + 1));
        if (e.key === "ArrowLeft") setActive((a) => clamp(a - 1));
      }}
      className={cn(
        "relative flex min-h-[600px] w-full flex-col items-center justify-center overflow-hidden bg-background px-6 py-20 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-10 lg:px-12",
        className
      )}
    >
      {eyebrow && (
        <span className="mb-3 text-xs font-medium text-neutral-500 sm:text-sm">
          {eyebrow}
        </span>
      )}

      <h2
        style={headingStyle}
        className={cn(
          "max-w-3xl text-center text-4xl leading-tight font-medium tracking-[-0.02em] text-balance sm:text-6xl",
          headingClassName
        )}
      >
        {title}
      </h2>

      <p className="mt-4 max-w-xl text-center text-sm text-muted-foreground sm:text-base">
        {description}
      </p>

      <div
        ref={stage}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          setActive(
            clamp(
              Math.round(((e.clientX - r.left) / r.width) * (items.length - 1))
            )
          );
        }}
        className="relative mt-12 h-80 w-full max-w-5xl [perspective:1400px] [transform-style:preserve-3d] sm:h-96"
      >
        {items.map((it, i) => (
          <div
            key={it.title}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className="absolute top-0 left-1/2 h-full w-[min(15.5rem,54vw)] -ml-[min(7.75rem,27vw)] will-change-transform sm:w-[min(17rem,42vw)] sm:-ml-[min(8.5rem,21vw)]"
          >
            <button
              type="button"
              aria-label={`${it.title}, ${it.subtitle}`}
              aria-current={i === active}
              onClick={() => setActive(i)}
              className="group relative block size-full overflow-hidden rounded-2xl border border-neutral-900/12 bg-[#1c1a18] text-left shadow-lg shadow-black/15 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {it.imageSrc && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={it.imageSrc}
                  alt={it.imageAlt ?? it.title}
                  className="absolute inset-0 size-full object-cover"
                />
              )}

              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
              />

              <span className="absolute inset-x-0 bottom-0 p-5 pt-12 text-white">
                <span
                  style={headingStyle}
                  className="block text-xl leading-tight font-medium sm:text-2xl"
                >
                  {it.title}
                </span>
                <span className="mt-1 block text-xs text-white/80">
                  {it.subtitle}
                </span>
              </span>
            </button>
          </div>
        ))}
      </div>

      <div className="mt-10 flex items-center gap-4">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Previous"
          onClick={() => setActive((a) => clamp(a - 1))}
          disabled={active === 0}
          className="size-10 rounded-full border-neutral-300 bg-white text-neutral-900 transition-[background-color,transform,opacity] duration-150 ease-[var(--ease-out)] hover:bg-neutral-100 active:scale-[0.98] disabled:opacity-30"
        >
          <ChevronLeft className="size-4 stroke-[1.5]" />
        </Button>

        <p
          className="w-16 text-center text-sm tabular-nums text-neutral-500"
          aria-live="polite"
        >
          {active + 1} / {items.length}
        </p>

        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Next"
          onClick={() => setActive((a) => clamp(a + 1))}
          disabled={active === items.length - 1}
          className="size-10 rounded-full border-neutral-300 bg-white text-neutral-900 transition-[background-color,transform,opacity] duration-150 ease-[var(--ease-out)] hover:bg-neutral-100 active:scale-[0.98] disabled:opacity-30"
        >
          <ChevronRight className="size-4 stroke-[1.5]" />
        </Button>
      </div>
    </section>
  );
}
