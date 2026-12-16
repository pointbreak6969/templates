"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import type { Template10ChromeData } from "./data";
import { template10FontClassName, template10RootStyle } from "./fonts";

interface Template10HeaderProps {
  data: Template10ChromeData;
  transparent?: boolean;
}

export function Template10Header({
  data,
  transparent = false,
}: Template10HeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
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

  const overlay = transparent && !scrolled;

  return (
    <header
      className={cn(
        "fixed top-0 right-0 left-0 z-40 w-full transition-all duration-300",
        overlay
          ? "bg-gradient-to-b from-black/45 via-black/20 to-transparent py-1"
          : "border-b border-[#ddd6c8] bg-[#f2efe7]/95 backdrop-blur-md"
      )}
    >
      <div className="mx-auto grid h-18 w-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-5 sm:h-20 sm:px-8 lg:px-12">
        {/* Left: Minimal Drawer Trigger */}
        <div className="flex items-center justify-self-start">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Open navigation menu"
                className={cn(
                  "group h-10 gap-2.5 rounded-[2px] px-3 text-[13px] font-medium tracking-[0.2em] uppercase shadow-none transition-all duration-250",
                  overlay
                    ? "text-white hover:bg-white/15 hover:text-white"
                    : "text-[#1e1b18] hover:bg-[#eae4d7] hover:text-[#1e1b18]"
                )}
              >
                <Menu className="size-5 stroke-[1.5] transition-transform duration-250 group-hover:scale-105" />
                <span className="hidden sm:inline">Menu</span>
              </Button>
            </SheetTrigger>

            <SheetContent
              side="left"
              style={template10RootStyle}
              className={cn(
                template10FontClassName,
                "t10-root w-[300px] border-r border-[#ddd6c8] bg-[#f2efe7] p-0 sm:w-[340px]"
              )}
            >
              <SheetHeader className="border-b border-[#ddd6c8] px-7 py-6 text-left">
                <SheetTitle className="t10-serif text-3xl font-normal tracking-wide text-[#1e1b18]">
                  {data.brandName}
                </SheetTitle>
                {data.footer.location && (
                  <p className="t10-eyebrow mt-1">
                    {data.footer.location.cityLine}
                  </p>
                )}
              </SheetHeader>

              <nav
                aria-label="Main navigation"
                className="flex flex-col px-5 py-6"
              >
                {data.navItems.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <SheetClose asChild key={item.id}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "group t10-serif relative flex items-center justify-between rounded-[2px] border-b border-[#ddd6c8]/70 px-3 py-3.5 text-2xl transition-all duration-300 ease-out hover:border-[#3b332c]/35 hover:bg-[#eae4d7]/80",
                          active
                            ? "bg-[#eae4d7]/65 font-medium text-[#1e1b18]"
                            : "text-[#4a433b] hover:text-[#1e1b18]"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "h-5 w-[2px] bg-[#3b332c] transition-all duration-300 ease-out",
                              active
                                ? "scale-y-100 opacity-100"
                                : "scale-y-0 opacity-0 group-hover:scale-y-100 group-hover:opacity-100"
                            )}
                          />
                          <span className="transition-transform duration-300 ease-out group-hover:translate-x-1.5">
                            {item.label}
                          </span>
                        </span>
                        <ArrowRight
                          className={cn(
                            "size-4 shrink-0 text-[#5c7382] transition-all duration-300 ease-out",
                            active
                              ? "translate-x-0 opacity-100"
                              : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:text-[#1e1b18] group-hover:opacity-100"
                          )}
                        />
                      </Link>
                    </SheetClose>
                  );
                })}

                {data.reserveHref && (
                  <div className="mt-7 px-2">
                    <SheetClose asChild>
                      <Button
                        asChild
                        className="t10-btn-espresso h-11 w-full shadow-none transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        <Link
                          href={data.reserveHref}
                          onClick={() => setOpen(false)}
                        >
                          {data.reserveLabel} a Table
                        </Link>
                      </Button>
                    </SheetClose>
                  </div>
                )}

                {data.footer.location && (
                  <>
                    <Separator className="my-7 bg-[#ddd6c8]" />
                    <div className="space-y-1.5 px-2 text-[15px] leading-relaxed text-[#7a7065]">
                      <p className="t10-eyebrow text-[#4a433b]">
                        {data.footer.location.branchName}
                      </p>
                      <p>{data.footer.location.addressLine1}</p>
                      <p>{data.footer.location.cityLine}</p>
                      {data.footer.location.phone && (
                        <p className="pt-1">
                          <a
                            href={`tel:${data.footer.location.phone.replace(/\s+/g, "")}`}
                            className="text-[#1e1b18] underline-offset-4 transition-colors hover:text-[#5c7382] hover:underline"
                          >
                            {data.footer.location.phone}
                          </a>
                        </p>
                      )}
                    </div>
                  </>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        {/* Center: Editorial Wordmark / Crest */}
        <Link
          href={data.homeHref}
          className="justify-self-center text-center focus-visible:outline-none"
        >
          <span
            className={cn(
              "t10-serif block text-xl tracking-[0.18em] uppercase transition-colors sm:text-2xl",
              overlay ? "text-white" : "text-[#1e1b18]"
            )}
          >
            {data.brandName}
          </span>
        </Link>

        {/* Right: Compact Reserve CTA */}
        <div className="hidden items-center justify-self-end md:flex">
          {data.reserveHref ? (
            <Button
              asChild
              size="sm"
              className={cn(
                "h-9 rounded-[2px] px-4 text-[13px] font-semibold tracking-[0.16em] uppercase shadow-none transition-colors sm:h-10 sm:px-5",
                overlay
                  ? "bg-white/95 text-[#1e1b18] hover:bg-white"
                  : "bg-[#3b332c] text-[#f9f7f2] hover:bg-[#241f1b]"
              )}
            >
              <Link href={data.reserveHref}>{data.reserveLabel}</Link>
            </Button>
          ) : (
            data.hasMenuPage && (
              <Button
                asChild
                size="sm"
                className={cn(
                  "h-9 rounded-[2px] px-4 text-[13px] font-semibold tracking-[0.16em] uppercase shadow-none transition-colors sm:h-10 sm:px-5",
                  overlay
                    ? "bg-white/95 text-[#1e1b18] hover:bg-white"
                    : "bg-[#3b332c] text-[#f9f7f2] hover:bg-[#241f1b]"
                )}
              >
                <Link href={`${data.basePath}/menu`}>Menu</Link>
              </Button>
            )
          )}
        </div>
      </div>
    </header>
  );
}
