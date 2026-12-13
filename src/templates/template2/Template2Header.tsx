"use client";

import { useState } from "react";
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
import type { Template2ChromeData } from "./data";

interface Template2HeaderProps {
  data: Template2ChromeData;
}

export function Template2Header({ data }: Template2HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === data.homeHref) {
      return pathname === href || pathname === `${href}/`;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Keep the primary reservation link as the single header button when present
  const navLinks = data.reserveHref
    ? data.navItems.filter((item) => item.href !== data.reserveHref)
    : data.navItems;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#30262D]/8 bg-[#F7F0ED]/92 backdrop-blur-md">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-6 px-6 sm:px-8 lg:px-12">
        <Link
          href={data.homeHref}
          className="inline-flex shrink-0 items-center gap-2.5 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A6A8]/70"
        >
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-[#C9A6A8]"
          />
          <span className="text-xl font-semibold text-[#30262D]">
            {data.brandName}
          </span>
        </Link>

        {/* Quiet desktop navigation */}
        <div className="hidden lg:flex lg:items-center lg:gap-6">
          <NavigationMenu viewport={false} className="flex-none">
            <NavigationMenuList className="gap-1">
              {navLinks.map((item) => {
                const active = isActive(item.href);

                return (
                  <NavigationMenuItem key={item.id}>
                    <NavigationMenuLink
                      asChild
                      className={cn(
                        "inline-flex h-10 flex-row items-center gap-2 rounded-[8px] px-3 text-lg whitespace-nowrap transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#EFE4DF]/70 hover:text-[#30262D] focus:bg-[#EFE4DF]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A6A8]/70",
                        active
                          ? "font-medium text-[#30262D]"
                          : "font-normal text-[#79576D]"
                      )}
                    >
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-[#C9A6A8]"
                          />
                        )}
                        <span>{item.label}</span>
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
              className="h-10 rounded-[8px] bg-[#513449] px-4 text-base font-medium text-[#FCF9F7] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#79576D]"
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
                className="size-9 rounded-[8px] text-[#30262D] hover:bg-[#EFE4DF]"
              >
                <Menu className="size-4 stroke-[1.5]" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-80 border-l border-[#30262D]/10 bg-[#FCF9F7] p-0 text-[#30262D]"
            >
              <SheetHeader className="border-b border-[#30262D]/8 px-6 py-4 text-left">
                <SheetTitle className="flex items-center gap-2.5 text-base font-semibold text-[#30262D]">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-[#C9A6A8]"
                  />
                  <span>{data.brandName}</span>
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
                          "flex h-11 items-center gap-2.5 rounded-[8px] px-3 text-lg transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#EFE4DF]/70",
                          active
                            ? "bg-[#EFE4DF] font-medium text-[#30262D]"
                            : "font-normal text-[#79576D]"
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="flex w-2 shrink-0 items-center justify-center"
                        >
                          {active && (
                            <span className="size-1.5 rounded-full bg-[#C9A6A8]" />
                          )}
                        </span>
                        <span>{item.label}</span>
                      </Link>
                    </SheetClose>
                  );
                })}

                {data.reserveHref && (
                  <div className="mt-4 border-t border-[#30262D]/8 pt-4">
                    <SheetClose asChild>
                      <Button
                        asChild
                        className="h-10 w-full rounded-[8px] bg-[#513449] text-sm font-medium text-[#FCF9F7] shadow-none hover:bg-[#79576D]"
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
