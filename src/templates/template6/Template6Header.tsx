"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu } from "lucide-react";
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
import type { Template6ChromeData } from "./data";

interface Template6HeaderProps {
  data: Template6ChromeData;
}

export function Template6Header({ data }: Template6HeaderProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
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

  return (
    <header
      className={cn(
        "fixed top-0 right-0 left-0 z-40 w-full border-t-[5px] border-[#ec1d25] transition-all duration-300",
        scrolled
          ? "h-20 bg-white/95 shadow-[0_2px_8px_rgba(0,0,0,0.1)] backdrop-blur-md"
          : "h-24 bg-gradient-to-b from-black/70 to-transparent"
      )}
    >
      <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-12">
        <Link
          href={data.homeHref}
          className="flex shrink-0 items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ec1d25]"
        >
          {data.logoUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={data.logoUrl}
              alt={data.brandName}
              className="h-9 w-auto max-w-[130px] rounded bg-white/90 object-contain px-2 py-1"
            />
          )}
          <span
            className={cn(
              "t6-display text-lg font-bold tracking-[0.14em] uppercase transition-colors sm:text-xl",
              scrolled ? "text-[#222222]" : "text-white"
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
                        "inline-flex h-10 items-center px-3.5 text-[13px] font-normal tracking-wider uppercase whitespace-nowrap transition-colors",
                        active
                          ? "text-[#ec1d25]"
                          : scrolled
                            ? "text-[#222222] hover:text-[#ec1d25]"
                            : "text-white hover:text-[#ec1d25]"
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

        <div className="flex items-center gap-4">
          {data.footer.socials.slice(0, 2).map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "hidden items-center gap-1 text-xs tracking-wider uppercase transition-colors sm:inline-flex",
                scrolled
                  ? "text-[#222222] hover:text-[#ec1d25]"
                  : "text-white hover:text-[#ec1d25]"
              )}
            >
              <span>{social.label}</span>
              <ArrowUpRight className="size-3" />
            </a>
          ))}

          {/* Signature Pato two-line sidebar trigger + mobile menu */}
          <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Open navigation drawer"
                className={cn(
                  "rounded-md transition-colors lg:hidden",
                  scrolled
                    ? "text-[#222222] hover:bg-neutral-100 hover:text-[#ec1d25]"
                    : "text-white hover:bg-white/10 hover:text-[#ec1d25]"
                )}
              >
                <Menu className="size-6" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-80 overflow-y-auto bg-white px-8 py-10 text-[#222222] sm:w-96"
            >
              <SheetHeader className="text-center">
                <SheetTitle className="t6-display text-lg font-bold tracking-[0.15em] text-[#222222] uppercase">
                  {data.brandName}
                </SheetTitle>
              </SheetHeader>

              <nav className="mt-8 flex flex-col items-center gap-3.5">
                {data.navItems.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <SheetClose asChild key={item.id}>
                      <Link
                        href={item.href}
                        className={cn(
                          "text-sm font-normal tracking-widest uppercase transition-colors",
                          active
                            ? "font-semibold text-[#ec1d25]"
                            : "text-[#222222] hover:text-[#ec1d25]"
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
                      className="mt-4 h-11 w-44 rounded-[10px] bg-[#111111] text-xs font-normal tracking-widest text-white uppercase shadow-none hover:bg-[#ec1d25]"
                    >
                      <Link href={data.reserveHref}>{data.reserveLabel}</Link>
                    </Button>
                  </SheetClose>
                )}
              </nav>

              {data.footer.galleryThumbs.length > 0 && (
                <div className="mt-12 text-center">
                  <h3 className="t6-display mb-5 text-base font-medium tracking-[0.2em] text-[#222222] uppercase">
                    Gallery
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {data.footer.galleryThumbs.slice(0, 9).map((thumb, idx) => (
                      <div
                        key={`${thumb.src}-${idx}`}
                        className="t6-gallery-thumb aspect-square rounded-[4px] bg-neutral-100"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={thumb.src}
                          alt={thumb.alt}
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
