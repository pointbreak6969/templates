"use client";

import { useEffect, useRef, useState } from "react";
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

      setIsScrolled(currentY > 28);

      if (currentY <= 20) {
        setIsVisible(true);
      } else if (Math.abs(delta) >= 6) {
        setIsVisible(delta < 0 || currentY <= 120);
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
        "sticky top-0 z-40 w-full px-3 pt-2.5 pb-1 transition-transform duration-300 ease-[var(--ease-out)] motion-reduce:transition-none sm:px-6 sm:pt-3 lg:px-10",
        showHeader ? "translate-y-0" : "-translate-y-full"
      )}
    >
      <nav
        aria-label="Primary navigation"
        className={cn(
          "mx-auto grid w-full max-w-[1440px] grid-cols-[1fr_minmax(0,auto)_1fr] items-center rounded-full border px-3 py-2 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-[var(--ease-out)] motion-reduce:transition-none sm:px-5 sm:py-2.5 lg:px-6",
          isScrolled
            ? "border-neutral-900/10 bg-[#f8f6f2]/88 shadow-[0_14px_40px_-22px_rgba(17,20,24,0.28)] backdrop-blur-xl"
            : "border-transparent bg-transparent shadow-none"
        )}
      >
        <div className="justify-self-start">
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="lg"
                aria-label={data.menuButtonLabel}
                className="size-10 rounded-full p-0 text-sm font-medium text-neutral-900 transition-[background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-neutral-900/6 active:scale-[0.97] md:h-11 md:w-auto md:gap-2.5 md:px-4 md:text-[15px]"
              >
                <Menu className="size-[18px] stroke-[1.6]" />
                <span className="hidden md:inline">{data.menuButtonLabel}</span>
              </Button>
            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-[86vw] max-w-sm border-r border-neutral-900/10 bg-[#f8f6f2] p-0 text-neutral-900 duration-300 ease-[var(--ease-drawer)] data-[side=left]:data-open:slide-in-from-left data-[side=left]:data-closed:slide-out-to-left sm:w-96"
            >
              <SheetHeader className="border-b border-neutral-900/10 px-6 py-7 text-left">
                <SheetTitle
                  style={{ fontFamily: "var(--font-template1-serif)" }}
                  className="text-3xl font-medium tracking-[-0.02em] text-neutral-900 sm:text-4xl"
                >
                  {data.brandName}
                </SheetTitle>
                <SheetDescription className="text-sm leading-relaxed text-neutral-600">
                  {data.menuDescription}
                </SheetDescription>
              </SheetHeader>

              <nav
                aria-label="Menu navigation"
                className="flex flex-1 flex-col gap-1 overflow-y-auto p-4"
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
                            "group/nav drawer-nav-item flex h-12 items-center gap-3.5 rounded-xl px-3.5 text-lg font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                            isCurrent
                              ? "bg-neutral-900/5 text-neutral-900"
                              : "text-neutral-600 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-neutral-900/[0.03] [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutral-900"
                          )}
                        >
                          <span className="flex w-5 shrink-0 items-center justify-center">
                            <Icon className="size-[18px] stroke-[1.6] text-neutral-500 transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover/nav:text-[#3f5973]" />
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
                        <div className="ml-6 flex flex-col gap-1 border-l border-neutral-900/10 py-1 pl-5">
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
                                    "flex h-10 items-center rounded-lg px-2 text-[15px] font-medium transition-colors duration-150",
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
                <SheetFooter className="border-t border-neutral-900/10 p-4 md:hidden">
                  <Template1ReserveButton
                    href={data.reserveHref}
                    label={data.reserveButtonLabel}
                    icon={<Calendar className="size-4 stroke-[1.75]" />}
                    onClick={() => setIsMenuOpen(false)}
                    className="h-12 w-full gap-2.5 px-7 text-sm font-medium tracking-[0.04em]"
                  />
                </SheetFooter>
              )}
            </SheetContent>
          </Sheet>
        </div>

        <div className="min-w-0 justify-self-center px-2">
          <Link
            href={data.homeHref}
            style={{ fontFamily: "var(--font-template1-serif)" }}
            className="block max-w-full truncate whitespace-nowrap text-center text-[1.7rem] leading-none font-medium tracking-[-0.025em] text-neutral-900 transition-opacity duration-150 ease-[var(--ease-out)] hover:opacity-70 sm:text-4xl lg:text-[2.6rem]"
          >
            {data.brandName}
          </Link>
        </div>

        <div className="flex items-center justify-self-end">
          {data.reserveHref && (
            <>
              <Button
                asChild
                size="icon"
                aria-label={data.reserveButtonLabel}
                className="size-10 rounded-full border-0 bg-[#14171a] text-white shadow-none transition-colors hover:bg-[#3f5973] md:hidden"
              >
                <Link href={data.reserveHref}>
                  <Calendar className="size-[17px] stroke-[1.6]" />
                </Link>
              </Button>

              <div className="hidden md:block">
                <Template1ReserveButton
                  href={data.reserveHref}
                  label={data.reserveButtonLabel}
                  icon={<Calendar className="size-4 stroke-[1.7]" />}
                  className="h-11 gap-2 px-6 text-[15px]"
                />
              </div>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
