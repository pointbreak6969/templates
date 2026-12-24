"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowUpRight, Calendar, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Template2MenuCategoryKey } from "./data";
import { prefersReducedMotion, T2_EASE_OUT } from "./motion";

export interface Template2QuickViewDish {
  id: string;
  name: string;
  description?: string;
  price: string;
  imageUrl: string;
  tag?: {
    label: string;
    tone: "vegan" | "hot";
  } | null;
  badgeText?: string;
  categoryKey?: Template2MenuCategoryKey;
}

interface Template2DishQuickViewProps {
  dish: Template2QuickViewDish | null;
  onOpenChange: (open: boolean) => void;
  menuHref?: string | null;
  reserveHref?: string | null;
  reserveLabel?: string;
  originRect?: DOMRect | null;
}

/**
 * Refined shadcn/ui Dialog quick-view for featured hero dishes and carousel items.
 */
export function Template2DishQuickView({
  dish,
  onOpenChange,
  menuHref,
  reserveHref,
  reserveLabel = "Book a table",
  originRect,
}: Template2DishQuickViewProps) {
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dish) return;
    const frame = mediaRef.current;
    if (!frame || !originRect || prefersReducedMotion()) return;

    const target = frame.getBoundingClientRect();
    const dx =
      originRect.left + originRect.width / 2 - (target.left + target.width / 2);
    const dy =
      originRect.top + originRect.height / 2 - (target.top + target.height / 2);
    const scale = Math.min(
      1,
      Math.max(0.35, originRect.width / Math.max(target.width, 1))
    );

    gsap.fromTo(
      frame,
      { x: dx, y: dy, scale, opacity: 0.72 },
      {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 0.34,
        ease: T2_EASE_OUT,
        clearProps: "transform,opacity",
      }
    );
  }, [dish, originRect]);

  const menuTarget =
    menuHref && dish?.categoryKey ? `${menuHref}#${dish.categoryKey}` : menuHref;

  return (
    <Dialog open={Boolean(dish)} onOpenChange={onOpenChange}>
      <DialogContent
        overlayClassName="t2-dialog-overlay template2-portal"
        className="t2-dialog template2-portal max-w-xl gap-0 overflow-hidden rounded-[16px] border border-[var(--t2-border-subtle)] bg-[var(--t2-surface)] p-3 text-[var(--t2-ink)] ring-0 sm:max-w-xl"
      >
        {dish && (
          <div className="flex flex-col gap-4">
            <div
              ref={mediaRef}
              className="aspect-[16/10] w-full overflow-hidden rounded-[10px] bg-[var(--t2-raised)]"
            >
              {dish.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={dish.imageUrl}
                  alt={dish.name}
                  className="block size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center">
                  <UtensilsCrossed className="size-8 stroke-[1.25] text-[var(--t2-ink-secondary)]" />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 px-2 pb-2">
              <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--t2-ink-secondary)]">
                {dish.tag && (
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--t2-ink)]">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        dish.tag.tone === "hot"
                          ? "bg-[var(--t2-accent-line)]"
                          : "bg-[var(--t2-positive)]"
                      )}
                    />
                    <span>{dish.tag.label}</span>
                  </span>
                )}
                {!dish.tag && dish.badgeText && dish.badgeText !== dish.price && (
                  <span className="font-medium text-[var(--t2-primary)]">
                    {dish.badgeText}
                  </span>
                )}
              </div>

              <div className="flex items-start justify-between gap-4">
                <DialogTitle className="template2-display text-[28px] leading-[1.12] font-medium tracking-[-0.02em] text-[var(--t2-ink)]">
                  {dish.name}
                </DialogTitle>
                {dish.price && (
                  <span className="shrink-0 pt-1 text-lg font-medium text-[var(--t2-ink)] tabular-nums">
                    {dish.price}
                  </span>
                )}
              </div>

              {dish.description ? (
                <DialogDescription className="text-[15px] leading-[1.65] text-[var(--t2-ink-secondary)]">
                  {dish.description}
                </DialogDescription>
              ) : (
                <DialogDescription className="sr-only">
                  Featured dish from our menu
                </DialogDescription>
              )}

              {(reserveHref || menuTarget) && (
                <div className="mt-2 flex flex-wrap items-center gap-2.5 border-t border-[var(--t2-border-subtle)] pt-4">
                  {reserveHref && (
                    <Button
                      asChild
                      variant="outline"
                      className="t2-btn-primary min-h-10 rounded-[6px] px-5 py-2 text-[15px] font-medium shadow-none"
                    >
                      <Link
                        href={reserveHref}
                        className="inline-flex items-center gap-2"
                      >
                        <Calendar className="size-4 stroke-[1.5]" />
                        <span>{reserveLabel}</span>
                      </Link>
                    </Button>
                  )}
                  {menuTarget && (
                    <Button
                      asChild
                      variant="outline"
                      className="t2-btn-outline min-h-10 rounded-[8px] px-4 py-2 text-[15px] font-medium shadow-none"
                    >
                      <Link
                        href={menuTarget}
                        className="inline-flex items-center gap-1.5"
                      >
                        <span>View on menu</span>
                        <ArrowUpRight className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
                      </Link>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
