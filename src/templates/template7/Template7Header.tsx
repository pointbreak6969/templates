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
import type { Template7ChromeData } from "./data";
import { template7FontClassName, template7RootStyle } from "./fonts";

interface Template7HeaderProps {
  data: Template7ChromeData;
}

export function Template7Header({ data }: Template7HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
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

  const brandWords = data.brandName.trim().split(/\s+/);
  const firstWord = brandWords[0] ?? data.brandName;
  const restWords = brandWords.slice(1).join(" ");

  return (
    <header
      className={cn(
        "sticky top-0 right-0 left-0 z-40 w-full border-b border-black/5 bg-[#FFFCF8] transition-shadow duration-300",
        scrolled && "shadow-[0_2px_16px_rgba(0,0,0,0.08)]"
      )}
    >
      <div className="mx-auto flex h-[76px] w-full max-w-7xl items-center justify-between gap-3 px-6 sm:px-10 lg:px-12">
        <Link
          href={data.homeHref}
          className="flex min-w-0 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a762]"
        >
          <span className="t7-script block truncate text-3xl leading-none font-bold">
            <span className="text-[#d4a762]">{firstWord}</span>
            {restWords && (
              <span className="text-[#050709]"> {restWords}</span>
            )}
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
                        "inline-flex h-10 items-center px-3 text-[15px] font-semibold whitespace-nowrap transition-colors",
                        active
                          ? "text-[#d4a762]"
                          : "text-[#050709] hover:text-[#d4a762]"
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
                className="t7-btn h-11 px-6 text-[13px] shadow-none"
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
                className="size-10 rounded-md text-[#050709] hover:bg-[#d4a762]/15 hover:text-[#d4a762] lg:hidden"
              >
                <Menu className="size-6" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              style={template7RootStyle}
              className={cn(
                template7FontClassName,
                "t7-root w-80 overflow-y-auto border-l border-[#e9e2d6] bg-[#FFFCF8] px-8 py-10 text-[#050709]"
              )}
            >
              <SheetHeader className="text-left">
                <SheetTitle className="t7-script text-3xl font-bold">
                  <span className="text-[#d4a762]">{firstWord}</span>
                  {restWords && <span> {restWords}</span>}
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
                          "rounded-md px-3 py-3 text-sm font-semibold transition-colors",
                          active
                            ? "bg-[#d4a762]/15 text-[#d4a762]"
                            : "text-[#050709] hover:bg-[#d4a762]/10 hover:text-[#d4a762]"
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
                      className="t7-btn mt-4 h-12 w-full rounded-full bg-[#d4a762] text-sm font-semibold text-white shadow-none hover:bg-[#050709] hover:text-[#d4a762]"
                    >
                      <Link href={data.reserveHref}>{data.reserveLabel}</Link>
                    </Button>
                  </SheetClose>
                )}
              </nav>

              {data.footer.location && (
                <div className="mt-auto border-t border-[#e9e2d6] pt-6 text-sm text-[#7d7468]">
                  <p className="font-semibold text-[#050709]">
                    {data.footer.location.branchName}
                  </p>
                  <p className="mt-1">
                    {[data.footer.location.addressLine1, data.footer.location.cityLine]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  {data.footer.location.phone && (
                    <a
                      href={`tel:${data.footer.location.phone}`}
                      className="mt-2 block tabular-nums hover:text-[#d4a762]"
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
