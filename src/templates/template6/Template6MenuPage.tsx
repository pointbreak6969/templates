"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Flame,
  MapPin,
  UtensilsCrossed,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  formatBranchHours,
  formatMoney,
  formatTagLabel,
  getMainBranch,
  groupMenuItems,
} from "@/shared/umarella-helpers";
import type {
  UmarellaBranch,
  UmarellaMenuItem,
  UmarellaRestaurant,
} from "@/shared/umarella-types";
import type { Template6ChromeData, Template6CtaLink } from "./data";
import { Template6Footer } from "./Template6Footer";
import { Template6Header } from "./Template6Header";
import { Template6PageBanner } from "./Template6PageBanner";

interface Template6MenuPageProps {
  chrome: Template6ChromeData;
  restaurant: UmarellaRestaurant;
  menus: UmarellaMenuItem[];
  bannerImage: string;
  bannerSubtitle: string;
  heading: { eyebrow: string; title: string };
  bottomCta: Template6CtaLink | null;
}

type FilterKey =
  | "all"
  | "featured"
  | "offers"
  | `section:${string}`
  | `dietary:${string}`;

function formatOfferLabel(
  item: UmarellaMenuItem,
  showPrices: boolean
): string | null {
  if (!item.offer) return null;
  if (item.offer.label) return item.offer.label;
  if (item.offer.kind === "PERCENT") return `${item.offer.value}% Off`;
  if (!showPrices) return "Special Offer";
  return `Save ${formatMoney(
    { amountMinor: item.offer.value, currency: item.price.currency },
    "en-GB",
    showPrices
  )}`;
}

function getActivePrice(item: UmarellaMenuItem, showPrices: boolean): string {
  if (!showPrices) return "";
  if (item.offer) {
    return formatMoney(
      { amountMinor: item.offer.salePriceMinor, currency: item.price.currency },
      "en-GB",
      showPrices
    );
  }
  return formatMoney(item.price, "en-GB", showPrices);
}

export function Template6MenuPage({
  chrome,
  restaurant,
  menus,
  bannerImage,
  bannerSubtitle,
  heading,
  bottomCta,
}: Template6MenuPageProps) {
  const visibleBranches = useMemo(
    () => restaurant.branches.filter((b) => b.onWebsite),
    [restaurant.branches]
  );
  const mainBranch = getMainBranch(restaurant);
  const [selectedBranchId, setSelectedBranchId] = useState(mainBranch.id);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [activeDish, setActiveDish] = useState<UmarellaMenuItem | null>(null);

  const selectedBranch: UmarellaBranch =
    visibleBranches.find((b) => b.id === selectedBranchId) ?? mainBranch;

  const branchDishes = useMemo(() => {
    const exact = menus.filter((item) => item.branchId === selectedBranch.id);
    return exact.length > 0 ? exact : menus;
  }, [menus, selectedBranch.id]);

  const groups = useMemo(() => groupMenuItems(branchDishes), [branchDishes]);
  const dietaryTags = useMemo(() => {
    const set = new Set<string>();
    for (const item of branchDishes) {
      for (const tag of item.dietary ?? []) set.add(tag);
    }
    return Array.from(set);
  }, [branchDishes]);

  const hasFeatured = branchDishes.some((d) => d.featured);
  const hasOffers = branchDishes.some((d) => Boolean(d.offer));

  const visibleGroups = useMemo(() => {
    if (filter === "all") return groups;
    if (filter === "featured") {
      return groups
        .map((g) => ({ ...g, items: g.items.filter((i) => i.featured) }))
        .filter((g) => g.items.length > 0);
    }
    if (filter === "offers") {
      return groups
        .map((g) => ({ ...g, items: g.items.filter((i) => Boolean(i.offer)) }))
        .filter((g) => g.items.length > 0);
    }
    if (filter.startsWith("section:")) {
      const id = filter.slice("section:".length);
      return groups.filter((g) => g.id === id);
    }
    if (filter.startsWith("dietary:")) {
      const tag = filter.slice("dietary:".length);
      return groups
        .map((g) => ({
          ...g,
          items: g.items.filter((i) => i.dietary?.includes(tag)),
        }))
        .filter((g) => g.items.length > 0);
    }
    return groups;
  }, [groups, filter]);

  const branchHours = formatBranchHours(selectedBranch);

  return (
    <div id="top" className="t6-root flex min-h-screen w-full flex-col bg-white">
      <Template6Header data={chrome} />

      <Template6PageBanner
        scriptEyebrow={heading.eyebrow}
        title={heading.title}
        subtitle={bannerSubtitle}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="t6-pattern-light flex-1 px-6 py-20 sm:px-10 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col gap-6 border-b border-[#d9d9d9] pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="t6-script text-2xl text-[#d61c22]">
                {selectedBranch.name}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#666666]">
                {selectedBranch.address.line1 && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-[#ec1d25]" />
                    {selectedBranch.address.line1}, {selectedBranch.address.city}
                  </span>
                )}
                {branchHours[0] && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5 text-[#ec1d25]" />
                    {branchHours[0].label}: {branchHours[0].value}
                  </span>
                )}
              </div>
            </div>

            {visibleBranches.length > 1 && (
              <Tabs
                value={selectedBranch.id}
                onValueChange={(value) => {
                  setSelectedBranchId(value);
                  setFilter("all");
                }}
              >
                <TabsList className="h-auto flex-wrap gap-2 bg-white p-1.5">
                  {visibleBranches.map((branch) => (
                    <TabsTrigger
                      key={branch.id}
                      value={branch.id}
                      className="rounded-[8px] px-4 py-2 text-xs tracking-wider uppercase data-[state=active]:bg-[#111111] data-[state=active]:text-white"
                    >
                      {branch.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            )}
          </div>

          {branchDishes.length > 0 && (
            <div className="mb-14 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={filter === "all" ? "default" : "outline"}
                onClick={() => setFilter("all")}
                className={cn(
                  "rounded-[10px] px-4 text-xs tracking-wider uppercase shadow-none",
                  filter === "all"
                    ? "bg-[#111111] text-white hover:bg-[#ec1d25]"
                    : "border-[#d9d9d9] bg-white text-[#222222] hover:bg-[#111111] hover:text-white"
                )}
              >
                All ({branchDishes.length})
              </Button>
              {hasFeatured && (
                <Button
                  type="button"
                  size="sm"
                  variant={filter === "featured" ? "default" : "outline"}
                  onClick={() => setFilter("featured")}
                  className={cn(
                    "rounded-[10px] px-4 text-xs tracking-wider uppercase shadow-none",
                    filter === "featured"
                      ? "bg-[#111111] text-white hover:bg-[#ec1d25]"
                      : "border-[#d9d9d9] bg-white text-[#222222] hover:bg-[#111111] hover:text-white"
                  )}
                >
                  Featured
                </Button>
              )}
              {hasOffers && (
                <Button
                  type="button"
                  size="sm"
                  variant={filter === "offers" ? "default" : "outline"}
                  onClick={() => setFilter("offers")}
                  className={cn(
                    "rounded-[10px] px-4 text-xs tracking-wider uppercase shadow-none",
                    filter === "offers"
                      ? "bg-[#111111] text-white hover:bg-[#ec1d25]"
                      : "border-[#d9d9d9] bg-white text-[#222222] hover:bg-[#111111] hover:text-white"
                  )}
                >
                  Specials
                </Button>
              )}
              {groups.map((group) => (
                <Button
                  key={group.id}
                  type="button"
                  size="sm"
                  variant={
                    filter === `section:${group.id}` ? "default" : "outline"
                  }
                  onClick={() => setFilter(`section:${group.id}`)}
                  className={cn(
                    "rounded-[10px] px-4 text-xs tracking-wider uppercase shadow-none",
                    filter === `section:${group.id}`
                      ? "bg-[#111111] text-white hover:bg-[#ec1d25]"
                      : "border-[#d9d9d9] bg-white text-[#222222] hover:bg-[#111111] hover:text-white"
                  )}
                >
                  {group.title}
                </Button>
              ))}
              {dietaryTags.map((tag) => (
                <Button
                  key={tag}
                  type="button"
                  size="sm"
                  variant={
                    filter === `dietary:${tag}` ? "default" : "outline"
                  }
                  onClick={() => setFilter(`dietary:${tag}`)}
                  className={cn(
                    "rounded-[10px] px-4 text-xs tracking-wider uppercase shadow-none",
                    filter === `dietary:${tag}`
                      ? "bg-[#ec1d25] text-white hover:bg-[#d61c22]"
                      : "border-[#d9d9d9] bg-white text-[#666666] hover:bg-[#ec1d25] hover:text-white"
                  )}
                >
                  {formatTagLabel(tag)}
                </Button>
              ))}
            </div>
          )}

          {visibleGroups.length === 0 ? (
            <Card className="rounded-[10px] border-2 border-dashed border-[#d9d9d9] bg-white shadow-none ring-0">
              <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
                <UtensilsCrossed className="size-10 text-[#ec1d25]" />
                <h2 className="t6-display text-2xl font-medium tracking-wider text-[#222222] uppercase">
                  Menu Coming Soon
                </h2>
                <p className="max-w-md text-sm text-[#666666]">
                  {branchDishes.length === 0
                    ? `${restaurant.name} has not published dishes for this branch yet.`
                    : "No dishes match the selected filter."}
                </p>
                {filter !== "all" && (
                  <Button
                    type="button"
                    onClick={() => setFilter("all")}
                    className="rounded-[10px] bg-[#111111] px-6 text-xs tracking-widest text-white uppercase hover:bg-[#ec1d25]"
                  >
                    Show All
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            /* Pato signature two-column dotted-leader menu sections */
            <div className="grid grid-cols-1 gap-x-16 gap-y-14 lg:grid-cols-2">
              {visibleGroups.map((group) => (
                <section key={group.id}>
                  <h2 className="t6-display mb-7 text-2xl font-medium tracking-[0.14em] text-[#222222] uppercase">
                    {group.title}
                  </h2>

                  <div className="space-y-8">
                    {group.items.map((item) => {
                      const priceText = getActivePrice(item, chrome.showPrices);
                      const regularPrice = chrome.showPrices
                        ? formatMoney(item.price, "en-GB", chrome.showPrices)
                        : "";
                      const offerLabel = formatOfferLabel(
                        item,
                        chrome.showPrices
                      );

                      return (
                        <div
                          key={item.id}
                          onClick={() => setActiveDish(item)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setActiveDish(item);
                            }
                          }}
                          className="group cursor-pointer"
                        >
                          <div className="flex items-baseline justify-between">
                            <span className="t6-display text-lg font-light tracking-wider text-[#333333] uppercase transition-colors group-hover:text-[#ec1d25]">
                              {item.name}
                            </span>

                            {priceText && (
                              <>
                                <div className="t6-menu-leader hidden sm:block" />
                                <div className="flex shrink-0 items-baseline gap-2">
                                  <span className="text-xl font-normal tabular-nums text-[#333333]">
                                    {priceText}
                                  </span>
                                  {item.offer && regularPrice && (
                                    <span className="text-xs line-through tabular-nums text-[#999999]">
                                      {regularPrice}
                                    </span>
                                  )}
                                </div>
                              </>
                            )}
                          </div>

                          {item.description && (
                            <p className="mt-1 text-[13px] leading-relaxed text-[#666666]">
                              {item.description}
                            </p>
                          )}

                          {(item.featured || offerLabel || item.soldOut || item.dietary.length > 0) && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {item.featured && (
                                <Badge className="rounded-[4px] bg-[#ec1d25]/10 text-[10px] font-medium text-[#ec1d25]">
                                  <Flame className="mr-1 size-3" />
                                  Popular
                                </Badge>
                              )}
                              {offerLabel && (
                                <Badge className="rounded-[4px] bg-[#ec1d25] text-[10px] text-white">
                                  {offerLabel}
                                </Badge>
                              )}
                              {item.soldOut && (
                                <Badge variant="secondary" className="text-[10px]">
                                  Sold Out
                                </Badge>
                              )}
                              {(item.dietary ?? []).slice(0, 2).map((tag) => (
                                <Badge
                                  key={tag}
                                  variant="outline"
                                  className="rounded-[4px] border-[#d9d9d9] bg-white text-[10px] text-[#666666]"
                                >
                                  {formatTagLabel(tag)}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}

          {bottomCta && (
            <div className="mt-20 rounded-[10px] bg-[#222222] px-8 py-12 text-center text-white">
              <p className="t6-script text-2xl text-[#ec1d25]">
                {restaurant.name}
              </p>
              <h2 className="t6-display mt-2 text-2xl font-bold tracking-[0.12em] uppercase sm:text-3xl">
                Join Us for Dinner
              </h2>
              <div className="mt-6">
                <Button
                  asChild
                  className="h-11 rounded-[10px] bg-white px-8 text-xs font-normal tracking-widest text-[#ec1d25] uppercase shadow-none hover:bg-[#ec1d25] hover:text-white"
                >
                  <Link
                    href={bottomCta.href}
                    className="inline-flex items-center gap-2"
                  >
                    <span>{bottomCta.label}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Dialog
        open={Boolean(activeDish)}
        onOpenChange={(open) => {
          if (!open) setActiveDish(null);
        }}
      >
        {activeDish && (
          <DialogContent className="max-w-lg bg-white text-[#222222]">
            <DialogHeader>
              <DialogTitle className="t6-display text-xl font-bold tracking-wider uppercase">
                {activeDish.name}
              </DialogTitle>
              {activeDish.description && (
                <DialogDescription className="text-sm text-[#666666]">
                  {activeDish.description}
                </DialogDescription>
              )}
            </DialogHeader>

            {activeDish.imageUrl && (
              <div className="overflow-hidden rounded-[10px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeDish.imageUrl}
                  alt={activeDish.name}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            )}

            {getActivePrice(activeDish, chrome.showPrices) && (
              <p className="text-xl font-bold tabular-nums text-[#ec1d25]">
                {getActivePrice(activeDish, chrome.showPrices)}
              </p>
            )}

            {(activeDish.allergens?.length || activeDish.dietary?.length) ? (
              <>
                <Separator />
                <div className="flex flex-wrap gap-2">
                  {(activeDish.dietary ?? []).map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="border-[#ec1d25]/35 text-xs text-[#ec1d25]"
                    >
                      {formatTagLabel(tag)}
                    </Badge>
                  ))}
                  {(activeDish.allergens ?? []).map((allergen) => (
                    <Badge
                      key={allergen}
                      variant="secondary"
                      className="text-xs"
                    >
                      Contains {formatTagLabel(allergen)}
                    </Badge>
                  ))}
                </div>
              </>
            ) : null}
          </DialogContent>
        )}
      </Dialog>

      <Template6Footer data={chrome} />
    </div>
  );
}
