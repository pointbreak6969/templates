"use client";

import { useEffect, useRef, useState } from "react";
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
import type { Template9ChromeData } from "./data";
import { template9FontClassName, template9RootStyle } from "./fonts";

interface Template9HeaderProps {
  data: Template9ChromeData;
}

export function Template9Header({ data }: Template9HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => {
      const el = headerRef.current;
      if (!el) return;
      setStuck(window.scrollY > 10 && el.getBoundingClientRect().top <= 1);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const isActive = (href: string) => {
    if (href === data.homeHref) {
      return pathname === href || pathname === `${href}/`;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const reserveItem =
    data.reserveHref
      ? {
          id: "reservation",
          label: data.reserveLabel,
          href: data.reserveHref,
        }
      : null;

  const baseItems = data.navItems.filter(
    (item) => !reserveItem || item.href !== reserveItem.href
  );

  // Keep Contact at the rightmost end if present in navItems
  const contactIndex = baseItems.findIndex(
    (item) => item.id === "contact" || item.href.endsWith("/contact")
  );
  const orderedBase =
    contactIndex >= 0
      ? [
          ...baseItems.slice(0, contactIndex),
          ...baseItems.slice(contactIndex + 1),
          baseItems[contactIndex],
        ]
      : baseItems;

  const totalCount = orderedBase.length + (reserveItem ? 1 : 0);
  const splitIndex = Math.min(
    orderedBase.length,
    Math.ceil(totalCount / 2)
  );
  const leftLinks = orderedBase.slice(0, splitIndex);
  const rightLinks = [
    ...(reserveItem ? [reserveItem] : []),
    ...orderedBase.slice(splitIndex),
  ];
  const allLinks = [...leftLinks, ...rightLinks];

  return (
    <header
      ref={headerRef}
      className={cn(
        "t9-nav-bar sticky top-0 z-40 w-full transition-shadow duration-300",
        stuck && "shadow-[0_0_12px_rgba(0,0,0,0.22)]"
      )}
    >
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6 sm:px-10 lg:grid lg:h-[88px] lg:grid-cols-[1fr_auto_1fr] lg:gap-8 lg:px-12">
        {/* Left Navigation Group (Desktop) */}
        <NavigationMenu
          viewport={false}
          className="hidden justify-self-end lg:flex"
        >
          <NavigationMenuList className="gap-2">
            {leftLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <NavigationMenuItem key={item.id}>
                  <NavigationMenuLink asChild>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "t9-body inline-flex h-10 items-center px-3 text-[15px] font-light whitespace-nowrap transition-colors hover:bg-transparent focus:bg-transparent",
                        active
                          ? "font-normal text-[#fb6e14]"
                          : "text-[#130d08] hover:text-[#fb6e14]"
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

        {/* Mobile Hamburger + Logo */}
        <div className="flex w-full items-center justify-between lg:w-auto lg:justify-center">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Open navigation menu"
                className="size-10 rounded bg-black/80 text-white hover:bg-[#fb6e14] hover:text-white lg:hidden"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              style={template9RootStyle}
              className={cn(
                template9FontClassName,
                "t9-root w-72 overflow-y-auto border-r border-white/10 bg-[#130d08] px-6 py-10 text-white"
              )}
            >
              <SheetHeader className="px-0 text-center">
                <SheetTitle className="t9-serif text-3xl font-bold italic text-white">
                  {data.brandName}
                </SheetTitle>
              </SheetHeader>
              <nav
                aria-label="Mobile Navigation"
                className="mt-8 flex flex-col items-center gap-2"
              >
                {allLinks.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <SheetClose asChild key={item.id}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "t9-body w-full py-2.5 text-center text-base transition-colors",
                          active
                            ? "font-normal text-[#fb6e14]"
                            : "text-white/60 hover:text-[#fb6e14]"
                        )}
                      >
                        {item.label}
                      </Link>
                    </SheetClose>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>

          <Link
            href={data.homeHref}
            className="mx-auto flex min-w-0 items-center px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fb6e14] lg:mx-0"
          >
            <span className="t9-serif block max-w-[210px] truncate text-3xl leading-none font-bold italic text-[#130d08] sm:max-w-none sm:text-[38px]">
              {data.brandName}
            </span>
          </Link>

          <span className="size-10 lg:hidden" aria-hidden="true" />
        </div>

        {/* Right Navigation Group (Desktop) */}
        <NavigationMenu
          viewport={false}
          className="hidden justify-self-start lg:flex"
        >
          <NavigationMenuList className="gap-2">
            {rightLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <NavigationMenuItem key={item.id}>
                  <NavigationMenuLink asChild>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "t9-body inline-flex h-10 items-center px-3 text-[15px] font-light whitespace-nowrap transition-colors hover:bg-transparent focus:bg-transparent",
                        active
                          ? "font-normal text-[#fb6e14]"
                          : "text-[#130d08] hover:text-[#fb6e14]"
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
      </div>
    </header>
  );
}
