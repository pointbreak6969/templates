"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import type { Template1MenuCategory } from "./data";

const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)";
const SCROLL_INTERRUPT_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
]);

function ViewMenuButton({ label, href }: { label: string; href: string }) {
  return (
    <Button
      asChild
      className="h-11 rounded-full bg-[#4b6a88] px-8 text-sm font-medium text-white shadow-none transition-[background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-[#3f5973] active:scale-[0.98] sm:h-12 sm:px-10"
    >
      <Link href={href}>{label}</Link>
    </Button>
  );
}

interface CategoryLabelProps {
  category: Template1MenuCategory;
  isActive: boolean;
  onSelect: () => void;
  titleClassName?: string;
  showIndicator?: boolean;
  indicatorDirection?: 1 | -1;
  centered?: boolean;
}

function CategoryTrigger({
  category,
  isActive,
  onSelect,
  titleClassName,
  showIndicator = true,
  indicatorDirection = 1,
  centered = false,
}: CategoryLabelProps) {
  const indicatorOriginClass = isActive
    ? indicatorDirection > 0
      ? "origin-top"
      : "origin-bottom"
    : indicatorDirection > 0
      ? "origin-bottom"
      : "origin-top";

  return (
    <div
      className={cn(
        "relative",
        centered ? "flex flex-col items-center" : "pl-6"
      )}
    >
      {showIndicator && !centered && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-y-0 left-0 w-[2px] bg-[#3f5973] transition-[transform,opacity] duration-300 ease-[var(--ease-out)] motion-reduce:transition-none",
            indicatorOriginClass,
            isActive ? "scale-y-100 opacity-100" : "scale-y-0 opacity-0"
          )}
        />
      )}

      <Button
        type="button"
        variant="ghost"
        onClick={onSelect}
        aria-current={isActive ? "step" : undefined}
        className={cn(
          "h-auto w-full flex-col items-start justify-start gap-2 rounded-none border-0 bg-transparent p-0 text-left whitespace-normal shadow-none transition-opacity duration-300 ease-[var(--ease-out)] hover:bg-transparent active:translate-y-0 motion-reduce:transition-none",
          isActive
            ? "opacity-100"
            : "opacity-65 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-90"
        )}
      >
        <span
          style={{ fontFamily: "var(--font-template1-serif)" }}
          className={cn(
            "leading-none font-normal tracking-[-0.02em] transition-colors duration-300 ease-[var(--ease-out)]",
            isActive ? "text-neutral-900" : "text-neutral-400",
            titleClassName
          )}
        >
          {category.title}
        </span>
        <span
          className={cn(
            "max-w-md text-base leading-snug font-normal transition-colors duration-300 ease-[var(--ease-out)] sm:text-lg",
            isActive ? "text-neutral-700" : "text-neutral-400"
          )}
        >
          {category.description}
        </span>
      </Button>

      {showIndicator && centered && (
        <span
          aria-hidden="true"
          className={cn(
            "mt-2.5 h-[2px] w-10 origin-center bg-[#3f5973] transition-[transform,opacity] duration-300 ease-[var(--ease-out)] motion-reduce:transition-none",
            isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
          )}
        />
      )}
    </div>
  );
}

interface Template1MenuShowcaseProps {
  categories: Template1MenuCategory[];
  viewMenuLabel: string;
  menuHref?: string | null;
}

export function Template1MenuShowcase({
  categories,
  viewMenuLabel,
  menuHref,
}: Template1MenuShowcaseProps) {
  const categoryCount = categories.length;
  const [activeState, setActiveState] = useState<{
    index: number;
    direction: 1 | -1;
  }>({ index: 0, direction: 1 });
  const activeIndex = activeState.index;
  const activeDirection = activeState.direction;

  const desktopContainerRef = useRef<HTMLDivElement | null>(null);
  const desktopListWrapperRef = useRef<HTMLDivElement | null>(null);
  const desktopItemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const desktopIndicatorRef = useRef<HTMLSpanElement | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const hasPositionedIndicatorRef = useRef(false);
  const prevIndicatorIndexRef = useRef(0);
  const mobileCardRefs = useRef<(HTMLElement | null)[]>([]);
  const rafIdRef = useRef<number | null>(null);
  const scrollLockCleanupRef = useRef<(() => void) | null>(null);

  const updateActiveIndex = useCallback((nextIndex: number) => {
    setActiveState((prev) => {
      if (prev.index === nextIndex) return prev;
      return {
        index: nextIndex,
        direction: nextIndex > prev.index ? 1 : -1,
      };
    });
  }, []);

  const positionDesktopIndicator = useCallback(
    (index: number, animate: boolean) => {
      const indicator = desktopIndicatorRef.current;
      const activeItem = desktopItemRefs.current[index];
      if (!indicator || !activeItem) return;

      const top = activeItem.offsetTop;
      const height = activeItem.offsetHeight;
      if (height <= 0) {
        hasPositionedIndicatorRef.current = false;
        return;
      }

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (
        !animate ||
        !hasPositionedIndicatorRef.current ||
        prefersReducedMotion
      ) {
        indicator.style.transition = "none";
      } else {
        const stepDelta = Math.abs(index - prevIndicatorIndexRef.current);
        const durationMs = Math.min(460, 260 + Math.max(1, stepDelta) * 45);
        indicator.style.transition = `transform ${durationMs}ms var(--ease-in-out)`;
      }

      indicator.style.transform = `translate3d(0, ${top}px, 0) scaleY(${height})`;
      indicator.style.opacity = "1";
      hasPositionedIndicatorRef.current = true;
      prevIndicatorIndexRef.current = index;
    },
    []
  );

  useLayoutEffect(() => {
    activeIndexRef.current = activeIndex;
    positionDesktopIndicator(activeIndex, true);
  }, [activeIndex, positionDesktopIndicator]);

  useEffect(() => {
    const wrapper = desktopListWrapperRef.current;
    if (!wrapper) return;

    let isInitialObserve = true;
    const reposition = () => {
      positionDesktopIndicator(activeIndexRef.current, false);
    };

    const resizeObserver = new ResizeObserver(() => {
      if (isInitialObserve) {
        isInitialObserve = false;
        return;
      }
      reposition();
    });
    resizeObserver.observe(wrapper);

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) reposition();
    });

    return () => {
      cancelled = true;
      resizeObserver.disconnect();
    };
  }, [positionDesktopIndicator]);

  const syncActiveIndexFromScroll = useCallback(() => {
    if (scrollLockCleanupRef.current !== null || categoryCount === 0) return;

    const isDesktop = window.matchMedia(DESKTOP_MEDIA_QUERY).matches;

    if (isDesktop) {
      const container = desktopContainerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const scrollableDistance = rect.height - window.innerHeight;
      if (scrollableDistance <= 0) {
        updateActiveIndex(0);
        return;
      }

      const progress = Math.min(1, Math.max(0, -rect.top / scrollableDistance));
      const nextIndex = Math.min(
        categoryCount - 1,
        Math.floor(progress * categoryCount)
      );
      updateActiveIndex(nextIndex);
      return;
    }

    const viewportCenter = window.innerHeight / 2;
    const maxScrollY = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const atPageBottom = window.scrollY >= maxScrollY - 2;

    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    mobileCardRefs.current.forEach((card, index) => {
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.top + rect.height / 2;
      const distance = Math.abs(cardCenter - viewportCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    if (atPageBottom) {
      const lastCard = mobileCardRefs.current[categoryCount - 1];
      if (lastCard) {
        const lastRect = lastCard.getBoundingClientRect();
        const lastCenter = lastRect.top + lastRect.height / 2;
        if (lastRect.top < window.innerHeight && lastCenter > viewportCenter) {
          closestIndex = categoryCount - 1;
        }
      }
    }

    updateActiveIndex(closestIndex);
  }, [categoryCount, updateActiveIndex]);

  const scheduleSync = useCallback(() => {
    if (scrollLockCleanupRef.current !== null) return;
    if (rafIdRef.current !== null) return;

    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      syncActiveIndexFromScroll();
    });
  }, [syncActiveIndexFromScroll]);

  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);

    syncActiveIndexFromScroll();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });
    mediaQuery.addEventListener("change", scheduleSync);

    return () => {
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      mediaQuery.removeEventListener("change", scheduleSync);

      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }

      scrollLockCleanupRef.current?.();
      scrollLockCleanupRef.current = null;
    };
  }, [scheduleSync, syncActiveIndexFromScroll]);

  if (categoryCount === 0) return null;
  const hasAnyImages = categories.some((c) => Boolean(c.image?.src));

  if (!hasAnyImages) {
    return (
      <section
        id="menu"
        aria-label="Dining categories"
        className="mx-auto mt-16 w-full max-w-5xl px-6 pb-20 sm:mt-20 sm:px-10 lg:px-12"
      >
        <div className="grid grid-cols-1 gap-8 rounded-2xl border border-neutral-900/8 bg-neutral-50/60 p-8 sm:grid-cols-2 sm:p-12">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex flex-col gap-2 border-b border-neutral-900/8 pb-6 last:border-b-0 sm:last:border-b"
            >
              <h2
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className="text-3xl font-medium text-neutral-900 sm:text-4xl"
              >
                {category.title}
              </h2>
              {category.description && (
                <p className="text-base leading-relaxed text-neutral-600">
                  {category.description}
                </p>
              )}
            </div>
          ))}
        </div>
        {menuHref && (
          <div className="mt-8 flex justify-center">
            <ViewMenuButton label={viewMenuLabel} href={menuHref} />
          </div>
        )}
      </section>
    );
  }

  const scrollToCategory = (index: number) => {
    scrollLockCleanupRef.current?.();
    scrollLockCleanupRef.current = null;

    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    const isDesktop = window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const maxScrollY = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );

    let rawTargetTop: number | null = null;

    if (isDesktop) {
      const container = desktopContainerRef.current;
      if (container) {
        const rect = container.getBoundingClientRect();
        const containerTop = window.scrollY + rect.top;
        const scrollableDistance = Math.max(0, rect.height - window.innerHeight);
        const targetProgress = (index + 0.5) / categoryCount;
        rawTargetTop = containerTop + targetProgress * scrollableDistance;
      }
    } else {
      const card = mobileCardRefs.current[index];
      if (card) {
        const rect = card.getBoundingClientRect();
        rawTargetTop =
          window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2;
      }
    }

    updateActiveIndex(index);

    if (rawTargetTop === null) return;

    const targetTop = Math.min(maxScrollY, Math.max(0, rawTargetTop));
    if (Math.abs(targetTop - window.scrollY) <= 2) return;

    if (prefersReducedMotion) {
      window.scrollTo({ top: targetTop, behavior: "auto" });
      return;
    }

    let initialTimer: number | null = null;
    let earlyScrollEndTimer: number | null = null;
    let stillnessTimer: number | null = null;
    let maxTimer: number | null = null;
    let ignoreEarlyScrollEnd = true;

    const clearLock = () => {
      if (initialTimer !== null) {
        window.clearTimeout(initialTimer);
        initialTimer = null;
      }
      if (earlyScrollEndTimer !== null) {
        window.clearTimeout(earlyScrollEndTimer);
        earlyScrollEndTimer = null;
      }
      if (stillnessTimer !== null) {
        window.clearTimeout(stillnessTimer);
        stillnessTimer = null;
      }
      if (maxTimer !== null) {
        window.clearTimeout(maxTimer);
        maxTimer = null;
      }
      window.removeEventListener("scroll", onLockedScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("wheel", onUserInterrupt);
      window.removeEventListener("touchstart", onUserInterrupt);
      window.removeEventListener("keydown", onKeyInterrupt);

      if (scrollLockCleanupRef.current === clearLock) {
        scrollLockCleanupRef.current = null;
      }
    };

    const onScrollSettled = () => {
      clearLock();
      syncActiveIndexFromScroll();
    };

    const onScrollEnd = () => {
      if (ignoreEarlyScrollEnd && Math.abs(window.scrollY - targetTop) > 2) {
        return;
      }
      onScrollSettled();
    };

    const onUserInterrupt = () => {
      clearLock();
      scheduleSync();
    };

    const onKeyInterrupt = (event: KeyboardEvent) => {
      if (!SCROLL_INTERRUPT_KEYS.has(event.key)) return;
      if (
        event.key === " " &&
        event.target instanceof HTMLElement &&
        event.target.closest("button, a, input, textarea, select")
      ) {
        return;
      }
      onUserInterrupt();
    };

    const onLockedScroll = () => {
      if (initialTimer !== null) {
        window.clearTimeout(initialTimer);
        initialTimer = null;
      }

      if (Math.abs(window.scrollY - targetTop) <= 2) {
        onScrollSettled();
        return;
      }

      if (stillnessTimer !== null) {
        window.clearTimeout(stillnessTimer);
      }
      stillnessTimer = window.setTimeout(onScrollSettled, 160);
    };

    scrollLockCleanupRef.current = clearLock;
    earlyScrollEndTimer = window.setTimeout(() => {
      ignoreEarlyScrollEnd = false;
      earlyScrollEndTimer = null;
    }, 80);
    initialTimer = window.setTimeout(onScrollSettled, 220);
    maxTimer = window.setTimeout(onScrollSettled, 1500);

    window.addEventListener("scroll", onLockedScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd, { passive: true });
    window.addEventListener("wheel", onUserInterrupt, { passive: true });
    window.addEventListener("touchstart", onUserInterrupt, { passive: true });
    window.addEventListener("keydown", onKeyInterrupt);

    window.scrollTo({
      top: targetTop,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="menu"
      aria-label="Dining categories"
      className="mx-auto mt-20 w-full max-w-7xl px-6 pb-20 sm:mt-28 sm:px-10 lg:px-12"
    >
      {/* Desktop sticky scroll-driven showcase */}
      <div
        ref={desktopContainerRef}
        className="relative hidden h-[280svh] lg:block"
      >
        <div className="sticky top-0 flex h-screen w-full items-center">
          <div className="grid w-full grid-cols-12 items-center gap-12">
            <div className="col-span-5 flex flex-col items-start">
              <div ref={desktopListWrapperRef} className="relative w-full">
                <span
                  ref={desktopIndicatorRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-px w-[2px] origin-top bg-[#3f5973] opacity-0 will-change-transform motion-reduce:transition-none"
                />

                <ol className="flex w-full flex-col gap-6">
                  {categories.map((category, index) => (
                    <li
                      key={category.id}
                      ref={(el) => {
                        desktopItemRefs.current[index] = el;
                      }}
                    >
                      <CategoryTrigger
                        category={category}
                        isActive={index === activeIndex}
                        onSelect={() => scrollToCategory(index)}
                        titleClassName="text-5xl xl:text-6xl"
                        showIndicator={false}
                      />
                    </li>
                  ))}
                </ol>
              </div>

              {menuHref && (
                <div className="mt-8 pl-6">
                  <ViewMenuButton label={viewMenuLabel} href={menuHref} />
                </div>
              )}
            </div>

            <div className="relative col-span-7 aspect-square w-full overflow-hidden rounded-2xl border border-neutral-900/8 bg-neutral-100">
              {categories.map((category, index) => {
                const isActive = index === activeIndex;
                return (
                  <div
                    key={category.id}
                    aria-hidden={!isActive}
                    className={cn(
                      "absolute inset-0 h-full w-full transition-opacity duration-300 ease-[var(--ease-out)] motion-reduce:transition-none",
                      isActive
                        ? "z-10 opacity-100"
                        : "pointer-events-none z-0 opacity-0"
                    )}
                  >
                    {category.image?.src ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={category.image.src}
                        alt={category.image.alt}
                        className="block h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-neutral-100 p-8 text-center">
                        <span
                          style={{ fontFamily: "var(--font-template1-serif)" }}
                          className="text-4xl font-medium text-neutral-500"
                        >
                          {category.title}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & tablet scroll-reveal stack */}
      <div className="flex flex-col gap-12 lg:hidden">
        {categories.map((category, index) => {
          const isActive = index === activeIndex;
          return (
            <article
              key={category.id}
              ref={(el) => {
                mobileCardRefs.current[index] = el;
              }}
              className="flex flex-col items-center gap-4 text-center"
            >
              <CategoryTrigger
                category={category}
                isActive={isActive}
                onSelect={() => scrollToCategory(index)}
                titleClassName="text-4xl sm:text-5xl"
                indicatorDirection={activeDirection}
                centered
              />

              {category.image?.src && (
                <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-neutral-900/8 bg-neutral-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={category.image.src}
                    alt={category.image.alt}
                    className={cn(
                      "block h-full w-full object-cover transition-opacity duration-300 ease-[var(--ease-out)] motion-reduce:transition-none",
                      isActive ? "opacity-100" : "opacity-85"
                    )}
                  />
                </div>
              )}
            </article>
          );
        })}

        {menuHref && (
          <div className="flex justify-center">
            <ViewMenuButton label={viewMenuLabel} href={menuHref} />
          </div>
        )}
      </div>
    </section>
  );
}
