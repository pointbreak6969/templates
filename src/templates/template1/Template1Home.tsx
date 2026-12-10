"use client";

import { useState } from "react";
import {
  Calendar,
  Clock,
  Home,
  Mail,
  Menu,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { template1Data, type Template1NavItem } from "./data";

const navIcons: Record<Template1NavItem["icon"], typeof Home> = {
  home: Home,
  utensils: UtensilsCrossed,
  calendar: Calendar,
  clock: Clock,
  mail: Mail,
};

export function Template1Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div id="top" className="min-h-screen bg-white text-neutral-900">
      <header className="w-full px-5 py-4 sm:px-8 sm:py-5">
        <nav
          aria-label="Primary navigation"
          className="grid w-full grid-cols-3 items-center"
        >
          <div className="justify-self-start">
            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="default"
                  className="gap-2.5 rounded-full px-2.5 text-xs font-medium tracking-[0.14em] text-neutral-900 uppercase transition-transform duration-150 ease-[var(--ease-out)] hover:bg-neutral-100 active:scale-[0.97]"
                >
                  <Menu className="size-4 stroke-[1.6]" />
                  <span>{template1Data.menuButtonLabel}</span>
                </Button>
              </SheetTrigger>

              <SheetContent
                side="left"
                className="w-80 border-r border-neutral-200 bg-white p-0 text-neutral-900 duration-300 ease-[var(--ease-drawer)] data-[side=left]:data-open:slide-in-from-left data-[side=left]:data-closed:slide-out-to-left sm:max-w-xs"
              >
                <SheetHeader className="border-b border-neutral-200 px-6 py-5 text-left">
                  <SheetTitle
                    style={{ fontFamily: "var(--font-template1-serif)" }}
                    className="text-2xl font-medium tracking-tight text-neutral-900"
                  >
                    {template1Data.brandName}
                  </SheetTitle>
                  <SheetDescription className="text-xs text-neutral-500">
                    {template1Data.menuDescription}
                  </SheetDescription>
                </SheetHeader>

                <nav aria-label="Menu navigation" className="flex flex-col gap-1 p-4">
                  {template1Data.navItems.map((item, index) => {
                    const Icon = navIcons[item.icon];
                    return (
                      <SheetClose key={item.id} asChild>
                        <a
                          href={item.href}
                          style={{ animationDelay: `${index * 45}ms` }}
                          className="drawer-nav-item flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-xs font-medium tracking-[0.1em] text-neutral-900 uppercase transition-colors duration-150 hover:bg-neutral-100"
                        >
                          <Icon className="size-4 stroke-[1.5] text-neutral-500" />
                          <span>{item.label}</span>
                        </a>
                      </SheetClose>
                    );
                  })}
                </nav>
              </SheetContent>
            </Sheet>
          </div>

          <p
            style={{ fontFamily: "var(--font-template1-serif)" }}
            className="justify-self-center text-center text-2xl font-medium tracking-[-0.02em] text-neutral-900 sm:text-3xl md:text-[34px]"
          >
            {template1Data.brandName}
          </p>

          <div className="justify-self-end">
            <Button
              type="button"
              size="lg"
              className="reserve-shade-button h-10 gap-2 rounded-full border-0 px-6 text-xs font-medium tracking-[0.12em] uppercase shadow-none hover:brightness-[0.98]"
            >
              <Calendar className="size-4 stroke-[1.6]" />
              <span className="reserve-roll-track">
                <span className="reserve-roll-primary">
                  {template1Data.reserveButtonLabel}
                </span>
                <span aria-hidden="true" className="reserve-roll-secondary">
                  {template1Data.reserveButtonLabel}
                </span>
              </span>
            </Button>
          </div>
        </nav>
      </header>

      <main className="flex w-full flex-col items-center px-4 pb-16 sm:pb-24">
        <section
          aria-label="Welcome"
          style={{ fontFamily: "var(--font-template1-serif)" }}
          className="flex min-h-[60svh] w-full flex-col items-center justify-center py-10 text-center"
        >
          <span className="text-2xl font-normal tracking-[0.14em] text-neutral-900 uppercase sm:text-4xl md:text-[42px]">
            {template1Data.welcomePrefix}
          </span>
          <h1 className="mt-2 w-full text-center text-7xl leading-[0.98] font-semibold tracking-[-0.02em] text-neutral-900 sm:text-[104px] md:text-[136px] lg:text-[164px]">
            {template1Data.welcomeSubjectPrefix} {template1Data.brandName}
          </h1>
        </section>

        <div className="w-[75vw] overflow-hidden bg-neutral-100 md:w-[70vw] lg:w-[65vw]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={template1Data.heroImage.src}
            alt={template1Data.heroImage.alt}
            className="block h-auto w-full object-cover"
          />
        </div>
      </main>
    </div>
  );
}
