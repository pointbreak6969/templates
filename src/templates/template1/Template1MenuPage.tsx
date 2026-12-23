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
import { Template1PageHeader } from "./Template1PageHeader";
import { Template1PageMotion } from "./Template1PageMotion";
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
  const priceRangeText = formatPriceRange(restaurant.priceRange);
  const cuisineMeta = [
    ...restaurant.cuisines.map(formatTagLabel),
    ...(priceRangeText ? [priceRangeText] : []),
  ].join(" · ");

  return (
    <div id="top" className="template1-scope min-h-screen bg-[#f8f6f2] text-neutral-900">
      <Template1Header data={chrome} />

      <Template1PageMotion>
        <main className="w-full max-w-full overflow-x-clip">
          <Template1PageHeader
            ariaLabel="Menu overview"
            eyebrow={restaurant.name}
            title="Menu"
            description={stripHtml(restaurant.description)}
            meta={
              cuisineMeta ? (
                <span className="text-sm font-medium text-neutral-600">
                  {cuisineMeta}
                </span>
              ) : undefined
            }
          />

          <section className="w-full bg-white py-14 sm:py-20 lg:py-24">
            <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
              {menus.length === 0 ? (
                <Card
                  data-section-reveal
                  className="mx-auto w-full max-w-2xl rounded-[2rem] border border-neutral-900/10 bg-[#f8f6f2] p-10 text-center shadow-none ring-0 sm:p-16"
                >
                  <CardHeader className="p-0">
                    <CardTitle
                      style={{ fontFamily: "var(--font-template1-serif)" }}
                      className="text-3xl font-normal tracking-[-0.02em] text-neutral-950 sm:text-5xl"
                    >
                      Our menu is being updated
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="mt-4 flex flex-col items-center gap-7 p-0">
                    <p className="max-w-md text-[15px] leading-relaxed text-neutral-600 sm:text-base">
                      Seasonal dishes are currently being prepared for {restaurant.name}.
                      Please check back shortly or reach out to our team directly.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      {chrome.contactHref && (
                        <Button
                          asChild
                          size="lg"
                          className="h-12 rounded-full border-0 bg-[#14171a] px-8 text-[15px] font-medium text-white shadow-none transition-colors hover:bg-[#3f5973]"
                        >
                          <Link href={chrome.contactHref}>Contact us</Link>
                        </Button>
                      )}
                      {chrome.reserveHref && (
                        <Template1ReserveButton
                          href={chrome.reserveHref}
                          label={chrome.reserveButtonLabel}
                          className="h-12 px-8 text-[15px]"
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
                    <div className="flex w-full justify-center border-b border-neutral-900/10 pb-1">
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
                            className="relative h-auto flex-none rounded-none border-0 bg-transparent px-2 pt-2 pb-4 text-2xl font-normal tracking-[-0.015em] text-neutral-400 shadow-none transition-colors duration-200 ease-[var(--ease-out)] after:bg-[#3f5973] group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-0 group-data-horizontal/tabs:after:h-[2px] data-active:bg-transparent data-active:text-neutral-950 data-active:shadow-none sm:text-3xl lg:text-4xl [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutral-700"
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
                        className="mt-8 w-full animate-in fade-in-0 duration-300 ease-[var(--ease-out)] motion-reduce:animate-none sm:mt-12"
                      >
                        {/* Dark charcoal branch context banner */}
                        <div className="relative flex flex-col items-start justify-between gap-5 overflow-hidden rounded-[2rem] border border-white/10 bg-[#111418] px-6 py-6 text-[#f5f2ec] sm:flex-row sm:items-center sm:px-9 sm:py-7">
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_100%_at_0%_50%,rgba(139,177,212,0.16),transparent_65%)]"
                          />
                          <div className="relative flex flex-col gap-1.5">
                            <span
                              style={{ fontFamily: "var(--font-template1-serif)" }}
                              className="text-2xl font-normal tracking-[-0.015em] text-white sm:text-3xl"
                            >
                              {branch.name}
                            </span>
                            <span className="text-sm tabular-nums text-[#f5f2ec]/72">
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

                          <div className="relative shrink-0">
                            {branch.booking.enabled && chrome.reserveHref ? (
                              <Template1ReserveButton
                                href={`${chrome.reserveHref}?branch=${branch.slug}`}
                                label="Book this branch"
                                className="h-11 px-6 text-sm"
                              />
                            ) : chrome.reserveHref ? (
                              <Badge
                                variant="outline"
                                className="rounded-full border-white/25 bg-white/5 px-4 py-1.5 text-xs font-medium text-[#f5f2ec]/85"
                              >
                                Walk-in service
                              </Badge>
                            ) : null}
                          </div>
                        </div>

                        {/* Dietary & collection filters */}
                        <div
                          role="group"
                          aria-label="Filter menu items"
                          className="mt-8 flex flex-wrap items-center justify-center gap-2.5 sm:mt-10"
                        >
                          <Button
                            type="button"
                            size="sm"
                            variant={activeFilter === "all" ? "default" : "outline"}
                            onClick={() => setActiveFilter("all")}
                            className={cn(
                              "h-10 rounded-full px-5 text-xs font-medium tabular-nums shadow-none transition-colors",
                              activeFilter === "all"
                                ? "border-0 bg-[#14171a] text-white hover:bg-[#3f5973]"
                                : "border-neutral-900/15 bg-white text-neutral-700 hover:border-neutral-950 hover:text-neutral-950"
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
                                "h-10 rounded-full px-5 text-xs font-medium shadow-none transition-colors",
                                activeFilter === "featured"
                                  ? "border-0 bg-[#14171a] text-white hover:bg-[#3f5973]"
                                  : "border-neutral-900/15 bg-white text-neutral-700 hover:border-neutral-950 hover:text-neutral-950"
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
                                "h-10 rounded-full px-5 text-xs font-medium shadow-none transition-colors",
                                activeFilter === "offers"
                                  ? "border-0 bg-[#14171a] text-white hover:bg-[#3f5973]"
                                  : "border-neutral-900/15 bg-white text-neutral-700 hover:border-neutral-950 hover:text-neutral-950"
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
                                  "h-10 rounded-full px-5 text-xs font-medium shadow-none transition-colors",
                                  isSelected
                                    ? "border-0 bg-[#14171a] text-white hover:bg-[#3f5973]"
                                    : "border-neutral-900/15 bg-white text-neutral-700 hover:border-neutral-950 hover:text-neutral-950"
                                )}
                              >
                                {formatTagLabel(tag)}
                              </Button>
                            );
                          })}
                        </div>

                        {sections.length === 0 ? (
                          <div className="mt-14 rounded-[2rem] border border-neutral-900/8 bg-[#f8f6f2] p-12 text-center">
                            <p className="text-base text-neutral-600">
                              No dishes match the selected filter at {branch.name}
                            </p>
                          </div>
                        ) : (
                          <div className="mt-14 flex flex-col gap-20 sm:mt-20 sm:gap-28">
                            {sections.map((section) => (
                              <section
                                key={section.id}
                                aria-labelledby={`section-${branch.id}-${section.id}`}
                                className="w-full"
                              >
                                <div className="flex flex-col items-baseline justify-between gap-2 border-b border-neutral-900/12 pb-5 sm:flex-row">
                                  <h2
                                    id={`section-${branch.id}-${section.id}`}
                                    style={{ fontFamily: "var(--font-template1-serif)" }}
                                    className="text-4xl font-normal tracking-[-0.025em] text-neutral-950 sm:text-5xl lg:text-6xl"
                                  >
                                    {section.title}
                                  </h2>
                                  <span className="text-xs font-medium tabular-nums text-neutral-500 sm:text-sm">
                                    {section.items.length}{" "}
                                    {section.items.length === 1 ? "selection" : "selections"}
                                  </span>
                                </div>

                                <ul className="grid grid-cols-1 gap-x-12 gap-y-9 pt-10 md:grid-cols-2 lg:gap-x-16">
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
                                        <li key={item.id} className="md:col-span-2">
                                          <Card className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#111418] text-[#f5f2ec] shadow-[0_24px_60px_-34px_rgba(17,20,24,0.45)] ring-0">
                                            <div
                                              aria-hidden="true"
                                              className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_90%_10%,rgba(139,177,212,0.16),transparent_65%)]"
                                            />
                                            <CardHeader className="relative border-b border-white/10 px-7 pt-7 pb-6 sm:px-10 sm:pt-9">
                                              <div className="flex flex-wrap items-baseline justify-between gap-4">
                                                <div className="flex flex-col gap-2">
                                                  <Badge
                                                    variant="secondary"
                                                    className="w-fit rounded-full border-0 bg-[#8bb1d4]/18 px-3 py-1 text-xs font-medium text-[#8bb1d4]"
                                                  >
                                                    Set menu
                                                  </Badge>
                                                  <CardTitle
                                                    style={{
                                                      fontFamily: "var(--font-template1-serif)",
                                                    }}
                                                    className="text-3xl font-normal tracking-[-0.02em] text-white sm:text-4xl"
                                                  >
                                                    {item.name}
                                                  </CardTitle>
                                                  {item.description && (
                                                    <p className="max-w-2xl text-sm leading-relaxed text-[#f5f2ec]/72 sm:text-[15px]">
                                                      {item.description}
                                                    </p>
                                                  )}
                                                </div>
                                                {(basePriceText || (item.validFrom && item.validTo)) && (
                                                  <div className="text-left sm:text-right">
                                                    {basePriceText && (
                                                      <span
                                                        style={{ fontFamily: "var(--font-template1-serif)" }}
                                                        className="text-3xl font-normal tabular-nums text-white"
                                                      >
                                                        {basePriceText}
                                                      </span>
                                                    )}
                                                    {item.validFrom && item.validTo && (
                                                      <p className="mt-1 text-xs tabular-nums text-[#f5f2ec]/60">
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
                                            <CardContent className="relative grid grid-cols-1 gap-8 px-7 py-8 sm:grid-cols-3 sm:px-10">
                                              {item.categories.map((course) => (
                                                <div
                                                  key={course.id}
                                                  className="flex flex-col gap-3"
                                                >
                                                  <h3 className="text-xs font-medium tracking-[0.08em] uppercase text-[#8bb1d4]">
                                                    {course.name}
                                                  </h3>
                                                  <Separator className="bg-white/12" />
                                                  <ul className="flex flex-col gap-2 text-sm text-[#f5f2ec]/85">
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
                                          "group flex items-start gap-5 border-b border-neutral-900/10 pb-8",
                                          item.soldOut && "opacity-60"
                                        )}
                                      >
                                        {item.imageUrl && (
                                          <div className="size-20 shrink-0 overflow-hidden rounded-2xl border border-neutral-900/8 bg-neutral-100 sm:size-24">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                              src={item.imageUrl}
                                              alt={item.name}
                                              loading="lazy"
                                              className="block size-full object-cover contrast-[1.04] saturate-[0.96] transition-transform duration-700 ease-out group-hover:scale-105"
                                            />
                                          </div>
                                        )}

                                        <div className="flex min-w-0 flex-1 flex-col gap-2">
                                          <div className="flex items-baseline justify-between gap-4">
                                            <div className="flex flex-wrap items-center gap-2">
                                              <h3
                                                style={{
                                                  fontFamily: "var(--font-template1-serif)",
                                                }}
                                                className="text-2xl leading-tight font-medium tracking-[-0.01em] text-neutral-950 sm:text-[1.7rem]"
                                              >
                                                {item.name}
                                              </h3>

                                              {item.dishOfDay && !item.soldOut && (
                                                <Badge
                                                  variant="secondary"
                                                  className="rounded-full bg-[#3f5973]/10 text-[11px] font-medium text-[#3f5973]"
                                                >
                                                  Dish of the day
                                                </Badge>
                                              )}

                                              {offerLabel && (
                                                <Badge
                                                  variant="secondary"
                                                  className="rounded-full bg-emerald-50 text-[11px] font-medium text-emerald-800"
                                                >
                                                  {offerLabel}
                                                </Badge>
                                              )}

                                              {item.soldOut && (
                                                <Badge
                                                  variant="outline"
                                                  className="rounded-full border-neutral-300 text-[11px] text-neutral-500"
                                                >
                                                  Sold out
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
                                                      className="size-3.5 stroke-[1.6] fill-amber-600/20"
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
                                                    <span className="text-base font-medium text-neutral-950">
                                                      {salePriceText}
                                                    </span>
                                                  </>
                                                ) : basePriceText ? (
                                                  <span className="text-base font-medium text-neutral-950">
                                                    {basePriceText}
                                                  </span>
                                                ) : null}
                                              </div>
                                            )}
                                          </div>

                                          {item.description && (
                                            <p className="max-w-lg text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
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
                                            <div className="mt-1.5 flex flex-col gap-1 rounded-xl border border-neutral-900/6 bg-[#f8f6f2] px-3.5 py-2.5 text-xs text-neutral-600">
                                              {item.options.map((opt) => (
                                                <div key={opt.name}>
                                                  <span className="font-medium text-neutral-900">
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
                                        </div>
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
            </div>
          </section>
        </main>
      </Template1PageMotion>

      <Template1Footer data={chrome} />
    </div>
  );
}
