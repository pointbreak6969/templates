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
import type { Template4ChromeData } from "./data";

interface Template4HeaderProps {
  data: Template4ChromeData;
}

export function Template4Header({ data }: Template4HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 120);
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

  const brandParts = data.brandName.trim().split(/\s+/);
  const firstWord = brandParts[0] ?? data.brandName;
  const restWords = brandParts.slice(1).join(" ");

  return (
    <>
      {/* Taste.it top utility strip (desktop) */}
      <div className="pointer-events-auto absolute top-0 right-0 left-0 z-40 hidden py-2.5 text-xs text-white/80 lg:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-4">
            {data.topBar.phone && (
              <p className="tabular-nums">
                <span className="text-white/55">Phone no: </span>
                <a
                  href={`tel:${data.topBar.phone}`}
                  className="text-white transition-colors hover:text-[#e52b34]"
                >
                  {data.topBar.phone}
                </a>
              </p>
            )}
            {data.topBar.email && (
              <p>
                <span className="text-white/55">or email us: </span>
                <a
                  href={`mailto:${data.topBar.email}`}
                  className="text-white transition-colors hover:text-[#e52b34]"
                >
                  {data.topBar.email}
                </a>
              </p>
            )}
          </div>

          <div className="flex items-center gap-6">
            <p className="text-white/80 tabular-nums">
              {data.topBar.hoursSummary}
            </p>
            {data.footer.socials.length > 0 && (
              <div className="flex items-center gap-3">
                {data.footer.socials.slice(0, 3).map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-medium tracking-wider text-white/80 uppercase transition-colors hover:text-[#e52b34]"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Taste.it navbar */}
      <header
        className={cn(
          "right-0 left-0 z-50 transition-all duration-200",
          scrolled
            ? "fixed top-0 bg-white shadow-[0_2px_14px_rgba(0,0,0,0.08)]"
            : "relative bg-black lg:absolute lg:top-11 lg:bg-transparent"
        )}
      >
        <div
          className={cn(
            "mx-auto flex h-16 max-w-6xl items-center justify-between px-6 lg:h-[68px]",
            !scrolled && "lg:rounded-[4px] lg:bg-black/45"
          )}
        >
          <Link
            href={data.homeHref}
            className="text-xl font-black tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e52b34]"
          >
            <span className={scrolled ? "text-black" : "text-white"}>
              {firstWord}
            </span>
            {restWords && (
              <span className="text-[#e52b34]">.{restWords}</span>
            )}
          </Link>

          <div className="hidden items-center gap-2 lg:flex">
            <NavigationMenu viewport={false}>
              <NavigationMenuList className="gap-0.5">
                {data.navItems.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <NavigationMenuItem key={item.id}>
                      <NavigationMenuLink asChild>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "inline-flex h-10 items-center px-3.5 text-[12px] font-medium tracking-[0.08em] uppercase transition-colors",
                            active
                              ? "text-[#e52b34]"
                              : scrolled
                                ? "text-black/80 hover:text-[#e52b34]"
                                : "text-white hover:text-[#e52b34]"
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

            {data.reserveHref && (
              <Button
                asChild
                className="ml-2 h-9 rounded-[2px] border-0 bg-[#e52b34] px-4 text-[12px] font-semibold tracking-wider text-white uppercase shadow-none transition-colors hover:bg-[#c82028]"
              >
                <Link href={data.reserveHref}>{data.reserveLabel}</Link>
              </Button>
            )}
          </div>

          {/* Mobile Drawer */}
          <div className="flex items-center gap-2 lg:hidden">
            {data.reserveHref && (
              <Button
                asChild
                size="sm"
                className="h-8 rounded-[2px] border-0 bg-[#e52b34] px-3 text-[11px] font-semibold tracking-wider text-white uppercase shadow-none hover:bg-[#c82028]"
              >
                <Link href={data.reserveHref}>Book</Link>
              </Button>
            )}

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation menu"
                  className={cn(
                    "size-9 rounded-[2px]",
                    scrolled
                      ? "text-black hover:bg-black/5"
                      : "text-white hover:bg-white/10"
                  )}
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[300px] border-l border-white/10 bg-[#1a1a1a] px-6 py-6 text-white"
              >
                <SheetHeader className="border-b border-white/10 px-0 pb-4 text-left">
                  <SheetTitle className="text-xl font-black text-white">
                    {firstWord}
                    {restWords && (
                      <span className="text-[#e52b34]">.{restWords}</span>
                    )}
                  </SheetTitle>
                </SheetHeader>

                <nav
                  aria-label="Mobile navigation"
                  className="mt-6 flex flex-col gap-1"
                >
                  {data.navItems.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <SheetClose asChild key={item.id}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "rounded-[2px] px-3 py-2.5 text-sm font-medium tracking-wider uppercase transition-colors",
                            active
                              ? "bg-[#e52b34]/15 text-[#e52b34]"
                              : "text-white/85 hover:bg-white/5 hover:text-white"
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
                        className="mt-4 h-11 w-full rounded-[2px] border-0 bg-[#e52b34] text-xs font-semibold tracking-wider text-white uppercase shadow-none hover:bg-[#c82028]"
                      >
                        <Link href={data.reserveHref}>{data.reserveLabel}</Link>
                      </Button>
                    </SheetClose>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
