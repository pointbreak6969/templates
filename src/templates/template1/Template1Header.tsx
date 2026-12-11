"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Calendar,
  CalendarDays,
  Home,
  Info,
  Mail,
  Menu,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Template1ChromeData, Template1NavItem } from "./data";
import { Template1ReserveButton } from "./Template1ReserveButton";

const navIcons: Record<Template1NavItem["icon"], typeof Home> = {
  home: Home,
  info: Info,
  utensils: UtensilsCrossed,
  calendar: Calendar,
  mail: Mail,
  book: BookOpen,
  sparkles: CalendarDays,
};

interface Template1HeaderProps {
  data: Template1ChromeData;
}

export function Template1Header({ data }: Template1HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const lastScrollY = useRef(0);
  const pathname = usePathname();

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    let frameId = 0;

    const updateOnScroll = () => {
      frameId = 0;
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastScrollY.current;

      setIsScrolled(currentY > 24);

      if (currentY <= 16) {
        setIsVisible(true);
      } else if (Math.abs(delta) >= 6) {
        setIsVisible(delta < 0 || currentY <= 80);
      }

      lastScrollY.current = currentY;
    };

    const handleScroll = () => {
      if (frameId === 0) {
        frameId = window.requestAnimationFrame(updateOnScroll);
      }
    };

    updateOnScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  const showHeader = isVisible || isMenuOpen;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b bg-white transition-[transform,border-color] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none",
        showHeader ? "translate-y-0" : "-translate-y-full",
        isScrolled ? "border-neutral-900/8" : "border-transparent"
      )}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto grid w-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-6 py-4 sm:px-10 lg:px-12"
      >
        <div
          className="fx-fade-item justify-self-start"
          style={{ "--i": 0 } as CSSProperties}
        >
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="lg"
                aria-label={data.menuButtonLabel}
                className="size-11 rounded-full p-0 text-base font-medium text-neutral-900 transition-[background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-neutral-100 active:scale-[0.98] md:h-11 md:w-auto md:gap-2.5 md:px-4 md:text-lg"
              >
                <Menu className="size-5 stroke-[1.5]" />
                <span className="hidden md:inline">{data.menuButtonLabel}</span>
              </Button>
            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-80 border-r border-neutral-900/8 bg-white p-0 text-neutral-900 duration-300 ease-[var(--ease-drawer)] data-[side=left]:data-open:slide-in-from-left data-[side=left]:data-closed:slide-out-to-left sm:w-96 sm:max-w-sm"
            >
              <SheetHeader className="border-b border-neutral-900/8 px-6 py-6 text-left">
                <SheetTitle
                  style={{ fontFamily: "var(--font-template1-serif)" }}
                  className="text-3xl font-medium text-neutral-900"
                >
                  {data.brandName}
                </SheetTitle>
                <SheetDescription className="text-sm text-neutral-600">
                  {data.menuDescription}
                </SheetDescription>
              </SheetHeader>

              <nav
                aria-label="Menu navigation"
                className="flex flex-col gap-1 p-4"
              >
                {data.navItems.map((item, index) => {
                  const Icon = navIcons[item.icon];
                  const isCurrent = pathname === item.href;
                  const hideOnMobile =
                    item.id === "nav-reserve" && Boolean(data.reserveHref);

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "flex-col",
                        hideOnMobile ? "hidden md:flex" : "flex"
                      )}
                    >
                      <SheetClose asChild>
                        <Link
                          href={item.href}
                          style={{ animationDelay: `${index * 40}ms` }}
                          aria-current={isCurrent ? "page" : undefined}
                          className={cn(
                            "group/nav drawer-nav-item flex h-11 items-center gap-3 rounded-lg px-3 text-lg font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                            isCurrent
                              ? "text-neutral-900"
                              : "text-neutral-600 [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutral-900"
                          )}
                        >
                          <span className="flex w-5 shrink-0 items-center justify-center">
                            <Icon className="size-5 stroke-[1.5] text-neutral-500 transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover/nav:text-neutral-900" />
                          </span>
                          <span className="relative inline-block py-1">
                            <span>{item.label}</span>
                            <span
                              aria-hidden="true"
                              className={cn(
                                "absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-[#3f5973] transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none",
                                isCurrent
                                  ? "scale-x-100"
                                  : "scale-x-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover/nav:scale-x-100 group-focus-visible/nav:scale-x-100"
                              )}
                            />
                          </span>
                        </Link>
                      </SheetClose>

                      {item.children && item.children.length > 0 && (
                        <div className="ml-5 flex flex-col gap-1 border-l border-neutral-900/8 pl-6">
                          {item.children.map((child) => {
                            const isChildCurrent = pathname === child.href;
                            return (
                              <SheetClose key={child.href} asChild>
                                <Link
                                  href={child.href}
                                  aria-current={
                                    isChildCurrent ? "page" : undefined
                                  }
                                  className={cn(
                                    "flex h-10 items-center rounded-lg px-2 text-base font-medium transition-colors duration-150",
                                    isChildCurrent
                                      ? "text-neutral-900"
                                      : "text-neutral-500 hover:text-neutral-900"
                                  )}
                                >
                                  {child.label}
                                </Link>
                              </SheetClose>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>

              {data.reserveHref && (
                <SheetFooter className="border-t border-neutral-200 p-4 md:hidden">
                  <Template1ReserveButton
                    href={data.reserveHref}
                    label={data.reserveButtonLabel}
                    icon={<Calendar className="size-5 stroke-[1.6]" />}
                    onClick={() => setIsMenuOpen(false)}
                    className="h-12 w-full gap-2.5 px-8 text-base tracking-[0.14em]"
                  />
                </SheetFooter>
              )}
            </SheetContent>
          </Sheet>
        </div>

        <div
          className="fx-fade-item justify-self-center"
          style={{ "--i": 1 } as CSSProperties}
        >
          <Link
            href={data.homeHref}
            style={{ fontFamily: "var(--font-template1-serif)" }}
            className="block text-center text-3xl font-medium text-neutral-900 transition-opacity duration-150 ease-[var(--ease-out)] hover:opacity-75 sm:text-4xl lg:text-5xl"
          >
            {data.brandName}
          </Link>
        </div>

        <div
          className="fx-fade-item hidden justify-self-end md:block"
          style={{ "--i": 2 } as CSSProperties}
        >
          {data.reserveHref && (
            <Template1ReserveButton
              href={data.reserveHref}
              label={data.reserveButtonLabel}
              icon={<Calendar className="size-5 stroke-[1.5]" />}
              className="h-11 gap-2.5 px-6 text-base sm:h-12 sm:px-7 sm:text-lg"
            />
          )}
        </div>
      </nav>
    </header>
  );
}
