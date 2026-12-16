"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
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
import { joinBase } from "@/shared/site-context";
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
import type {
  UmarellaBranch,
  UmarellaMenuItem,
  UmarellaRestaurant,
} from "@/shared/umarella-types";
import type { Template3ChromeData } from "./data";
import { Template3Footer } from "./Template3Footer";
import { Template3Header } from "./Template3Header";
import { Template3PageBanner } from "./Template3PageBanner";

interface Template3MenuPageProps {
  chrome: Template3ChromeData;
  restaurant: UmarellaRestaurant;
  menus: UmarellaMenuItem[];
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

function getActivePrice(item: UmarellaMenuItem, showPrices: boolean): string {
  if (!showPrices) return "";
  if (item.offer) {
    return formatMoney(
      {
        amountMinor: item.offer.salePriceMinor,
        currency: item.price.currency,
      },
      "en-GB",
      showPrices
    );
  }
  return formatMoney(item.price, "en-GB", showPrices);
}

function BranchInfoStrip({
  branch,
  hasGlobalReservations,
}: {
  branch: UmarellaBranch;
  hasGlobalReservations: boolean;
}) {
  const hours = formatBranchHours(branch);
  const firstHours = hours[0]
    ? `${hours[0].label}: ${hours[0].value}`
    : "Open daily";
  const addressSummary = [branch.address.line1, branch.address.city]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#285C46] sm:text-sm">
      {addressSummary && (
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="size-3.5 text-[#C6A15B]" />
          <span>{addressSummary}</span>
        </span>
      )}
      <span className="inline-flex items-center gap-1.5 tabular-nums">
        <Clock className="size-3.5 text-[#C6A15B]" />
        <span>{firstHours}</span>
      </span>
      {hasGlobalReservations &&
        (branch.booking.enabled ? (
          <Badge
            variant="secondary"
            className="rounded-full bg-[#C6A15B]/25 px-3 py-0.5 text-xs font-medium text-[#183D32]"
          >
            Bookings open
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className="rounded-full border-[#183D32]/20 px-3 py-0.5 text-xs font-medium text-[#285C46]"
          >
            Walk-in service
          </Badge>
        ))}
    </div>
  );
}

export function Template3MenuPage({
  chrome,
  restaurant,
  menus,
}: Template3MenuPageProps) {
  const showPrices = chrome.showPrices;
  const visibleBranches = useMemo(() => {
    const onSite = restaurant.branches.filter((b) => b.onWebsite !== false);
    return onSite.length > 0 ? onSite : restaurant.branches;
  }, [restaurant.branches]);
  const mainBranch = getMainBranch(restaurant);
  const [selectedBranchId, setSelectedBranchId] = useState(mainBranch.id);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [selectedDish, setSelectedDish] = useState<UmarellaMenuItem | null>(
    null
  );

  const selectedBranch = useMemo(
    () =>
      visibleBranches.find((b) => b.id === selectedBranchId) ?? mainBranch,
    [visibleBranches, selectedBranchId, mainBranch]
  );

  const branchDishes = useMemo(() => {
    const exact = menus.filter((item) => item.branchId === selectedBranchId);
    if (exact.length > 0 || visibleBranches.length > 1) return exact;
    return menus;
  }, [menus, selectedBranchId, visibleBranches.length]);

  const branchSections = useMemo(
    () => groupMenuItems(branchDishes),
    [branchDishes]
  );

  const availableDietary = useMemo(() => {
    const tags = new Set<string>();
    for (const dish of branchDishes) {
      for (const tag of dish.dietary) tags.add(tag);
    }
    return Array.from(tags);
  }, [branchDishes]);

  const filteredDishes = useMemo(() => {
    return branchDishes.filter((dish) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "featured") return dish.featured;
      if (activeFilter === "offers") return Boolean(dish.offer);
      if (activeFilter.startsWith("section:")) {
        const targetId = activeFilter.slice("section:".length);
        const dishKey = dish.group
          ? `group:${dish.group.id}`
          : `kind:${dish.kind}`;
        return dishKey === targetId;
      }
      if (activeFilter.startsWith("dietary:")) {
        const tag = activeFilter.slice("dietary:".length);
        return dish.dietary.includes(tag);
      }
      return true;
    });
  }, [branchDishes, activeFilter]);

  const groupedFilteredSections = useMemo(
    () => groupMenuItems(filteredDishes),
    [filteredDishes]
  );

  const hasFeatured = branchDishes.some((d) => d.featured);
  const hasOffers = branchDishes.some((d) => Boolean(d.offer));

  const bannerImage =
    restaurant.images[1]?.url ?? restaurant.coverUrl ?? "";

  return (
    <div id="top" className="min-h-screen bg-[#F4EBDD] text-[#183D32]">
      <Template3Header data={chrome} />

      <Template3PageBanner
        eyebrow={[
          restaurant.name,
          showPrices ? formatPriceRange(restaurant.priceRange) : null,
        ]
          .filter(Boolean)
          .join(" · ")}
        title="Our Menu"
        subtitle={
          stripHtml(restaurant.description) ||
          "Seasonal dishes prepared fresh in our kitchen."
        }
        imageUrl={bannerImage}
      />

      <main className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-24 lg:px-12">
        {menus.length === 0 ? (
          <Card className="mx-auto max-w-2xl rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] px-6 py-14 text-center shadow-none ring-0 sm:px-12">
            <CardContent className="flex flex-col items-center gap-5 p-0">
              <h2
                style={{ fontFamily: "var(--font-template3-serif)" }}
                className="text-3xl font-medium text-[#183D32] sm:text-4xl"
              >
                Our menu is being updated
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-[#183D32]/75 sm:text-base">
                New seasonal dishes for {restaurant.name} are being prepared.
                Check back soon or get in touch with our team.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {chrome.hasContactPage && (
                  <Button
                    asChild
                    className="h-11 rounded-full border-0 bg-[#183D32] px-6 text-xs font-semibold text-[#F4EBDD] hover:bg-[#285C46]"
                  >
                    <Link href={joinBase(chrome.basePath, "/contact")}>
                      Contact us
                    </Link>
                  </Button>
                )}
                {chrome.reserveHref && (
                  <Button
                    asChild
                    className="h-11 rounded-full border-0 bg-[#C6A15B] px-6 text-xs font-semibold text-[#183D32] hover:bg-[#b58f48]"
                  >
                    <Link href={chrome.reserveHref}>
                      {chrome.reserveLabel}
                    </Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
        <>
        <div className="flex flex-col items-center">
          {visibleBranches.length > 1 && (
            <Tabs
              value={selectedBranchId}
              onValueChange={(value) => {
                setSelectedBranchId(value);
                setActiveFilter("all");
              }}
              className="w-full max-w-2xl items-center"
            >
              <TabsList className="flex h-auto w-full flex-wrap justify-center gap-1 rounded-full bg-[#E9DEC9] p-1.5 group-data-horizontal/tabs:h-auto">
                {visibleBranches.map((branch) => (
                  <TabsTrigger
                    key={branch.id}
                    value={branch.id}
                    className="h-auto rounded-full px-5 py-2 text-xs font-medium text-[#285C46] data-active:bg-[#183D32] data-active:text-[#F4EBDD] data-active:shadow-sm sm:text-sm"
                  >
                    {branch.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          )}

          <BranchInfoStrip
            branch={selectedBranch}
            hasGlobalReservations={Boolean(chrome.reserveHref)}
          />

          <div
            aria-label="Filter dishes"
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            <FilterPill
              label="All dishes"
              active={activeFilter === "all"}
              onClick={() => setActiveFilter("all")}
            />
            {hasFeatured && (
              <FilterPill
                label="Featured"
                active={activeFilter === "featured"}
                onClick={() => setActiveFilter("featured")}
              />
            )}
            {hasOffers && (
              <FilterPill
                label="Offers"
                active={activeFilter === "offers"}
                onClick={() => setActiveFilter("offers")}
              />
            )}
            {branchSections.length > 1 &&
              branchSections.map((section) => (
                <FilterPill
                  key={section.id}
                  label={section.title}
                  active={activeFilter === `section:${section.id}`}
                  onClick={() => setActiveFilter(`section:${section.id}`)}
                />
              ))}
            {availableDietary.map((tag) => (
              <FilterPill
                key={tag}
                label={formatTagLabel(tag)}
                active={activeFilter === `dietary:${tag}`}
                onClick={() => setActiveFilter(`dietary:${tag}`)}
              />
            ))}
          </div>
        </div>

        {groupedFilteredSections.length === 0 ? (
          <div className="mt-16 rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] px-6 py-16 text-center">
            <p
              style={{ fontFamily: "var(--font-template3-serif)" }}
              className="text-3xl font-medium text-[#183D32]"
            >
              No dishes match this filter
            </p>
            <p className="mt-2 text-sm text-[#183D32]/75">
              Reset your filter to view all dishes at {selectedBranch.name}.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setActiveFilter("all")}
              className="mt-6 rounded-full border-[#285C46]/30 text-[#183D32] hover:bg-[#183D32] hover:text-[#F4EBDD]"
            >
              Show all dishes
            </Button>
          </div>
        ) : (
          <div className="mt-16 flex flex-col gap-20">
            {groupedFilteredSections.map((section) => (
              <section key={section.id} aria-label={section.title}>
                <div className="flex items-end justify-between border-b border-[#183D32]/12 pb-4">
                  <h2
                    style={{ fontFamily: "var(--font-template3-serif)" }}
                    className="text-3xl font-medium tracking-[-0.01em] text-[#183D32] sm:text-4xl"
                  >
                    {section.title}
                  </h2>
                  <span className="text-xs font-medium tabular-nums text-[#285C46]">
                    {section.items.length}{" "}
                    {section.items.length === 1 ? "dish" : "dishes"}
                  </span>
                </div>

                <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {section.items.map((dish) => {
                    const offerLabel = formatOfferLabel(dish, showPrices);
                    const activePrice = getActivePrice(dish, showPrices);
                    const basePrice = formatMoney(dish.price, "en-GB", showPrices);
                    const categoryLabel =
                      dish.group?.name ??
                      section.title ??
                      formatTagLabel(dish.kind);

                    return (
                      <Card
                        key={dish.id}
                        className={cn(
                          "group rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-[0_12px_36px_rgba(24,61,50,0.06)] ring-0 transition-shadow duration-300 hover:shadow-[0_20px_48px_rgba(24,61,50,0.1)]",
                          dish.soldOut && "opacity-75"
                        )}
                      >
                        <CardContent className="flex h-full flex-col items-center px-7 py-9 text-center">
                          <div className="relative flex size-44 items-center justify-center overflow-hidden rounded-full border-2 border-[#C6A15B]/35 bg-[#EDE2CF]">
                            {dish.imageUrl ? (

                              <img
                                src={dish.imageUrl}
                                alt={dish.name}
                                loading="lazy"
                                className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
                              />
                            ) : (
                              <UtensilsCrossed className="size-10 stroke-[1.25] text-[#285C46]/65" />
                            )}
                          </div>

                          <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
                            <span className="text-xs font-medium tracking-wide text-[#285C46] uppercase">
                              {categoryLabel}
                            </span>
                            {dish.dishOfDay && (
                              <Badge
                                variant="secondary"
                                className="rounded-full bg-[#C6A15B]/25 px-2.5 py-0.5 text-[11px] font-medium text-[#183D32]"
                              >
                                Dish of the day
                              </Badge>
                            )}
                            {offerLabel && (
                              <Badge
                                variant="secondary"
                                className="rounded-full bg-[#C6A15B]/25 px-2.5 py-0.5 text-[11px] font-medium text-[#183D32]"
                              >
                                {offerLabel}
                              </Badge>
                            )}
                            {dish.soldOut && (
                              <Badge
                                variant="outline"
                                className="rounded-full border-[#183D32]/25 px-2.5 py-0.5 text-[11px] font-medium text-[#285C46]"
                              >
                                Sold out
                              </Badge>
                            )}
                          </div>

                          <h3
                            style={{ fontFamily: "var(--font-template3-serif)" }}
                            className="mt-3 text-3xl leading-snug font-medium text-[#183D32]"
                          >
                            {dish.name}
                          </h3>

                          {showPrices && activePrice && (
                            <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                              <span className="text-sm font-semibold text-[#183D32]">
                                {activePrice}
                              </span>
                              {dish.offer && basePrice && (
                                <span className="text-xs text-[#183D32]/45 line-through">
                                  {basePrice}
                                </span>
                              )}
                            </div>
                          )}

                          {dish.description && (
                            <p className="mt-3 line-clamp-2 max-w-xs text-sm leading-relaxed text-[#183D32]/75">
                              {dish.description}
                            </p>
                          )}

                          <div className="mt-auto pt-7">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setSelectedDish(dish)}
                              className="h-10 rounded-full border-[#285C46]/30 bg-transparent px-6 text-xs font-medium tracking-wide text-[#183D32] transition-colors hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#183D32]"
                            >
                              <span>View dish</span>
                              <ArrowRight className="ml-1.5 size-3.5 stroke-[1.75]" />
                            </Button>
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
        </>
        )}
      </main>

      <Dialog
        open={Boolean(selectedDish)}
        onOpenChange={(open) => {
          if (!open) setSelectedDish(null);
        }}
      >
        <DialogContent className="max-h-[90svh] overflow-y-auto border-[#183D32]/15 bg-[#FAF5EC] p-0 text-[#183D32] sm:max-w-3xl">
          {selectedDish && (
            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="relative flex min-h-[260px] items-center justify-center bg-[#EDE2CF] md:col-span-5">
                {selectedDish.imageUrl ? (

                  <img
                    src={selectedDish.imageUrl}
                    alt={selectedDish.name}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 p-10 text-[#285C46]">
                    <UtensilsCrossed className="size-12 stroke-[1.25]" />
                    <span className="text-xs font-medium uppercase">
                      {selectedDish.group?.name ??
                        formatTagLabel(selectedDish.kind)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col p-6 sm:p-8 md:col-span-7">
                <DialogHeader className="text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                      {selectedDish.group?.name ??
                        formatTagLabel(selectedDish.kind)}
                    </span>
                    {selectedDish.dishOfDay && (
                      <Badge className="rounded-full bg-[#C6A15B]/30 text-[#183D32] hover:bg-[#C6A15B]/30">
                        Dish of the day
                      </Badge>
                    )}
                    {formatOfferLabel(selectedDish, showPrices) && (
                      <Badge className="rounded-full bg-[#C6A15B]/30 text-[#183D32] hover:bg-[#C6A15B]/30">
                        {formatOfferLabel(selectedDish, showPrices)}
                      </Badge>
                    )}
                  </div>

                  <DialogTitle
                    style={{ fontFamily: "var(--font-template3-serif)" }}
                    className="mt-2 text-3xl font-medium text-[#183D32] sm:text-4xl"
                  >
                    {selectedDish.name}
                  </DialogTitle>

                  {(showPrices || selectedDish.soldOut) && (
                    <div className="flex items-baseline gap-2.5 pt-1 tabular-nums">
                      {showPrices && (
                        <>
                          <span className="text-lg font-semibold text-[#183D32]">
                            {getActivePrice(selectedDish, showPrices)}
                          </span>
                          {selectedDish.offer && (
                            <span className="text-sm text-[#183D32]/45 line-through">
                              {formatMoney(selectedDish.price, "en-GB", showPrices)}
                            </span>
                          )}
                        </>
                      )}
                      {selectedDish.soldOut && (
                        <span className="text-xs font-medium text-[#285C46]">
                          Currently sold out
                        </span>
                      )}
                    </div>
                  )}

                  <DialogDescription className="pt-2 text-sm leading-relaxed text-[#183D32]/80">
                    {selectedDish.description ??
                      `Prepared fresh to order at ${restaurant.name}.`}
                  </DialogDescription>
                </DialogHeader>

                <Separator className="my-5 bg-[#183D32]/12" />

                <dl className="flex flex-col gap-3 text-xs sm:text-sm">
                  {selectedDish.dietary.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <dt className="min-w-24 font-medium text-[#183D32]">
                        Dietary
                      </dt>
                      <dd className="flex flex-wrap gap-1.5">
                        {selectedDish.dietary.map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="rounded-full bg-[#E9DEC9] text-[#183D32]"
                          >
                            {formatTagLabel(tag)}
                          </Badge>
                        ))}
                      </dd>
                    </div>
                  )}

                  {selectedDish.allergens.length > 0 && (
                    <div className="flex flex-wrap items-baseline gap-2">
                      <dt className="min-w-24 font-medium text-[#183D32]">
                        Allergens
                      </dt>
                      <dd className="text-[#183D32]/75">
                        {selectedDish.allergens.map(formatTagLabel).join(", ")}
                      </dd>
                    </div>
                  )}

                  {selectedDish.spiceLevel > 0 && (
                    <div className="flex items-center gap-2">
                      <dt className="min-w-24 font-medium text-[#183D32]">
                        Spice
                      </dt>
                      <dd className="inline-flex items-center gap-1 text-[#183D32]">
                        {Array.from({ length: selectedDish.spiceLevel }).map(
                          (_, i) => (
                            <Flame
                              key={i}
                              className="size-3.5 fill-[#C6A15B] text-[#C6A15B]"
                            />
                          )
                        )}
                        <span className="ml-1 text-xs text-[#285C46]">
                          Level {selectedDish.spiceLevel}/3
                        </span>
                      </dd>
                    </div>
                  )}

                  {(selectedDish.validFrom || selectedDish.validTo) && (
                    <div className="flex items-baseline gap-2">
                      <dt className="min-w-24 font-medium text-[#183D32]">
                        Available
                      </dt>
                      <dd className="tabular-nums text-[#183D32]/75">
                        {selectedDish.validFrom
                          ? formatDateInZone(selectedDish.validFrom)
                          : "Now"}{" "}
                        –{" "}
                        {selectedDish.validTo
                          ? formatDateInZone(selectedDish.validTo)
                          : "Ongoing"}
                      </dd>
                    </div>
                  )}
                </dl>

                {selectedDish.options.length > 0 && (
                  <div className="mt-5 rounded-xl border border-[#183D32]/10 bg-[#F4EBDD] p-4">
                    <h4 className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                      Preparation & options
                    </h4>
                    <div className="mt-3 flex flex-col gap-3">
                      {selectedDish.options.map((option) => (
                        <div key={option.name}>
                          <p className="text-xs font-medium text-[#183D32]">
                            {option.name}
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {option.choices.map((choice) => (
                              <Badge
                                key={choice.name}
                                variant="outline"
                                className="rounded-full border-[#183D32]/15 bg-[#FAF5EC] text-xs font-normal text-[#183D32]"
                              >
                                {choice.name}
                                {choice.priceDeltaMinor > 0 && showPrices && (
                                  <span className="ml-1 tabular-nums text-[#285C46]">
                                    +
                                    {formatMoney(
                                      {
                                        amountMinor: choice.priceDeltaMinor,
                                        currency: selectedDish.price.currency,
                                      },
                                      "en-GB",
                                      showPrices
                                    )}
                                  </span>
                                )}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedDish.categories.length > 0 && (
                  <div className="mt-5 rounded-xl border border-[#183D32]/10 bg-[#F4EBDD] p-4">
                    <h4 className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                      Included courses
                    </h4>
                    <div className="mt-3 flex flex-col gap-2.5 text-xs">
                      {selectedDish.categories.map((course) => (
                        <div key={course.id}>
                          <span className="font-medium text-[#183D32]">
                            {course.name}:{" "}
                          </span>
                          <span className="text-[#183D32]/75">
                            {course.items.map((part) => part.name).join(", ")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedBranch.booking.enabled && chrome.reserveHref && (
                  <div className="mt-6 flex justify-end pt-2">
                    <Button
                      asChild
                      className="h-10 rounded-full border-0 bg-[#C6A15B] px-6 text-sm font-semibold text-[#183D32] shadow-none hover:bg-[#b58f48]"
                    >
                      <Link
                        href={chrome.reserveHref}
                        className="inline-flex items-center gap-2"
                      >
                        <Calendar className="size-4 stroke-[1.75]" />
                        <span>Book a table</span>
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Template3Footer data={chrome} />
    </div>
  );
}

function FilterPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant={active ? "default" : "outline"}
      size="sm"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "h-9 rounded-full px-4 text-xs font-medium shadow-none transition-colors",
        active
          ? "border-0 bg-[#183D32] text-[#F4EBDD] hover:bg-[#285C46]"
          : "border-[#183D32]/15 bg-[#FAF5EC] text-[#285C46] hover:border-[#C6A15B] hover:bg-[#EDE2CF] hover:text-[#183D32]"
      )}
    >
      {label}
    </Button>
  );
}
