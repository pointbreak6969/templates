"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Calendar,
  Home,
  Info,
  Mail,
  Menu,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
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
  sparkles: Sparkles,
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
        "sticky top-0 z-40 w-full border-b px-5 py-4 transition-[transform,background-color,border-color] duration-250 ease-[var(--ease-out)] motion-reduce:transition-none sm:px-8 sm:py-5",
        showHeader ? "translate-y-0" : "-translate-y-full",
        isScrolled
          ? "border-neutral-200/80 bg-white/95 backdrop-blur-md"
          : "border-transparent bg-white"
      )}
    >
      <nav
        aria-label="Primary navigation"
        className="grid w-full grid-cols-3 items-center"
      >
        <div className="justify-self-start">
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="default"
                className="gap-2.5 rounded-full px-2.5 text-xs font-medium tracking-[0.14em] text-neutral-900 uppercase transition-transform duration-150 ease-[var(--ease-out)] hover:bg-neutral-100 active:scale-[0.97]"
              >
                <Menu className="size-4 stroke-[1.6]" />
                <span>{data.menuButtonLabel}</span>
              </Button>
            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-80 border-r border-neutral-200 bg-white p-0 text-neutral-900 duration-300 ease-[var(--ease-drawer)] data-[side=left]:data-open:slide-in-from-left data-[side=left]:data-closed:slide-out-to-left sm:max-w-xs"
            >
              <SheetHeader className="border-b border-neutral-200 px-6 py-5 text-left">
                <SheetTitle
                  style={{ fontFamily: "var(--font-template1-serif)" }}
                  className="text-2xl font-medium tracking-tight text-neutral-900"
                >
                  {data.brandName}
                </SheetTitle>
                <SheetDescription className="text-xs text-neutral-500">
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

                  return (
                    <div key={item.id} className="flex flex-col">
                      <SheetClose asChild>
                        <Link
                          href={item.href}
                          style={{ animationDelay: `${index * 45}ms` }}
                          aria-current={isCurrent ? "page" : undefined}
                          className={cn(
                            "group/nav drawer-nav-item flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-xs font-medium tracking-[0.12em] uppercase transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                            isCurrent
                              ? "text-neutral-900"
                              : "text-neutral-600 [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutral-900"
                          )}
                        >
                          <Icon className="size-4 stroke-[1.5] text-neutral-500 transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover/nav:text-neutral-900" />
                          <span className="relative inline-block py-0.5">
                            <span>{item.label}</span>
                            <span
                              aria-hidden="true"
                              className={cn(
                                "absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-neutral-900 transition-transform duration-250 ease-[var(--ease-out)] motion-reduce:transition-none",
                                isCurrent
                                  ? "scale-x-100"
                                  : "scale-x-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover/nav:scale-x-100 group-focus-visible/nav:scale-x-100"
                              )}
                            />
                          </span>
                        </Link>
                      </SheetClose>

                      {item.children && item.children.length > 0 && (
                        <div className="ml-7 flex flex-col gap-0.5 border-l border-neutral-200 pl-3">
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
                                    "rounded-md px-2 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors",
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
            </SheetContent>
          </Sheet>
        </div>

        <Link
          href={data.homeHref}
          style={{ fontFamily: "var(--font-template1-serif)" }}
          className="justify-self-center text-center text-2xl font-medium tracking-[-0.02em] text-neutral-900 transition-opacity duration-150 ease-[var(--ease-out)] hover:opacity-75 sm:text-3xl md:text-[34px]"
        >
          {data.brandName}
        </Link>

        <div className="justify-self-end">
          {data.reserveHref && (
            <Template1ReserveButton
              href={data.reserveHref}
              label={data.reserveButtonLabel}
              icon={<Calendar className="size-4 stroke-[1.6]" />}
              className="h-10 gap-2 px-6 text-xs tracking-[0.12em]"
            />
          )}
        </div>
      </nav>
    </header>
  );
}
