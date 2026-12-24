"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Template2ChromeData } from "./data";
import {
  computeVelocity,
  prefersReducedMotion,
  projectMomentum,
  rubberband,
  T2_DURATION_SETTLE,
  T2_EASE_MOMENTUM,
  T2_EASE_OUT,
  type PointerSample,
} from "./motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

interface Template2HeaderProps {
  data: Template2ChromeData;
}

export function Template2Header({ data }: Template2HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const navContainerRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const indicatorReadyRef = useRef(false);

  // Mobile drawer drag-to-dismiss state (kept in refs for 60fps 1:1 tracking)
  const sheetRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    baseX: number;
    committed: boolean;
    samples: PointerSample[];
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    baseX: 0,
    committed: false,
    samples: [],
  });

  useEffect(() => {
    const updateScrolled = () => {
      setScrolled(window.scrollY > 24);
    };
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
    return () => window.removeEventListener("scroll", updateScrolled);
  }, []);

  const isActive = (href: string) => {
    if (href === data.homeHref) {
      return pathname === href || pathname === `${href}/`;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Full restaurant navigation (brand wordmark links home; Reserve stays the single primary button)
  const navLinks = [
    data.menuHref ? { id: "nav-menu", label: "Menu", href: data.menuHref } : null,
    data.aboutHref ? { id: "nav-about", label: "About", href: data.aboutHref } : null,
    data.eventsHref
      ? { id: "nav-events", label: "Private Events", href: data.eventsHref }
      : null,
    data.blogHref
      ? { id: "nav-blog", label: "Journal", href: data.blogHref }
      : null,
    data.contactHref
      ? { id: "nav-contact", label: "Contact", href: data.contactHref }
      : null,
  ].filter(
    (item): item is { id: string; label: string; href: string } => item !== null
  );

  useGSAP(
    () => {
      const container = navContainerRef.current;
      const indicator = indicatorRef.current;
      if (!container || !indicator) return;

      const syncIndicator = (animate: boolean) => {
        const activeLink = container.querySelector<HTMLElement>(
          '[aria-current="page"]'
        );
        if (!activeLink) {
          gsap.to(indicator, {
            opacity: 0,
            duration: 0.16,
            ease: T2_EASE_OUT,
            overwrite: "auto",
          });
          return;
        }

        const cRect = container.getBoundingClientRect();
        const aRect = activeLink.getBoundingClientRect();
        const x = aRect.left - cRect.left + 12;
        const width = Math.max(0, aRect.width - 24);

        if (!animate || !indicatorReadyRef.current || prefersReducedMotion()) {
          gsap.set(indicator, { x, width, opacity: 1 });
          indicatorReadyRef.current = true;
          return;
        }

        gsap.to(indicator, {
          x,
          width,
          opacity: 1,
          duration: T2_DURATION_SETTLE,
          ease: T2_EASE_OUT,
          overwrite: "auto",
        });
      };

      const frame = requestAnimationFrame(() => syncIndicator(true));
      const observer = new ResizeObserver(() => syncIndicator(false));
      observer.observe(container);

      return () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
      };
    },
    { dependencies: [pathname, navLinks.length], scope: navContainerRef }
  );

  const handleSheetPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const sheet = sheetRef.current;
    if (!sheet) return;
    gsap.killTweensOf(sheet);
    const liveX = Number(gsap.getProperty(sheet, "x")) || 0;
    const computedX = new DOMMatrixReadOnly(
      getComputedStyle(sheet).transform
    ).m41;
    const currentX = Number.isFinite(computedX) ? computedX : liveX;
    dragStateRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      baseX: currentX,
      committed: false,
      samples: [{ pos: event.clientX, time: event.timeStamp }],
    };
  };

  const handleSheetPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    const sheet = sheetRef.current;
    if (!state.active || !sheet || event.pointerId !== state.pointerId) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.committed) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        state.active = false;
        return;
      }
      state.committed = true;
      sheet.dataset.dragging = "true";
      sheet.setPointerCapture?.(event.pointerId);
    }

    const rawX = state.baseX + dx;
    const width = sheet.offsetWidth || 320;
    const nextX = rawX < 0 ? rubberband(rawX, width, 0.45) : rawX;
    gsap.set(sheet, { x: nextX });

    state.samples.push({ pos: event.clientX, time: event.timeStamp });
    if (state.samples.length > 6) state.samples.shift();
  };

  const handleSheetPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    const sheet = sheetRef.current;
    if (!state.active || event.pointerId !== state.pointerId) return;
    state.active = false;

    if (!state.committed || !sheet) return;
    sheet.releasePointerCapture?.(event.pointerId);

    const currentX = Number(gsap.getProperty(sheet, "x")) || 0;
    const velocityX = computeVelocity(state.samples);
    const width = sheet.offsetWidth || 320;
    const projectedX = currentX + projectMomentum(velocityX, 0.992);

    if (projectedX > width * 0.42 || velocityX > 520) {
      gsap.to(sheet, {
        x: width,
        opacity: 0.7,
        duration: 0.24,
        ease: T2_EASE_OUT,
        overwrite: "auto",
        onComplete: () => {
          gsap.set(sheet, { visibility: "hidden" });
          setMobileOpen(false);
          requestAnimationFrame(() => {
            delete sheet.dataset.dragging;
            gsap.set(sheet, { clearProps: "transform,opacity,visibility" });
          });
        },
      });
      return;
    }

    gsap.to(sheet, {
      x: 0,
      duration: 0.36,
      ease: Math.abs(velocityX) > 180 ? T2_EASE_MOMENTUM : T2_EASE_OUT,
      overwrite: "auto",
      onComplete: () => {
        delete sheet.dataset.dragging;
        gsap.set(sheet, { clearProps: "transform" });
      },
    });
  };

  return (
    <header
      data-scrolled={scrolled ? "true" : "false"}
      className="t2-header sticky top-0 z-40 w-full"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[8px] focus:bg-[var(--t2-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--t2-primary-fg)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
      >
        Skip to content
      </a>

      <div className="mx-auto flex min-h-20 w-full max-w-7xl items-center justify-between gap-6 px-6 py-2 sm:px-8 lg:px-12">
        <Link
          href={data.homeHref}
          className="t2-press inline-flex shrink-0 items-center rounded-[6px] px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
        >
          <span className="template2-display text-[24px] leading-none font-semibold tracking-[-0.025em] text-[var(--t2-ink)]">
            {data.brandName}
          </span>
        </Link>

        {/* Quiet desktop navigation with sliding GSAP active underline */}
        <div className="hidden lg:flex lg:items-center lg:gap-5">
          <div ref={navContainerRef} className="relative flex items-center">
            <NavigationMenu viewport={false} className="flex-none">
              <NavigationMenuList className="gap-0.5">
                {navLinks.map((item) => {
                  const active = isActive(item.href);

                  return (
                    <NavigationMenuItem key={item.id}>
                      <NavigationMenuLink
                        asChild
                        className={cn(
                          "t2-press inline-flex min-h-10 flex-row items-center rounded-[8px] px-3 py-2 text-[15px] leading-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
                          active
                            ? "font-medium text-[var(--t2-ink)]"
                            : "font-normal text-[var(--t2-ink-secondary)] hover:bg-[var(--t2-raised)]/65 hover:text-[var(--t2-ink)] focus:bg-[var(--t2-raised)]/65"
                        )}
                      >
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                        >
                          {item.label}
                        </Link>
                      </NavigationMenuLink>
                    </NavigationMenuItem>
                  );
                })}
              </NavigationMenuList>
            </NavigationMenu>

            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 left-0 h-px rounded-full bg-[var(--t2-accent)] opacity-0"
            />
          </div>

          {data.reserveHref && (
            <Button
              asChild
              variant="outline"
              className="t2-btn-primary min-h-10 rounded-[6px] px-4 py-2 text-[15px] font-medium shadow-none"
            >
              <Link href={data.reserveHref}>{data.reserveLabel}</Link>
            </Button>
          )}
        </div>

        {/* Mobile navigation drawer */}
        <div className="lg:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Open navigation menu"
                className="t2-press size-10 rounded-[8px] text-[var(--t2-ink)] hover:bg-[var(--t2-raised)]"
              >
                <Menu className="size-4.5 stroke-[1.5]" />
              </Button>
            </SheetTrigger>
            <SheetContent
              ref={sheetRef}
              side="right"
              overlayClassName="t2-sheet-overlay template2-portal"
              onPointerDown={handleSheetPointerDown}
              onPointerMove={handleSheetPointerMove}
              onPointerUp={handleSheetPointerEnd}
              onPointerCancel={handleSheetPointerEnd}
              className="t2-sheet template2-portal w-80 touch-pan-y border-l border-[var(--t2-border-subtle)] bg-[var(--t2-surface)] p-0 text-[var(--t2-ink)]"
            >
              <SheetHeader className="border-b border-[var(--t2-border-subtle)] px-6 py-5 text-left">
                <span
                  aria-hidden="true"
                  className="mx-auto mb-2.5 h-1 w-9 rounded-full bg-[var(--t2-border-strong)] sm:hidden"
                />
                <SheetTitle className="template2-display text-xl font-medium tracking-[-0.02em] text-[var(--t2-ink)]">
                  {data.brandName}
                </SheetTitle>
              </SheetHeader>

              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1 p-4"
              >
                {navLinks.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <SheetClose key={item.id} asChild>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "t2-press flex min-h-11 items-center gap-2.5 rounded-[8px] px-3 py-2 text-[17px]",
                          active
                            ? "bg-[var(--t2-raised)] font-medium text-[var(--t2-ink)]"
                            : "font-normal text-[var(--t2-ink-secondary)] hover:bg-[var(--t2-raised)]/65 hover:text-[var(--t2-ink)]"
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="flex w-2 shrink-0 items-center justify-center"
                        >
                          {active && (
                            <span className="size-1.5 rounded-full bg-[var(--t2-accent)]" />
                          )}
                        </span>
                        <span>{item.label}</span>
                      </Link>
                    </SheetClose>
                  );
                })}

                {data.reserveHref && (
                  <div className="mt-4 border-t border-[var(--t2-border-subtle)] pt-4">
                    <SheetClose asChild>
                      <Button
                        asChild
                        variant="outline"
                        className="t2-btn-primary min-h-11 w-full rounded-[6px] py-2 text-[15px] font-medium shadow-none"
                      >
                        <Link href={data.reserveHref}>{data.reserveLabel}</Link>
                      </Button>
                    </SheetClose>
                  </div>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
