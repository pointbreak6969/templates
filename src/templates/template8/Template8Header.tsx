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
import type { Template8ChromeData } from "./data";
import { template8FontClassName, template8RootStyle } from "./fonts";

interface Template8HeaderProps {
  data: Template8ChromeData;
  transparent?: boolean;
}

export function Template8Header({
  data,
  transparent = true,
}: Template8HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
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
        "fixed top-0 right-0 left-0 z-40 w-full transition-all duration-300",
        isOverlay
          ? "bg-transparent py-2"
          : "border-b border-[#f3e6da] bg-white/95 shadow-[0_10px_25px_rgba(0,0,0,0.06)] backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-4 px-6 sm:px-10 lg:px-12">
        <Link
          href={data.homeHref}
          className="flex min-w-0 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6ad86]"
        >
          <span
            className={cn(
              "t8-serif block truncate text-2xl font-bold tracking-tight transition-colors sm:text-[28px]",
              isOverlay ? "text-white" : "text-[#2c3033]"
            )}
          >
            {data.brandName}
          </span>
        </Link>

        <NavigationMenu viewport={false} className="hidden lg:flex">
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
                        "inline-flex h-10 items-center px-3.5 text-[13px] font-medium tracking-[0.06em] uppercase whitespace-nowrap transition-colors",
                        isOverlay
                          ? active
                            ? "text-[#d6ad86]"
                            : "text-white hover:text-[#d6ad86]"
                          : active
                            ? "text-[#d6ad86]"
                            : "text-[#2c3033] hover:text-[#d6ad86]"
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

        <div className="flex shrink-0 items-center gap-2">
          {data.reserveHref && (
            <div className="hidden lg:block">
              <Button
                asChild
                className="t8-btn h-11 rounded-none bg-[#d6ad86] px-6 text-xs font-medium tracking-[0.08em] text-white uppercase shadow-none hover:bg-[#ffb830] hover:text-white"
              >
                <Link href={data.reserveHref}>{data.reserveLabel}</Link>
              </Button>
            </div>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Open navigation menu"
                className={cn(
                  "size-10 rounded-none lg:hidden",
                  isOverlay
                    ? "text-white hover:bg-white/10 hover:text-[#d6ad86]"
                    : "text-[#2c3033] hover:bg-[#f6f5f1] hover:text-[#d6ad86]"
                )}
              >
                <Menu className="size-6" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              style={template8RootStyle}
              className={cn(
                template8FontClassName,
                "t8-root w-80 overflow-y-auto border-l border-[#f3e6da] bg-white px-8 py-10 text-[#2c3033]"
              )}
            >
              <SheetHeader className="px-0 text-left">
                <SheetTitle className="t8-serif text-2xl font-bold text-[#2c3033]">
                  {data.brandName}
                </SheetTitle>
              </SheetHeader>

              <nav className="mt-8 flex flex-col gap-1 pb-6">
                {data.navItems.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <SheetClose asChild key={item.id}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "px-3 py-3 text-xs font-semibold tracking-[0.08em] uppercase transition-colors",
                          active
                            ? "bg-[#f6f5f1] text-[#d6ad86]"
                            : "text-[#2c3033] hover:bg-[#f6f5f1] hover:text-[#d6ad86]"
                        )}
                      >
                        {item.label}
                      </Link>
                    </SheetClose>
                  );
                })}

                {data.reserveHref && (
                  <SheetClose asChild>
                    <Button
                      asChild
                      className="t8-btn mt-4 h-12 w-full rounded-none bg-[#d6ad86] text-xs font-medium tracking-[0.08em] text-white uppercase shadow-none hover:bg-[#ffb830] hover:text-white"
                    >
                      <Link href={data.reserveHref}>{data.reserveLabel}</Link>
                    </Button>
                  </SheetClose>
                )}
              </nav>

              {data.footer.location && (
                <div className="mt-auto border-t border-[#f3e6da] pt-6 text-sm text-[#555555]">
                  <p className="t8-serif font-semibold text-[#2c3033]">
                    {data.footer.location.branchName}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#7f7f7f]">
                    {[data.footer.location.addressLine1, data.footer.location.cityLine]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  {data.footer.location.phone && (
                    <a
                      href={`tel:${data.footer.location.phone}`}
                      className="mt-2 block text-xs font-medium text-[#d6ad86] tabular-nums hover:text-[#2c3033]"
                    >
                      {data.footer.location.phone}
                    </a>
                  )}
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
