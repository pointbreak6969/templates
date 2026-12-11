"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Template3ChromeData } from "./data";

interface Template3HeaderProps {
  data: Template3ChromeData;
}

export function Template3Header({ data }: Template3HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === data.homeHref) {
      return pathname === href || pathname === `${href}/`;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#183D32]/12 bg-[#F4EBDD]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6 sm:px-10 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-12">
        <Link
          href={data.homeHref}
          className="group flex shrink-0 items-center justify-self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B]"
        >
          <span
            style={{ fontFamily: "var(--font-template3-serif)" }}
            className="text-2xl font-semibold tracking-tight text-[#183D32] transition-opacity group-hover:opacity-75 sm:text-[28px]"
          >
            {data.brandName}
          </span>
        </Link>

        <NavigationMenu
          viewport={false}
          className="hidden justify-self-center lg:flex"
        >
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
                        "inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-[#183D32]/8 hover:text-[#183D32] focus:bg-[#183D32]/8",
                        active ? "font-semibold text-[#183D32]" : "text-[#285C46]"
                      )}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-[#C6A15B]"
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

        <div className="flex items-center gap-2 justify-self-end">
          {data.reserveHref && (
            <Button
              asChild
              className="hidden h-10 rounded-full border-0 bg-[#183D32] px-5 text-sm font-medium text-[#F4EBDD] shadow-none transition-colors hover:bg-[#285C46] sm:inline-flex"
            >
              <Link href={data.reserveHref} className="inline-flex items-center gap-2">
                <Calendar className="size-4 stroke-[1.75] text-[#C6A15B]" />
                <span>{data.reserveLabel}</span>
              </Link>
            </Button>
          )}

          <div className="lg:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-label="Open navigation menu"
                  className="rounded-full text-[#183D32] hover:bg-[#183D32]/10"
                >
                  <Menu className="size-5 stroke-[1.75]" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-80 border-l border-[#183D32]/12 bg-[#F4EBDD] p-0 text-[#183D32]"
              >
                <SheetHeader className="border-b border-[#183D32]/10 px-6 py-5 text-left">
                  <SheetTitle
                    style={{ fontFamily: "var(--font-template3-serif)" }}
                    className="text-2xl font-semibold text-[#183D32]"
                  >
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
                            "flex h-11 items-center gap-2.5 rounded-lg px-3 text-base font-medium transition-colors hover:bg-[#183D32]/8",
                            active ? "font-semibold text-[#183D32]" : "text-[#285C46]"
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "size-1.5 rounded-full",
                              active ? "bg-[#C6A15B]" : "bg-transparent"
                            )}
                          />
                          <span>{item.label}</span>
                        </Link>
                      </SheetClose>
                    );
                  })}
                </nav>

                {data.reserveHref && (
                  <>
                    <Separator className="bg-[#183D32]/10" />
                    <div className="p-4">
                      <SheetClose asChild>
                        <Button
                          asChild
                          className="h-11 w-full rounded-full border-0 bg-[#183D32] text-sm font-medium text-[#F4EBDD] shadow-none hover:bg-[#285C46]"
                        >
                          <Link
                            href={data.reserveHref}
                            className="inline-flex items-center justify-center gap-2"
                          >
                            <Calendar className="size-4 stroke-[1.75] text-[#C6A15B]" />
                            <span>{data.reserveLabel}</span>
                          </Link>
                        </Button>
                      </SheetClose>
                    </div>
                  </>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
