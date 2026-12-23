"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import gsap from "gsap";
import { Calendar, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Template2GalleryData, Template2GalleryItem } from "./data";
import {
  computeVelocity,
  prefersReducedMotion,
  projectMomentum,
  rubberband,
  T2_DURATION_FAST,
  T2_EASE_MOMENTUM,
  T2_EASE_OUT,
  type PointerSample,
} from "./motion";

const ASPECT_CLASSES: Record<Template2GalleryItem["aspect"], string> = {
  tall: "aspect-[3/4]",
  portrait: "aspect-[4/5]",
  square: "aspect-square",
  landscape: "aspect-[4/3]",
};

interface Template2MasonryGalleryProps {
  data: Template2GalleryData;
}

export function Template2MasonryGallery({
  data,
}: Template2MasonryGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const imageFrameRef = useRef<HTMLDivElement>(null);
  const originRectRef = useRef<DOMRect | null>(null);
  const hasOpenedRef = useRef(false);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    axis: "x" | "y" | null;
    startX: number;
    startY: number;
    samplesX: PointerSample[];
    samplesY: PointerSample[];
  }>({
    active: false,
    pointerId: -1,
    axis: null,
    startX: 0,
    startY: 0,
    samplesX: [],
    samplesY: [],
  });

  const itemCount = data.items.length;
  const selectedItem =
    selectedIndex !== null ? data.items[selectedIndex] ?? null : null;

  const openItem = (index: number, triggerEl: HTMLElement | null) => {
    originRectRef.current = triggerEl?.getBoundingClientRect() ?? null;
    hasOpenedRef.current = false;
    setDirection(1);
    setSelectedIndex(index);
  };

  const stepImage = useCallback(
    (delta: 1 | -1) => {
      if (itemCount <= 1) return;
      setDirection(delta);
      setSelectedIndex((current) => {
        if (current === null) return null;
        return (current + delta + itemCount) % itemCount;
      });
    },
    [itemCount]
  );

  // Keyboard navigation inside lightbox
  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        stepImage(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepImage(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex, stepImage]);

  // Origin-anchored open & directional cross-slide transitions via GSAP
  useEffect(() => {
    if (selectedIndex === null) {
      hasOpenedRef.current = false;
      return;
    }
    const frame = imageFrameRef.current;
    if (!frame || prefersReducedMotion()) {
      hasOpenedRef.current = true;
      return;
    }

    gsap.killTweensOf(frame);

    if (!hasOpenedRef.current && originRectRef.current) {
      hasOpenedRef.current = true;
      const targetRect = frame.getBoundingClientRect();
      const origin = originRectRef.current;
      const dx =
        origin.left + origin.width / 2 - (targetRect.left + targetRect.width / 2);
      const dy =
        origin.top + origin.height / 2 - (targetRect.top + targetRect.height / 2);
      const scale = Math.min(
        1,
        Math.max(0.28, origin.width / Math.max(targetRect.width, 1))
      );

      gsap.fromTo(
        frame,
        { x: dx, y: dy, scale, opacity: 0.7 },
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.36,
          ease: T2_EASE_OUT,
          clearProps: "transform,opacity",
        }
      );
      return;
    }

    hasOpenedRef.current = true;
    gsap.fromTo(
      frame,
      { x: direction * 26, opacity: 0.35 },
      {
        x: 0,
        opacity: 1,
        duration: T2_DURATION_FAST,
        ease: T2_EASE_OUT,
        clearProps: "transform,opacity",
      }
    );
  }, [selectedIndex, direction]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const frame = imageFrameRef.current;
    if (frame) gsap.killTweensOf(frame);
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      axis: null,
      startX: event.clientX,
      startY: event.clientY,
      samplesX: [{ pos: event.clientX, time: event.timeStamp }],
      samplesY: [{ pos: event.clientY, time: event.timeStamp }],
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    const frame = imageFrameRef.current;
    if (!state.active || !frame || event.pointerId !== state.pointerId) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      state.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      frame.setPointerCapture?.(event.pointerId);
    }

    if (state.axis === "x") {
      const nextX =
        itemCount <= 1 ? rubberband(dx, frame.offsetWidth || 400, 0.35) : dx;
      gsap.set(frame, { x: nextX, y: 0, opacity: 1 - Math.min(0.28, Math.abs(dx) / 700) });
      state.samplesX.push({ pos: event.clientX, time: event.timeStamp });
      if (state.samplesX.length > 6) state.samplesX.shift();
    } else {
      const nextY = dy < 0 ? rubberband(dy, frame.offsetHeight || 400, 0.4) : dy;
      gsap.set(frame, {
        x: 0,
        y: nextY,
        scale: 1 - Math.min(0.08, Math.max(0, dy) / 1400),
        opacity: 1 - Math.min(0.45, Math.max(0, dy) / 420),
      });
      state.samplesY.push({ pos: event.clientY, time: event.timeStamp });
      if (state.samplesY.length > 6) state.samplesY.shift();
    }
  };

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    const frame = imageFrameRef.current;
    if (!state.active || event.pointerId !== state.pointerId) return;
    state.active = false;
    if (!frame || !state.axis) return;
    frame.releasePointerCapture?.(event.pointerId);

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (state.axis === "x" && itemCount > 1) {
      const vx = computeVelocity(state.samplesX);
      const projected = dx + projectMomentum(vx, 0.992);
      if (projected < -95 || vx < -460) {
        stepImage(1);
        return;
      }
      if (projected > 95 || vx > 460) {
        stepImage(-1);
        return;
      }
    }

    if (state.axis === "y") {
      const vy = computeVelocity(state.samplesY);
      const projectedY = dy + projectMomentum(vy, 0.992);
      if (projectedY > 140 || vy > 520) {
        gsap.to(frame, {
          y: 120,
          scale: 0.92,
          opacity: 0,
          duration: 0.2,
          ease: T2_EASE_OUT,
          overwrite: "auto",
          onComplete: () => setSelectedIndex(null),
        });
        return;
      }
    }

    gsap.to(frame, {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      duration: 0.34,
      ease: T2_EASE_MOMENTUM,
      overwrite: "auto",
      clearProps: "transform,opacity",
    });
  };

  if (itemCount === 0) return null;

  return (
    <section
      id="gallery"
      aria-label={data.heading}
      data-t2-reveal
      className="mx-auto w-full max-w-7xl border-t border-[var(--t2-border-subtle)] px-6 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28"
    >
      {/* Header row */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col items-start">
          <h2 className="template2-display text-[clamp(2rem,3.6vw,2.875rem)] leading-[1.1] font-normal tracking-[-0.025em] text-[var(--t2-ink)]">
            {data.heading}
          </h2>
          <p className="mt-3 max-w-md text-base leading-[1.6] text-[var(--t2-ink-secondary)] sm:text-[17px]">
            {data.subtitle}
          </p>
        </div>

        {data.ctaHref && (
          <Button
            asChild
            variant="outline"
            className="t2-btn-outline min-h-10 w-fit rounded-[8px] px-4 py-2 text-[15px] font-medium shadow-none"
          >
            <Link
              href={data.ctaHref}
              className="inline-flex items-center gap-2"
            >
              <Calendar className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
              <span>{data.ctaLabel}</span>
            </Link>
          </Button>
        )}
      </div>

      {/* Multi-column masonry layout (mb-6 avoids CSS-column top spacing drift) */}
      <div className="mt-10 columns-1 gap-6 sm:columns-2 lg:columns-3">
        {data.items.map((item, index) => (
          <Card
            key={item.id}
            className="group t2-card t2-card-interactive mb-6 break-inside-avoid gap-0 overflow-hidden rounded-[14px] p-2 ring-0"
          >
            <button
              type="button"
              onClick={(event) => openItem(index, event.currentTarget)}
              aria-label={`View ${item.alt}`}
              className="block w-full rounded-[8px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--t2-surface)]"
            >
              <div
                className={cn(
                  "w-full overflow-hidden rounded-[6px] bg-[var(--t2-raised)]",
                  ASPECT_CLASSES[item.aspect]
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                  className="t2-media-zoom block size-full object-cover"
                />
              </div>

              <div className="flex items-center justify-between gap-3 px-2 pt-2.5 pb-1">
                <span className="truncate text-sm font-medium text-[var(--t2-ink-secondary)]">
                  {item.alt}
                </span>
                <Expand className="size-4 shrink-0 stroke-[1.5] text-[var(--t2-ink-secondary)] transition-colors duration-150 ease-[var(--t2-ease)] group-hover:text-[var(--t2-ink)]" />
              </div>
            </button>
          </Card>
        ))}
      </div>

      {/* Origin-anchored, swipeable lightbox dialog */}
      <Dialog
        open={selectedItem !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedIndex(null);
        }}
      >
        <DialogContent
          overlayClassName="t2-dialog-overlay template2-portal"
          className="t2-dialog template2-portal max-w-3xl gap-3 rounded-[16px] border border-[var(--t2-border-subtle)] bg-[var(--t2-surface)] p-3 text-[var(--t2-ink)] ring-0 sm:max-w-3xl"
        >
          {selectedItem && selectedIndex !== null && (
            <>
              <div
                ref={imageFrameRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
                className="relative touch-none overflow-hidden rounded-[8px] bg-[var(--t2-raised)] select-none"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedItem.src}
                  alt={selectedItem.alt}
                  draggable={false}
                  className="max-h-[72vh] w-full object-cover"
                />

                {itemCount > 1 && (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Previous photograph"
                      onClick={(event) => {
                        event.stopPropagation();
                        stepImage(-1);
                      }}
                      className="t2-btn-outline absolute top-1/2 left-3 size-10 -translate-y-1/2 rounded-full border-[var(--t2-border)] bg-[var(--t2-surface)]/82 backdrop-blur-md"
                    >
                      <ChevronLeft className="size-4 stroke-[1.75]" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Next photograph"
                      onClick={(event) => {
                        event.stopPropagation();
                        stepImage(1);
                      }}
                      className="t2-btn-outline absolute top-1/2 right-3 size-10 -translate-y-1/2 rounded-full border-[var(--t2-border)] bg-[var(--t2-surface)]/82 backdrop-blur-md"
                    >
                      <ChevronRight className="size-4 stroke-[1.75]" />
                    </Button>
                  </>
                )}
              </div>
              <div className="flex items-end justify-between gap-4 px-2 pb-1">
                <div className="min-w-0">
                  <DialogTitle className="template2-display text-xl font-normal tracking-[-0.015em] text-[var(--t2-ink)]">
                    {selectedItem.alt}
                  </DialogTitle>
                  <DialogDescription className="mt-0.5 text-sm text-[var(--t2-ink-secondary)]">
                    {data.eyebrow}
                  </DialogDescription>
                </div>
                {itemCount > 1 && (
                  <span className="shrink-0 text-sm font-medium text-[var(--t2-ink-secondary)] tabular-nums">
                    {selectedIndex + 1} / {itemCount}
                  </span>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
