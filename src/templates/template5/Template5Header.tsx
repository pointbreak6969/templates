"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
import type { Template5ChromeData } from "./data";

interface Template5HeaderProps {
  data: Template5ChromeData;
  transparent?: boolean;
}

export function Template5Header({
  data,
  transparent = false,
}: Template5HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === data.homeHref) {
      return pathname === href || pathname === `${href}/`;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const isOverlay = transparent && !scrolled;

  return (
    <header
      className={cn(
        "z-40 w-full transition-all duration-300",
        transparent ? "fixed top-0 right-0 left-0" : "sticky top-0",
        isOverlay
          ? "bg-transparent py-3"
          : "bg-white/98 py-1 shadow-[0_10px_15px_rgba(25,25,25,0.08)] backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-12">
        <Link
          href={data.homeHref}
          className="flex shrink-0 items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5600]"
        >
          {data.logoUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={data.logoUrl}
              alt={data.brandName}
              className={cn(
                "h-9 w-auto max-w-[140px] object-contain",
                isOverlay && "rounded bg-white/90 px-2 py-1"
              )}
            />
          ) : null}
          <span
            className={cn(
              "t5-heading text-2xl font-bold tracking-tight transition-colors",
              isOverlay ? "text-white" : "text-[#212025]"
            )}
          >
            {data.brandName}
          </span>
        </Link>

        <div className="hidden items-center gap-6 lg:flex">
          <NavigationMenu viewport={false}>
            <NavigationMenuList className="gap-1">
              {data.navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <NavigationMenuItem key={item.id}>
                    <NavigationMenuLink asChild>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "t5-heading inline-flex h-10 items-center px-4 text-base font-medium capitalize whitespace-nowrap transition-colors",
                          isOverlay
                            ? active
                              ? "text-[#ff5600]"
                              : "text-white hover:text-[#ff5600]"
                            : active
                              ? "text-[#ff5600]"
                              : "text-[#091a23] hover:text-[#ff5600]"
                        )}
                      >
                        {item.label}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                );
              })}
            </NavigationMenuList>
          </NavigationMenu>

          {data.headerAction && (
            <Button
              asChild
              variant="outline"
              className={cn(
                "h-12 rounded-[5px] border-[#ff5600] px-7 text-sm font-medium shadow-none transition-colors hover:bg-[#ff5600] hover:text-white",
                isOverlay
                  ? "bg-transparent text-white"
                  : "bg-transparent text-[#464d65]"
              )}
            >
              <Link href={data.headerAction.href}>{data.headerAction.label}</Link>
            </Button>
          )}
        </div>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Open menu"
              className={cn(
                "lg:hidden",
                isOverlay
                  ? "text-white hover:bg-white/10 hover:text-[#ff5600]"
                  : "text-[#212025] hover:bg-neutral-100 hover:text-[#ff5600]"
              )}
            >
              <Menu className="size-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80 bg-white text-[#212025]">
            <SheetHeader className="border-b border-neutral-200 pb-4 text-left">
              <SheetTitle className="t5-heading text-xl font-bold text-[#212025]">
                {data.brandName}
              </SheetTitle>
            </SheetHeader>
            <nav className="mt-6 flex flex-col gap-2">
              {data.navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <SheetClose asChild key={item.id}>
                    <Link
                      href={item.href}
                      className={cn(
                        "t5-heading rounded-[5px] px-3 py-2.5 text-base font-medium transition-colors",
                        active
                          ? "bg-[#ff5600]/10 text-[#ff5600]"
                          : "text-[#091a23] hover:bg-neutral-100 hover:text-[#ff5600]"
                      )}
                    >
                      {item.label}
                    </Link>
                  </SheetClose>
                );
              })}

              {data.headerAction && (
                <SheetClose asChild>
                  <Button
                    asChild
                    className="mt-4 h-12 rounded-[6px] bg-[#ff5600] text-sm font-medium text-white hover:bg-[#e74d00]"
                  >
                    <Link href={data.headerAction.href}>
                      {data.headerAction.label}
                    </Link>
                  </Button>
                </SheetClose>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
