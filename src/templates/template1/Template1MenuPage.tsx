"use client";

import { useMemo, useState } from "react";
import { Flame } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  formatBranchHours,
  formatDateInZone,
  formatMoney,
  formatTagLabel,
  getMainBranch,
  groupMenuItems,
  stripHtml,
} from "@/shared/umarella-helpers";
import type { UmarellaMenuItem, UmarellaRestaurant } from "@/shared/umarella-types";
import type { Template1ChromeData } from "./data";
import { Template1Footer } from "./Template1Footer";
import { Template1Header } from "./Template1Header";
import { Template1ReserveButton } from "./Template1ReserveButton";

interface Template1MenuPageProps {
  chrome: Template1ChromeData;
  restaurant: UmarellaRestaurant;
  menus: UmarellaMenuItem[];
}

type FilterKey = "all" | "featured" | "offers" | `dietary:${string}`;

function formatOfferLabel(item: UmarellaMenuItem): string | null {
  if (!item.offer) return null;
  if (item.offer.label) return item.offer.label;
  if (item.offer.kind === "PERCENT") return `${item.offer.value}% Off`;
  return `Save ${formatMoney({
    amountMinor: item.offer.value,
    currency: item.price.currency,
  })}`;
}

export function Template1MenuPage({
  chrome,
  restaurant,
  menus,
}: Template1MenuPageProps) {
  const mainBranch = getMainBranch(restaurant);
  const [selectedBranchId, setSelectedBranchId] = useState(mainBranch.id);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  const branchDishes = useMemo(
    () => menus.filter((item) => item.branchId === selectedBranchId),
    [menus, selectedBranchId]
  );

  const availableDietary = useMemo(() => {
    const set = new Set<string>();
    for (const dish of branchDishes) {
      for (const tag of dish.dietary) set.add(tag);
    }
    return Array.from(set);
  }, [branchDishes]);

  const filteredDishes = useMemo(() => {
    return branchDishes.filter((dish) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "featured") return dish.featured;
      if (activeFilter === "offers") return Boolean(dish.offer);
      if (activeFilter.startsWith("dietary:")) {
        const tag = activeFilter.slice("dietary:".length);
        return dish.dietary.includes(tag);
      }
      return true;
    });
  }, [branchDishes, activeFilter]);

  const sections = useMemo(
    () => groupMenuItems(filteredDishes),
    [filteredDishes]
  );

  const hasFeatured = branchDishes.some((d) => d.featured);
  const hasOffers = branchDishes.some((d) => Boolean(d.offer));

  return (
    <div id="top" className="min-h-screen bg-white text-neutral-900">
      <Template1Header data={chrome} />

      <main className="mx-auto flex w-full max-w-7xl flex-col items-center px-6 pb-24 sm:px-10 sm:pb-32 lg:px-12">
        <section
          aria-label="Menu overview"
          style={{ fontFamily: "var(--font-template1-serif)" }}
          className="flex min-h-[38svh] w-full flex-col items-center justify-center py-12 text-center sm:min-h-[44svh]"
        >
          <span className="text-xs font-sans font-medium tracking-[0.18em] text-neutral-500 uppercase">
            {restaurant.name}
          </span>
          <h1 className="mt-2 w-full text-center text-7xl leading-[0.95] font-semibold tracking-[-0.02em] text-neutral-900 sm:text-[120px] md:text-[160px] lg:text-[196px]">
            Menu
          </h1>
          <p className="mt-6 max-w-xl font-sans text-base leading-relaxed text-neutral-600 sm:text-lg">
            {stripHtml(restaurant.description)}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 font-sans">
            {restaurant.cuisines.map((cuisine) => (
              <Badge
                key={cuisine}
                variant="outline"
                className="border-neutral-200 text-xs font-normal text-neutral-600"
              >
                {formatTagLabel(cuisine)}
              </Badge>
            ))}
            {restaurant.priceRange && (
              <Badge
                variant="secondary"
                className="bg-neutral-100 text-xs font-medium text-neutral-800"
              >
                {restaurant.priceRange}
              </Badge>
            )}
          </div>
        </section>

        <Tabs
          value={selectedBranchId}
          onValueChange={(value) => {
            setSelectedBranchId(value);
            setActiveFilter("all");
          }}
          className="w-full"
        >
          <div className="flex w-full justify-center border-b border-neutral-200">
            <TabsList
              variant="line"
              aria-label="Restaurant branches"
              className="flex h-auto w-full flex-wrap items-center justify-center gap-6 bg-transparent p-0 sm:gap-12"
            >
              {restaurant.branches.map((branch) => (
                <TabsTrigger
                  key={branch.id}
                  value={branch.id}
                  style={{ fontFamily: "var(--font-template1-serif)" }}
                  className="relative h-auto flex-none rounded-none border-0 bg-transparent px-2 pt-2 pb-4 text-2xl font-normal tracking-[-0.01em] text-neutral-400 shadow-none transition-colors duration-200 ease-[var(--ease-out)] after:bg-[#3f5973] group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-0 group-data-horizontal/tabs:after:h-[2px] data-active:bg-transparent data-active:text-neutral-900 data-active:shadow-none sm:text-3xl md:text-4xl [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutral-700"
                >
                  {branch.name.replace(`${restaurant.name} `, "")}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {restaurant.branches.map((branch) => {
            const branchHours = formatBranchHours(branch);
            return (
              <TabsContent
                key={branch.id}
                value={branch.id}
                className="mt-8 w-full animate-in fade-in-0 duration-300 ease-[var(--ease-out)] motion-reduce:animate-none sm:mt-10"
              >
                <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-neutral-200/80 bg-neutral-50/60 px-6 py-4 text-center sm:flex-row sm:text-left">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-neutral-900">
                      {branch.name}
                    </span>
                    <span className="text-xs text-neutral-600">
                      {branch.address.line1}, {branch.address.postalCode}{" "}
                      {branch.address.city}
                      {branchHours[0]
                        ? ` · ${branchHours[0].label}: ${branchHours[0].value}`
                        : ""}
                    </span>
                  </div>

                  {branch.booking.enabled && chrome.reserveHref ? (
                    <Template1ReserveButton
                      href={`${chrome.reserveHref}?branch=${branch.slug}`}
                      label="Book This Branch"
                      className="h-9 px-5 text-[11px] tracking-[0.14em]"
                    />
                  ) : (
                    <Badge
                      variant="outline"
                      className="border-neutral-300 text-xs text-neutral-600"
                    >
                      Walk-in counter service
                    </Badge>
                  )}
                </div>

                {/* Dietary & collection filters */}
                <div
                  role="group"
                  aria-label="Filter menu items"
                  className="mt-8 flex flex-wrap items-center justify-center gap-2"
                >
                  <Button
                    type="button"
                    size="sm"
                    variant={activeFilter === "all" ? "default" : "outline"}
                    onClick={() => setActiveFilter("all")}
                    className={cn(
                      "rounded-full text-xs",
                      activeFilter === "all" &&
                        "bg-[#4b6a88] text-white hover:bg-[#3f5973]"
                    )}
                  >
                    All ({branchDishes.length})
                  </Button>
                  {hasFeatured && (
                    <Button
                      type="button"
                      size="sm"
                      variant={
                        activeFilter === "featured" ? "default" : "outline"
                      }
                      onClick={() => setActiveFilter("featured")}
                      className={cn(
                        "rounded-full text-xs",
                        activeFilter === "featured" &&
                          "bg-[#4b6a88] text-white hover:bg-[#3f5973]"
                      )}
                    >
                      Featured
                    </Button>
                  )}
                  {hasOffers && (
                    <Button
                      type="button"
                      size="sm"
                      variant={
                        activeFilter === "offers" ? "default" : "outline"
                      }
                      onClick={() => setActiveFilter("offers")}
                      className={cn(
                        "rounded-full text-xs",
                        activeFilter === "offers" &&
                          "bg-[#4b6a88] text-white hover:bg-[#3f5973]"
                      )}
                    >
                      Offers
                    </Button>
                  )}
                  {availableDietary.map((tag) => {
                    const key: FilterKey = `dietary:${tag}`;
                    const isSelected = activeFilter === key;
                    return (
                      <Button
                        key={tag}
                        type="button"
                        size="sm"
                        variant={isSelected ? "default" : "outline"}
                        onClick={() => setActiveFilter(key)}
                        className={cn(
                          "rounded-full text-xs",
                          isSelected &&
                            "bg-[#4b6a88] text-white hover:bg-[#3f5973]"
                        )}
                      >
                        {formatTagLabel(tag)}
                      </Button>
                    );
                  })}
                </div>

                {sections.length === 0 ? (
                  <div className="mt-14 rounded-2xl border border-neutral-200 p-10 text-center">
                    <p className="text-sm text-neutral-600">
                      No dishes match the selected filter at {branch.name}.
                    </p>
                  </div>
                ) : (
                  <div className="mt-12 flex flex-col gap-16 sm:mt-16 sm:gap-20">
                    {sections.map((section) => (
                      <section
                        key={section.id}
                        aria-labelledby={`section-${branch.id}-${section.id}`}
                        className="w-full"
                      >
                        <div className="flex flex-col items-baseline justify-between gap-2 border-b border-neutral-200 pb-4 sm:flex-row">
                          <h2
                            id={`section-${branch.id}-${section.id}`}
                            style={{ fontFamily: "var(--font-template1-serif)" }}
                            className="text-3xl font-normal tracking-[-0.01em] text-neutral-900 sm:text-4xl"
                          >
                            {section.title}
                          </h2>
                          <span className="text-xs font-medium tracking-[0.16em] text-neutral-500 uppercase">
                            {section.items.length}{" "}
                            {section.items.length === 1 ? "selection" : "selections"}
                          </span>
                        </div>

                        <ul className="grid grid-cols-1 gap-x-14 gap-y-8 pt-7 md:grid-cols-2">
                          {section.items.map((item) => {
                            const offerLabel = formatOfferLabel(item);
                            const isSetMenu = item.categories.length > 0;

                            if (isSetMenu) {
                              return (
                                <li
                                  key={item.id}
                                  className="md:col-span-2"
                                >
                                  <Card className="rounded-2xl border border-neutral-200 bg-neutral-50/60 shadow-none ring-0">
                                    <CardHeader className="border-b border-neutral-200/80 pb-4">
                                      <div className="flex flex-wrap items-baseline justify-between gap-4">
                                        <div className="flex flex-col gap-1">
                                          <Badge
                                            variant="secondary"
                                            className="w-fit bg-[#8bb1d4]/20 text-[10px] tracking-[0.14em] text-[#3f5973] uppercase"
                                          >
                                            Set Menu
                                          </Badge>
                                          <CardTitle
                                            style={{
                                              fontFamily:
                                                "var(--font-template1-serif)",
                                            }}
                                            className="text-3xl font-medium text-neutral-900"
                                          >
                                            {item.name}
                                          </CardTitle>
                                          {item.description && (
                                            <p className="text-sm text-neutral-600">
                                              {item.description}
                                            </p>
                                          )}
                                        </div>
                                        <div className="text-right">
                                          <span className="text-lg font-medium tabular-nums text-neutral-900">
                                            {formatMoney(item.price)}
                                          </span>
                                          {item.validFrom && item.validTo && (
                                            <p className="mt-0.5 text-xs text-neutral-500">
                                              {formatDateInZone(
                                                item.validFrom,
                                                branch.timezone
                                              )}{" "}
                                              –{" "}
                                              {formatDateInZone(
                                                item.validTo,
                                                branch.timezone
                                              )}
                                            </p>
                                          )}
                                        </div>
                                      </div>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-1 gap-6 pt-5 sm:grid-cols-3">
                                      {item.categories.map((course) => (
                                        <div
                                          key={course.id}
                                          className="flex flex-col gap-2"
                                        >
                                          <h3 className="text-xs font-medium tracking-[0.14em] text-[#3f5973] uppercase">
                                            {course.name}
                                          </h3>
                                          <Separator />
                                          <ul className="flex flex-col gap-1.5 text-sm text-neutral-700">
                                            {course.items.map((courseItem) => (
                                              <li key={courseItem.id}>
                                                {courseItem.name}
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      ))}
                                    </CardContent>
                                  </Card>
                                </li>
                              );
                            }

                            return (
                              <li
                                key={item.id}
                                className={cn(
                                  "flex flex-col gap-2 border-b border-neutral-200/70 pb-6",
                                  item.soldOut && "opacity-65"
                                )}
                              >
                                <div className="flex items-baseline justify-between gap-4">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h3
                                      style={{
                                        fontFamily:
                                          "var(--font-template1-serif)",
                                      }}
                                      className="text-2xl font-medium tracking-[-0.01em] text-neutral-900 sm:text-[26px]"
                                    >
                                      {item.name}
                                    </h3>

                                    {item.dishOfDay && !item.soldOut && (
                                      <Badge
                                        variant="secondary"
                                        className="bg-[#8bb1d4]/20 text-[10px] tracking-[0.1em] text-[#3f5973] uppercase"
                                      >
                                        Dish of the Day
                                      </Badge>
                                    )}

                                    {offerLabel && (
                                      <Badge
                                        variant="secondary"
                                        className="bg-emerald-50 text-[10px] tracking-[0.1em] text-emerald-800 uppercase"
                                      >
                                        {offerLabel}
                                      </Badge>
                                    )}

                                    {item.soldOut && (
                                      <Badge
                                        variant="outline"
                                        className="border-neutral-300 text-[10px] tracking-[0.1em] text-neutral-500 uppercase"
                                      >
                                        Sold Out
                                      </Badge>
                                    )}

                                    {item.spiceLevel > 0 && (
                                      <span
                                        className="inline-flex items-center gap-0.5 text-amber-700"
                                        title={`Spice level ${item.spiceLevel}/3`}
                                        aria-label={`Spice level ${item.spiceLevel} of 3`}
                                      >
                                        {Array.from({
                                          length: item.spiceLevel,
                                        }).map((_, idx) => (
                                          <Flame
                                            key={idx}
                                            className="size-3.5 fill-amber-600/30"
                                          />
                                        ))}
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex shrink-0 items-baseline gap-2 tabular-nums">
                                    {item.offer ? (
                                      <>
                                        <span className="text-xs text-neutral-400 line-through">
                                          {formatMoney(item.price)}
                                        </span>
                                        <span className="text-base font-semibold text-neutral-900">
                                          {formatMoney({
                                            amountMinor:
                                              item.offer.salePriceMinor,
                                            currency: item.price.currency,
                                          })}
                                        </span>
                                      </>
                                    ) : (
                                      <span className="text-base font-medium text-neutral-900">
                                        {formatMoney(item.price)}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {item.description && (
                                  <p className="max-w-lg text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
                                    {item.description}
                                  </p>
                                )}

                                {(item.dietary.length > 0 ||
                                  item.allergens.length > 0) && (
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs">
                                    {item.dietary.map((diet) => (
                                      <span
                                        key={diet}
                                        className="font-medium tracking-[0.08em] text-[#4b6a88] uppercase"
                                      >
                                        {formatTagLabel(diet)}
                                      </span>
                                    ))}
                                    {item.allergens.length > 0 && (
                                      <span className="text-neutral-500">
                                        Allergens:{" "}
                                        {item.allergens
                                          .map(formatTagLabel)
                                          .join(", ")}
                                      </span>
                                    )}
                                  </div>
                                )}

                                {item.options.length > 0 && (
                                  <div className="mt-1 flex flex-col gap-1 rounded-lg bg-neutral-50 px-3 py-2 text-xs text-neutral-600">
                                    {item.options.map((opt) => (
                                      <div key={opt.name}>
                                        <span className="font-medium text-neutral-800">
                                          {opt.name}:{" "}
                                        </span>
                                        <span>
                                          {opt.choices
                                            .map((choice) =>
                                              choice.priceDeltaMinor > 0
                                                ? `${choice.name} (+${formatMoney({
                                                    amountMinor:
                                                      choice.priceDeltaMinor,
                                                    currency:
                                                      item.price.currency,
                                                  })})`
                                                : choice.name
                                            )
                                            .join(" · ")}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    ))}
                  </div>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
      </main>

      <Template1Footer data={chrome} />
    </div>
  );
}
