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

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#ECEEF4]/80 bg-white/92 backdrop-blur-md">
      <div className="relative mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-12">
        <Link
          href={data.homeHref}
          className="group flex shrink-0 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C332]"
        >
          <span className="text-xl font-bold tracking-tight text-[#231E41] transition-opacity group-hover:opacity-80">
            {data.brandName}
          </span>
        </Link>

        {/* Centered desktop navigation */}
        <div className="hidden lg:absolute lg:top-1/2 lg:left-1/2 lg:flex lg:-translate-x-1/2 lg:-translate-y-1/2">
          <NavigationMenu viewport={false} className="flex-none">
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
                          "inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors hover:bg-transparent hover:text-[#D49B00] focus:bg-transparent",
                          active ? "font-semibold text-[#231E41]" : "text-[#231E41]"
                        )}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="size-2 rounded-full bg-[#F5C332]"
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
        </div>

        {/* Mobile navigation drawer */}
        <div className="lg:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label="Open navigation menu"
                className="rounded-full text-[#231E41] hover:bg-[#F3F4F8]"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-80 border-l border-[#ECEEF4] bg-white p-0 text-[#231E41]"
            >
              <SheetHeader className="border-b border-[#ECEEF4] px-6 py-5 text-left">
                <SheetTitle className="text-xl font-bold text-[#231E41]">
                  {data.brandName}
                </SheetTitle>
              </SheetHeader>
              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1 p-4"
              >
                {data.navItems.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <SheetClose key={item.id} asChild>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex h-11 items-center gap-2.5 rounded-lg px-3 text-base font-medium transition-colors hover:bg-[#F5F6FA]",
                          active
                            ? "font-semibold text-[#231E41]"
                            : "text-[#6F6F87]"
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-2 rounded-full",
                            active ? "bg-[#F5C332]" : "bg-transparent"
                          )}
                        />
                        <span>{item.label}</span>
                      </Link>
                    </SheetClose>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
