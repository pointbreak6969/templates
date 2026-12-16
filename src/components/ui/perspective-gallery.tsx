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

interface GalleryCardProps {
  item: GalleryItem;
  isActive: boolean;
  onClick: () => void;
  headingStyle?: React.CSSProperties;
}

/**
 * Shared gallery card rendering used by both the mobile horizontal scroll strip
 * and the desktop 3D perspective stage.
 */
function GalleryCard({
  item,
  isActive,
  onClick,
  headingStyle,
}: GalleryCardProps) {
  return (
    <button
      type="button"
      aria-label={`${item.title}, ${item.subtitle}`}
      aria-current={isActive}
      onClick={onClick}
      className="group relative block size-full overflow-hidden rounded-3xl border border-white/20 text-left shadow-xl shadow-black/20 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:shadow-2xl"
      style={{
        background: `radial-gradient(120% 90% at 25% 15%, oklch(0.88 0.13 ${item.hue}), transparent 55%), radial-gradient(100% 80% at 85% 90%, oklch(0.55 0.17 ${item.hue + 40}), transparent 60%), oklch(0.28 0.05 ${item.hue + 20})`,
      }}
    >
      {item.imageSrc && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.imageSrc}
            alt={item.imageAlt ?? item.title}
            className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        </>
      )}

      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0",
          item.imageSrc
            ? "bg-gradient-to-t from-black/75 via-black/15 to-black/10"
            : "opacity-30 mix-blend-overlay [background-image:repeating-linear-gradient(115deg,transparent_0_14px,rgba(255,255,255,.35)_14px_15px)]"
        )}
      />

      {!item.imageSrc && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent"
        />
      )}

      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-5 pt-14 text-white">
        <span
          style={headingStyle}
          className="block text-xl leading-tight font-medium tracking-tight sm:text-2xl"
        >
          {item.title}
        </span>
        <span className="mt-1 block text-xs text-white/80">
          {item.subtitle}
        </span>
      </span>
    </button>
  );
}

interface GalleryControlsProps {
  active: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  className?: string;
}

function GalleryControls({
  active,
  total,
  onPrev,
  onNext,
  className,
}: GalleryControlsProps) {
  return (
    <div className={cn("mt-6 flex items-center gap-4 md:mt-10", className)}>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Previous"
        onClick={onPrev}
        disabled={active === 0}
        className="size-10 rounded-full border-neutral-300 bg-white text-neutral-900 transition-[background-color,transform,opacity] duration-150 ease-[var(--ease-out)] hover:bg-neutral-100 active:scale-90 disabled:opacity-30"
      >
        <ChevronLeft className="size-4" />
      </Button>

      <p
        className="w-16 text-center text-sm tabular-nums text-neutral-500"
        aria-live="polite"
      >
        {active + 1} / {total}
      </p>

      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Next"
        onClick={onNext}
        disabled={active === total - 1}
        className="size-10 rounded-full border-neutral-300 bg-white text-neutral-900 transition-[background-color,transform,opacity] duration-150 ease-[var(--ease-out)] hover:bg-neutral-100 active:scale-90 disabled:opacity-30"
      >
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}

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
  const [mobileActive, setMobileActive] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const mobileStrip = useRef<HTMLDivElement>(null);
  const pos = useRef(active);
  const target = useRef(active);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const mobileCards = useRef<(HTMLDivElement | null)[]>([]);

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

  const scrollMobileTo = (idx: number) => {
    const next = clamp(idx);
    const strip = mobileStrip.current;
    const card = mobileCards.current[next];
    setMobileActive(next);
    if (!strip || !card) return;
    strip.scrollTo({
      left: card.offsetLeft - (strip.clientWidth - card.clientWidth) / 2,
      behavior: "smooth",
    });
  };

  const handleMobileScroll = () => {
    const strip = mobileStrip.current;
    if (!strip) return;
    const center = strip.scrollLeft + strip.clientWidth / 2;
    let closest = 0;
    let minDist = Infinity;
    mobileCards.current.forEach((card, i) => {
      if (!card) return;
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      const dist = Math.abs(center - cardCenter);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    });
    setMobileActive(closest);
  };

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
        "relative flex w-full flex-col items-center justify-center overflow-hidden bg-background px-6 py-20 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:min-h-[620px]",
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

      {/* Mobile native horizontal scroll-snap strip */}
      <div
        ref={mobileStrip}
        onScroll={handleMobileScroll}
        className="-mx-6 mt-8 flex w-[calc(100%+3rem)] snap-x snap-mandatory gap-4 overflow-x-auto px-6 py-4 [-ms-overflow-style:none] [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
      >
        {items.map((it, i) => (
          <div
            key={`${it.imageSrc ?? it.title}-${i}`}
            ref={(el) => {
              mobileCards.current[i] = el;
            }}
            className="h-80 w-[72vw] max-w-[18rem] shrink-0 snap-center"
          >
            <GalleryCard
              item={it}
              isActive={i === mobileActive}
              onClick={() => scrollMobileTo(i)}
              headingStyle={headingStyle}
            />
          </div>
        ))}
      </div>

      {/* Desktop 3D perspective stage */}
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
        className="relative mt-12 hidden h-96 w-full max-w-5xl [perspective:1400px] [transform-style:preserve-3d] md:block"
      >
        {items.map((it, i) => (
          <div
            key={`${it.imageSrc ?? it.title}-${i}`}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className="absolute top-0 left-1/2 h-full w-[min(17rem,42vw)] -ml-[min(8.5rem,21vw)] will-change-transform"
          >
            <GalleryCard
              item={it}
              isActive={i === active}
              onClick={() => setActive(i)}
              headingStyle={headingStyle}
            />
          </div>
        ))}
      </div>

      <GalleryControls
        active={mobileActive}
        total={items.length}
        onPrev={() => scrollMobileTo(mobileActive - 1)}
        onNext={() => scrollMobileTo(mobileActive + 1)}
        className="md:hidden"
      />

      <GalleryControls
        active={active}
        total={items.length}
        onPrev={() => setActive((a) => clamp(a - 1))}
        onNext={() => setActive((a) => clamp(a + 1))}
        className="hidden md:flex"
      />
    </section>
  );
}
