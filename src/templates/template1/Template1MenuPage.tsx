"use client";

import Link from "next/link";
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
  formatPriceRange,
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

function formatOfferLabel(
  item: UmarellaMenuItem,
  showPrices: boolean
): string | null {
  if (!item.offer) return null;
  if (item.offer.label) return item.offer.label;
  if (item.offer.kind === "PERCENT") return `${item.offer.value}% Off`;
  if (!showPrices) return "Special offer";
  return `Save ${formatMoney(
    {
      amountMinor: item.offer.value,
      currency: item.price.currency,
    },
    "en-GB",
    showPrices
  )}`;
}

export function Template1MenuPage({
  chrome,
  restaurant,
  menus,
}: Template1MenuPageProps) {
  const showPrices = chrome.showPrices;
  const visibleBranches = useMemo(() => {
    const onSite = restaurant.branches.filter((b) => b.onWebsite !== false);
    return onSite.length > 0 ? onSite : restaurant.branches;
  }, [restaurant.branches]);
  const mainBranch = getMainBranch(restaurant);
  const [selectedBranchId, setSelectedBranchId] = useState(mainBranch.id);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  const branchDishes = useMemo(() => {
    const exact = menus.filter((item) => item.branchId === selectedBranchId);
    if (exact.length > 0 || visibleBranches.length > 1) return exact;
    return menus;
  }, [menus, selectedBranchId, visibleBranches.length]);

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
          className="flex w-full flex-col items-center py-16 text-center sm:py-20"
        >
          <span className="text-xs font-medium text-neutral-500 sm:text-sm">
            {restaurant.name}
          </span>
          <h1
            style={{ fontFamily: "var(--font-template1-serif)" }}
            className="mt-3 w-full text-center text-5xl leading-[0.98] font-medium tracking-[-0.02em] text-neutral-900 sm:text-7xl lg:text-8xl"
          >
            Menu
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
            {stripHtml(restaurant.description)}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {restaurant.cuisines.map((cuisine) => (
              <Badge
                key={cuisine}
                variant="outline"
                className="border-neutral-900/10 text-xs font-normal text-neutral-600"
              >
                {formatTagLabel(cuisine)}
              </Badge>
            ))}
            {formatPriceRange(restaurant.priceRange) && (
              <Badge
                variant="secondary"
                className="bg-neutral-100 text-xs font-medium text-neutral-800"
              >
                {formatPriceRange(restaurant.priceRange)}
              </Badge>
            )}
          </div>
        </section>

        {menus.length === 0 ? (
          <Card className="w-full max-w-2xl rounded-2xl border border-neutral-900/8 bg-neutral-50/60 p-10 text-center shadow-none ring-0 sm:p-14">
            <CardHeader className="p-0">
              <CardTitle
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className="text-3xl font-medium text-neutral-900 sm:text-4xl"
              >
                Our menu is being updated
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-3 flex flex-col items-center gap-6 p-0">
              <p className="max-w-md text-base leading-relaxed text-neutral-600">
                Seasonal dishes are currently being prepared for {restaurant.name}.
                Please check back shortly or reach out to our team directly.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {chrome.contactHref && (
                  <Button
                    asChild
                    className="h-11 rounded-full bg-[#4b6a88] px-7 text-sm font-medium text-white hover:bg-[#3f5973]"
                  >
                    <Link href={chrome.contactHref}>Contact us</Link>
                  </Button>
                )}
                {chrome.reserveHref && (
                  <Template1ReserveButton
                    href={chrome.reserveHref}
                    label={chrome.reserveButtonLabel}
                    className="h-11 px-7 text-sm"
                  />
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
        <Tabs
          value={selectedBranchId}
          onValueChange={(value) => {
            setSelectedBranchId(value);
            setActiveFilter("all");
          }}
          className="w-full"
        >
          {visibleBranches.length > 1 && (
            <div className="flex w-full justify-center">
              <TabsList
                variant="line"
                aria-label="Restaurant branches"
                className="flex h-auto w-full flex-wrap items-center justify-center gap-6 bg-transparent p-0 group-data-horizontal/tabs:h-auto sm:gap-12"
              >
                {visibleBranches.map((branch) => (
                  <TabsTrigger
                    key={branch.id}
                    value={branch.id}
                    style={{ fontFamily: "var(--font-template1-serif)" }}
                    className="relative h-auto flex-none rounded-none border-0 bg-transparent px-2 pt-2 pb-3 text-2xl font-normal text-neutral-400 shadow-none transition-colors duration-200 ease-[var(--ease-out)] after:bg-[#3f5973] group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-0 group-data-horizontal/tabs:after:h-[2px] data-active:bg-transparent data-active:text-neutral-900 data-active:shadow-none sm:text-3xl md:text-4xl [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutral-700"
                  >
                    {branch.name.replace(`${restaurant.name} `, "")}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
          )}

          {visibleBranches.map((branch) => {
            const branchHours = formatBranchHours(branch);
            return (
              <TabsContent
                key={branch.id}
                value={branch.id}
                className="mt-8 w-full animate-in fade-in-0 duration-300 ease-[var(--ease-out)] motion-reduce:animate-none sm:mt-10"
              >
                <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-neutral-900/8 bg-neutral-50/60 px-6 py-4 text-center sm:flex-row sm:text-left">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-neutral-900">
                      {branch.name}
                    </span>
                    <span className="text-xs tabular-nums text-neutral-600">
                      {[
                        branch.address.line1,
                        [branch.address.postalCode, branch.address.city]
                          .filter(Boolean)
                          .join(" "),
                      ]
                        .filter(Boolean)
                        .join(", ")}
                      {branchHours[0]
                        ? ` · ${branchHours[0].label}: ${branchHours[0].value}`
                        : ""}
                    </span>
                  </div>

                  {branch.booking.enabled && chrome.reserveHref ? (
                    <Template1ReserveButton
                      href={`${chrome.reserveHref}?branch=${branch.slug}`}
                      label="Book this branch"
                      className="h-10 px-5 text-xs"
                    />
                  ) : chrome.reserveHref ? (
                    <Badge
                      variant="outline"
                      className="border-neutral-300 text-xs text-neutral-600"
                    >
                      Walk-in service
                    </Badge>
                  ) : null}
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
                      "rounded-full text-xs tabular-nums",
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
                  <div className="mt-12 rounded-2xl border border-neutral-900/8 p-10 text-center">
                    <p className="text-sm text-neutral-600">
                      No dishes match the selected filter at {branch.name}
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
                        <div className="flex flex-col items-baseline justify-between gap-2 border-b border-neutral-900/8 pb-4 sm:flex-row">
                          <h2
                            id={`section-${branch.id}-${section.id}`}
                            style={{ fontFamily: "var(--font-template1-serif)" }}
                            className="text-4xl font-semibold text-neutral-900 sm:text-5xl"
                          >
                            {section.title}
                          </h2>
                          <span className="text-xs font-medium tabular-nums text-neutral-500">
                            {section.items.length}{" "}
                            {section.items.length === 1 ? "selection" : "selections"}
                          </span>
                        </div>

                        <ul className="grid grid-cols-1 gap-x-12 gap-y-8 pt-8 md:grid-cols-2">
                          {section.items.map((item) => {
                            const offerLabel = formatOfferLabel(item, showPrices);
                            const isSetMenu = item.categories.length > 0;
                            const basePriceText = formatMoney(
                              item.price,
                              "en-GB",
                              showPrices
                            );
                            const salePriceText = item.offer
                              ? formatMoney(
                                  {
                                    amountMinor: item.offer.salePriceMinor,
                                    currency: item.price.currency,
                                  },
                                  "en-GB",
                                  showPrices
                                )
                              : "";

                            if (isSetMenu) {
                              return (
                                <li
                                  key={item.id}
                                  className="md:col-span-2"
                                >
                                  <Card className="rounded-2xl border border-neutral-900/8 bg-neutral-50/60 shadow-none ring-0">
                                    <CardHeader className="border-b border-neutral-900/8 pb-4">
                                      <div className="flex flex-wrap items-baseline justify-between gap-4">
                                        <div className="flex flex-col gap-1">
                                          <Badge
                                            variant="secondary"
                                            className="w-fit bg-[#8bb1d4]/20 text-xs font-medium text-[#3f5973]"
                                          >
                                            Set menu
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
                                        {(basePriceText || (item.validFrom && item.validTo)) && (
                                          <div className="text-right">
                                            {basePriceText && (
                                              <span className="text-lg font-medium tabular-nums text-neutral-900">
                                                {basePriceText}
                                              </span>
                                            )}
                                            {item.validFrom && item.validTo && (
                                              <p className="mt-1 text-xs tabular-nums text-neutral-500">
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
                                        )}
                                      </div>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-1 gap-6 pt-6 sm:grid-cols-3">
                                      {item.categories.map((course) => (
                                        <div
                                          key={course.id}
                                          className="flex flex-col gap-2"
                                        >
                                          <h3 className="text-xs font-medium text-[#3f5973]">
                                            {course.name}
                                          </h3>
                                          <Separator />
                                          <ul className="flex flex-col gap-2 text-sm text-neutral-700">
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
                                  "flex flex-col gap-2 border-b border-neutral-900/8 pb-6",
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
                                      className="text-2xl font-medium text-neutral-900"
                                    >
                                      {item.name}
                                    </h3>

                                    {item.dishOfDay && !item.soldOut && (
                                      <Badge
                                        variant="secondary"
                                        className="bg-[#8bb1d4]/20 text-xs font-medium text-[#3f5973]"
                                      >
                                        Dish of the day
                                      </Badge>
                                    )}

                                    {offerLabel && (
                                      <Badge
                                        variant="secondary"
                                        className="bg-emerald-50 text-xs font-medium text-emerald-800"
                                      >
                                        {offerLabel}
                                      </Badge>
                                    )}

                                    {item.soldOut && (
                                      <Badge
                                        variant="outline"
                                        className="border-neutral-300 text-xs text-neutral-500"
                                      >
                                        Sold out
                                      </Badge>
                                    )}

                                    {item.spiceLevel > 0 && (
                                      <span
                                        className="inline-flex items-center gap-1 text-amber-700"
                                        title={`Spice level ${item.spiceLevel}/3`}
                                        aria-label={`Spice level ${item.spiceLevel} of 3`}
                                      >
                                        {Array.from({
                                          length: item.spiceLevel,
                                        }).map((_, idx) => (
                                          <Flame
                                            key={idx}
                                            className="size-4 stroke-[1.5] fill-amber-600/20"
                                          />
                                        ))}
                                      </span>
                                    )}
                                  </div>

                                  {showPrices && (
                                    <div className="flex shrink-0 items-baseline gap-2 tabular-nums">
                                      {item.offer && salePriceText ? (
                                        <>
                                          {basePriceText && (
                                            <span className="text-xs text-neutral-400 line-through">
                                              {basePriceText}
                                            </span>
                                          )}
                                          <span className="text-base font-medium text-neutral-900">
                                            {salePriceText}
                                          </span>
                                        </>
                                      ) : basePriceText ? (
                                        <span className="text-base font-medium text-neutral-900">
                                          {basePriceText}
                                        </span>
                                      ) : null}
                                    </div>
                                  )}
                                </div>

                                {item.description && (
                                  <p className="max-w-lg text-sm leading-relaxed text-neutral-600">
                                    {item.description}
                                  </p>
                                )}

                                {(item.dietary.length > 0 ||
                                  item.allergens.length > 0) && (
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs">
                                    {item.dietary.map((diet) => (
                                      <span
                                        key={diet}
                                        className="font-medium text-[#3f5973]"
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
                                        <span className="tabular-nums">
                                          {opt.choices
                                            .map((choice) => {
                                              const delta =
                                                choice.priceDeltaMinor > 0
                                                  ? formatMoney(
                                                      {
                                                        amountMinor:
                                                          choice.priceDeltaMinor,
                                                        currency:
                                                          item.price.currency,
                                                      },
                                                      "en-GB",
                                                      showPrices
                                                    )
                                                  : "";
                                              return delta
                                                ? `${choice.name} (+${delta})`
                                                : choice.name;
                                            })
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
        )}
      </main>

      <Template1Footer data={chrome} />
    </div>
  );
}
