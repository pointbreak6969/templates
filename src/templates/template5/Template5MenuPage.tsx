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
import type { Template5ChromeData, Template5CtaLink } from "./data";
import { Template5Footer } from "./Template5Footer";
import { Template5Header } from "./Template5Header";
import { Template5PageBanner } from "./Template5PageBanner";
import { Template5SectionHeading } from "./Template5SectionHeading";

interface Template5MenuPageProps {
  chrome: Template5ChromeData;
  restaurant: UmarellaRestaurant;
  menus: UmarellaMenuItem[];
  bannerImage: string;
  bannerSubtitle: string;
  heading: { eyebrow: string; title: string };
  bottomCta: Template5CtaLink | null;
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

export function Template5MenuPage({
  chrome,
  restaurant,
  menus,
  bannerImage,
  bannerSubtitle,
  heading,
  bottomCta,
}: Template5MenuPageProps) {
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
    <div id="top" className="t5-root flex min-h-screen w-full flex-col bg-white">
      <Template5Header data={chrome} />

      <Template5PageBanner
        eyebrow={heading.eyebrow}
        title={heading.title}
        subtitle={bannerSubtitle}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-16 sm:px-10 sm:py-20 lg:px-12">
        <div className="mb-10 flex flex-col gap-6 border-b border-neutral-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Template5SectionHeading
              eyebrow={selectedBranch.name}
              title={heading.title}
              align="left"
            />
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#7e7e7e]">
              {selectedBranch.address.line1 && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-[#ff5600]" />
                  {selectedBranch.address.line1}, {selectedBranch.address.city}
                </span>
              )}
              {branchHours[0] && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-[#ff5600]" />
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
              <TabsList className="h-auto flex-wrap gap-2 bg-[#f7f7fd] p-1.5">
                {visibleBranches.map((branch) => (
                  <TabsTrigger
                    key={branch.id}
                    value={branch.id}
                    className="rounded-[5px] px-4 py-2 text-xs font-medium data-[state=active]:bg-[#ff5600] data-[state=active]:text-white"
                  >
                    {branch.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          )}
        </div>

        {/* Category / Dietary Filter Tabs */}
        {branchDishes.length > 0 && (
          <div className="mb-12 flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              size="sm"
              variant={filter === "all" ? "default" : "outline"}
              onClick={() => setFilter("all")}
              className={cn(
                "rounded-[5px] px-4 text-xs font-medium shadow-none",
                filter === "all"
                  ? "bg-[#ff5600] text-white hover:bg-[#e74d00]"
                  : "border-neutral-200 text-[#212025] hover:border-[#ff5600] hover:text-[#ff5600]"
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
                  "rounded-[5px] px-4 text-xs font-medium shadow-none",
                  filter === "featured"
                    ? "bg-[#ff5600] text-white hover:bg-[#e74d00]"
                    : "border-neutral-200 text-[#212025] hover:border-[#ff5600] hover:text-[#ff5600]"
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
                  "rounded-[5px] px-4 text-xs font-medium shadow-none",
                  filter === "offers"
                    ? "bg-[#ff5600] text-white hover:bg-[#e74d00]"
                    : "border-neutral-200 text-[#212025] hover:border-[#ff5600] hover:text-[#ff5600]"
                )}
              >
                Special Offers
              </Button>
            )}

            {groups.map((group) => (
              <Button
                key={group.id}
                type="button"
                size="sm"
                variant={filter === `section:${group.id}` ? "default" : "outline"}
                onClick={() => setFilter(`section:${group.id}`)}
                className={cn(
                  "rounded-[5px] px-4 text-xs font-medium shadow-none",
                  filter === `section:${group.id}`
                    ? "bg-[#ff5600] text-white hover:bg-[#e74d00]"
                    : "border-neutral-200 text-[#212025] hover:border-[#ff5600] hover:text-[#ff5600]"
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
                variant={filter === `dietary:${tag}` ? "default" : "outline"}
                onClick={() => setFilter(`dietary:${tag}`)}
                className={cn(
                  "rounded-[5px] px-4 text-xs font-medium shadow-none",
                  filter === `dietary:${tag}`
                    ? "bg-[#212025] text-white hover:bg-[#212025]/90"
                    : "border-neutral-200 text-[#7e7e7e] hover:border-[#212025] hover:text-[#212025]"
                )}
              >
                {formatTagLabel(tag)}
              </Button>
            ))}
          </div>
        )}

        {visibleGroups.length === 0 ? (
          <Card className="rounded-[10px] border border-dashed border-neutral-300 bg-[#f7f7fd] shadow-none ring-0">
            <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
              <UtensilsCrossed className="size-10 text-[#ff5600]" />
              <h2 className="t5-heading text-2xl font-semibold text-[#212025]">
                Menu Coming Soon
              </h2>
              <p className="max-w-md text-sm text-[#7e7e7e]">
                {branchDishes.length === 0
                  ? `${restaurant.name} has not published dishes for this branch yet.`
                  : "No dishes match the active filter."}
              </p>
              {filter !== "all" && (
                <Button
                  type="button"
                  onClick={() => setFilter("all")}
                  className="h-11 rounded-[6px] bg-[#ff5600] px-6 text-sm text-white hover:bg-[#e74d00]"
                >
                  Show All Dishes
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-16">
            {visibleGroups.map((group) => (
              <section key={group.id} className="space-y-8">
                <div className="flex items-baseline justify-between gap-4 border-b border-neutral-200 pb-4">
                  <h2 className="t5-heading text-2xl font-bold text-[#212025] sm:text-3xl">
                    {group.title}
                  </h2>
                  <span className="text-xs font-medium text-[#7e7e7e]">
                    {group.items.length}{" "}
                    {group.items.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {group.items.map((item) => {
                    const priceText = getActivePrice(item, chrome.showPrices);
                    const regularPrice = chrome.showPrices
                      ? formatMoney(item.price, "en-GB", chrome.showPrices)
                      : "";
                    const offerLabel = formatOfferLabel(item, chrome.showPrices);

                    return (
                      <Card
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
                        className="group cursor-pointer overflow-hidden rounded-[8px] border border-neutral-200/80 bg-white shadow-none ring-0 transition-all hover:border-[#ff5600]/45 hover:shadow-[0_10px_30px_rgba(0,0,0,0.06)]"
                      >
                        <CardContent className="flex gap-5 p-5">
                          {item.imageUrl && (
                            <div className="size-24 shrink-0 overflow-hidden rounded-[6px] bg-[#f7f7fd] sm:size-28">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                loading="lazy"
                                className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                          )}

                          <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-3">
                                <h3 className="t5-heading text-xl font-semibold text-[#212025] transition-colors group-hover:text-[#ff5600]">
                                  {item.name}
                                </h3>
                                {priceText && (
                                  <div className="flex shrink-0 flex-col items-end">
                                    <span className="t5-heading text-lg font-bold tabular-nums text-[#ff5600]">
                                      {priceText}
                                    </span>
                                    {item.offer && regularPrice && (
                                      <span className="text-xs line-through tabular-nums text-[#7e7e7e]">
                                        {regularPrice}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>

                              {item.description && (
                                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#7e7e7e]">
                                  {item.description}
                                </p>
                              )}
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-1.5">
                              {item.featured && (
                                <Badge className="rounded-[4px] bg-[#ff5600]/12 text-[11px] font-medium text-[#ff5600]">
                                  <Flame className="mr-1 size-3" />
                                  Popular
                                </Badge>
                              )}
                              {offerLabel && (
                                <Badge className="rounded-[4px] bg-[#ff5600] text-[11px] font-medium text-white">
                                  {offerLabel}
                                </Badge>
                              )}
                              {item.soldOut && (
                                <Badge variant="secondary" className="text-[11px]">
                                  Sold Out
                                </Badge>
                              )}
                              {(item.dietary ?? []).slice(0, 2).map((tag) => (
                                <Badge
                                  key={tag}
                                  variant="outline"
                                  className="rounded-[4px] border-neutral-200 text-[11px] text-[#7e7e7e]"
                                >
                                  {formatTagLabel(tag)}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        {bottomCta && (
          <div className="mt-20 rounded-[10px] bg-[#f7f7fd] px-8 py-12 text-center">
            <h2 className="t5-heading text-2xl font-bold text-[#212025] sm:text-3xl">
              Ready to dine with us?
            </h2>
            <div className="mt-6">
              <Button
                asChild
                className="h-12 rounded-[6px] bg-[#ff5600] px-8 text-sm font-medium text-white shadow-none hover:bg-[#e74d00]"
              >
                <Link
                  href={bottomCta.href}
                  className="inline-flex items-center gap-2"
                >
                  <span>{bottomCta.label}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </main>

      <Dialog
        open={Boolean(activeDish)}
        onOpenChange={(open) => {
          if (!open) setActiveDish(null);
        }}
      >
        {activeDish && (
          <DialogContent className="max-w-lg bg-white text-[#212025]">
            <DialogHeader>
              <DialogTitle className="t5-heading text-2xl font-bold text-[#212025]">
                {activeDish.name}
              </DialogTitle>
              {activeDish.description && (
                <DialogDescription className="text-sm leading-relaxed text-[#7e7e7e]">
                  {activeDish.description}
                </DialogDescription>
              )}
            </DialogHeader>

            {activeDish.imageUrl && (
              <div className="overflow-hidden rounded-[8px] bg-[#f7f7fd]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeDish.imageUrl}
                  alt={activeDish.name}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              {getActivePrice(activeDish, chrome.showPrices) && (
                <span className="t5-heading text-2xl font-bold tabular-nums text-[#ff5600]">
                  {getActivePrice(activeDish, chrome.showPrices)}
                </span>
              )}
              {activeDish.spiceLevel > 0 && (
                <span className="text-xs text-[#7e7e7e]">
                  Spice level: {activeDish.spiceLevel}
                </span>
              )}
            </div>

            {(activeDish.allergens?.length || activeDish.dietary?.length) ? (
              <>
                <Separator />
                <div className="flex flex-wrap gap-2">
                  {(activeDish.dietary ?? []).map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="border-[#ff5600]/30 text-xs text-[#ff5600]"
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

      <Template5Footer data={chrome} />
    </div>
  );
}
