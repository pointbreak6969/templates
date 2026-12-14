"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, MapPin, Phone, Utensils } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import type { Template4ChromeData } from "./data";
import { Template4CtaBanner } from "./Template4CtaBanner";
import { Template4Footer } from "./Template4Footer";
import { Template4Header } from "./Template4Header";
import { Template4PageBanner } from "./Template4PageBanner";
import { Template4SectionHeading } from "./Template4SectionHeading";

interface Template4MenuPageProps {
  chrome: Template4ChromeData;
  restaurant: UmarellaRestaurant;
  menus: UmarellaMenuItem[];
  bannerSubtitle?: string;
  heading?: { eyebrow: string; title: string };
  bottomCta?: {
    title: string;
    buttonLabel: string;
    buttonHref: string;
  } | null;
}

type FilterKey =
  | "all"
  | "featured"
  | "offers"
  | "vegetarian"
  | "vegan"
  | "gluten-free";

const DIETARY_LABELS: Record<string, string> = {
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  "gluten-free": "Gluten-free",
  "dairy-free": "Dairy-free",
  spicy: "Spicy",
};

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "R"
  );
}

function BranchStrip({
  branch,
  reserveHref,
}: {
  branch: UmarellaBranch;
  reserveHref: string | null;
}) {
  const hours = formatBranchHours(branch);
  const addressSummary = [branch.address.line1, branch.address.city]
    .filter(Boolean)
    .join(", ");
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border border-[#eeeeee] bg-[#fafafa] px-5 py-3.5 text-xs text-[#666666]">
      {addressSummary && (
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="size-3.5 text-[#e52b34]" />
          <span>{addressSummary}</span>
        </span>
      )}
      {hours[0] && (
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <Clock className="size-3.5 text-[#e52b34]" />
          <span>
            {hours[0].label}: {hours[0].value}
          </span>
        </span>
      )}
      {branch.phone && (
        <a
          href={`tel:${branch.phone}`}
          className="inline-flex items-center gap-1.5 font-medium text-black/80 tabular-nums hover:text-[#e52b34]"
        >
          <Phone className="size-3.5 text-[#e52b34]" />
          <span>{branch.phone}</span>
        </a>
      )}
      {reserveHref && branch.booking.enabled && (
        <Link
          href={`${reserveHref}?branch=${branch.slug}`}
          className="inline-flex items-center gap-1 font-semibold text-[#e52b34] hover:underline"
        >
          <Calendar className="size-3.5" />
          <span>Book this branch</span>
        </Link>
      )}
    </div>
  );
}

export function Template4MenuPage({
  chrome,
  restaurant,
  menus,
  bannerSubtitle,
  heading,
  bottomCta = null,
}: Template4MenuPageProps) {
  const visibleBranches = restaurant.branches.filter(
    (b) => b.onWebsite !== false
  );
  const mainBranch = getMainBranch(restaurant);
  const [selectedBranchId, setSelectedBranchId] = useState(mainBranch.id);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  const selectedBranch = useMemo(
    () =>
      visibleBranches.find((b) => b.id === selectedBranchId) ?? mainBranch,
    [visibleBranches, selectedBranchId, mainBranch]
  );

  const branchItems = useMemo(() => {
    const exact = menus.filter((item) => item.branchId === selectedBranch.id);
    if (exact.length > 0 || visibleBranches.length > 1) return exact;
    return menus;
  }, [menus, selectedBranch.id, visibleBranches.length]);

  const filteredItems = useMemo(() => {
    return branchItems.filter((item) => {
      if (activeFilter === "featured") return item.featured;
      if (activeFilter === "offers") return Boolean(item.offer);
      if (
        activeFilter === "vegetarian" ||
        activeFilter === "vegan" ||
        activeFilter === "gluten-free"
      ) {
        const normalized = activeFilter.replace("-", "_");
        return (
          item.dietary.includes(activeFilter) ||
          item.dietary.includes(normalized)
        );
      }
      return true;
    });
  }, [branchItems, activeFilter]);

  const sections = useMemo(() => groupMenuItems(filteredItems), [filteredItems]);
  const brandInitials = useMemo(
    () => getInitials(restaurant.name),
    [restaurant.name]
  );

  const bannerImage =
    restaurant.images[1]?.url ?? restaurant.coverUrl ?? "";

  const bannerTitle = "Menu";
  const bannerText =
    bannerSubtitle?.trim() ||
    "Seasonal starters, signature mains, sides, and house drinks.";
  const menuHeading = heading ?? { eyebrow: "Specialties", title: "Our Menu" };

  const filters: { key: FilterKey; label: string }[] = [
    { key: "all", label: "All dishes" },
    { key: "featured", label: "Featured" },
    { key: "offers", label: "Special offers" },
    { key: "vegetarian", label: "Vegetarian" },
    { key: "vegan", label: "Vegan" },
    { key: "gluten-free", label: "Gluten-free" },
  ];

  return (
    <div id="top" className="min-h-screen w-full bg-white text-[#666666]">
      <Template4Header data={chrome} />

      <Template4PageBanner
        title={bannerTitle}
        subtitle={bannerText}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-24">
        <Template4SectionHeading
          eyebrow={menuHeading.eyebrow}
          title={menuHeading.title}
          className="mb-8"
        />

        {menus.length === 0 ? (
          <Card className="mx-auto max-w-2xl rounded-[2px] border border-dashed border-[#e5e5e5] bg-[#fafafa] px-6 py-12 text-center shadow-none ring-0 sm:px-10">
            <CardContent className="flex flex-col items-center gap-4 p-0">
              <h2 className="text-2xl font-bold text-black/85">
                Our menu is being updated
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-[#666666]">
                Seasonal dishes for {restaurant.name} are currently being
                prepared. Check back soon or contact our team directly.
              </p>
              {bottomCta && (
                <Button
                  asChild
                  className="mt-2 h-10 rounded-[2px] border-0 bg-[#e52b34] px-6 text-xs font-semibold tracking-wider text-white uppercase shadow-none hover:bg-[#c82028]"
                >
                  <Link href={bottomCta.buttonHref}>{bottomCta.buttonLabel}</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
        <>
        {/* Branch Tabs */}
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
              <TabsList className="flex h-auto w-full flex-wrap justify-center gap-1.5 rounded-[2px] bg-[#fafafa] p-1.5 group-data-horizontal/tabs:h-auto">
                {visibleBranches.map((branch) => (
                  <TabsTrigger
                    key={branch.id}
                    value={branch.id}
                    className="h-auto rounded-[2px] px-5 py-2.5 text-xs font-medium tracking-wider text-black/70 uppercase data-active:bg-[#e52b34] data-active:text-white data-active:shadow-none sm:text-sm"
                  >
                    {branch.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          )}

          <BranchStrip
            branch={selectedBranch}
            reserveHref={chrome.reserveHref}
          />

          {/* Dietary & Highlight Filter Buttons */}
          <div
            aria-label="Filter menu items"
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            {filters.map((filter) => (
              <Button
                key={filter.key}
                type="button"
                variant="outline"
                onClick={() => setActiveFilter(filter.key)}
                className={cn(
                  "h-9 rounded-[2px] px-4 text-xs font-medium tracking-wider uppercase shadow-none transition-colors",
                  activeFilter === filter.key
                    ? "border-[#e52b34] bg-[#e52b34] text-white hover:bg-[#c82028] hover:text-white"
                    : "border-[#e5e5e5] bg-white text-black/70 hover:border-[#e52b34] hover:text-[#e52b34]"
                )}
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Grouped Menu Grid */}
        {sections.length === 0 ? (
          <div className="mt-14 border border-dashed border-[#e5e5e5] bg-[#fafafa] px-6 py-12 text-center">
            <p className="text-base font-medium text-black/80">
              No dishes match this filter at {selectedBranch.name}.
            </p>
            <Button
              type="button"
              onClick={() => setActiveFilter("all")}
              className="mt-4 h-10 rounded-[2px] border-0 bg-[#e52b34] px-5 text-xs font-semibold tracking-wider text-white uppercase shadow-none hover:bg-[#c82028]"
            >
              Show all dishes
            </Button>
          </div>
        ) : (
          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2">
            {sections.map((section) => (
              <section
                key={section.id}
                className="group relative border-[1.5px] border-dashed border-[#e5e5e5] bg-[#fcfcfc] px-6 pt-10 pb-4 transition-colors duration-300 hover:border-[#e52b34]"
              >
                <Utensils
                  aria-hidden="true"
                  className="absolute top-3 left-3 size-8 stroke-[1.25] text-black/8 transition-colors group-hover:text-[#e52b34]/20"
                />
                <h3 className="mb-7 text-center text-xl font-bold tracking-wide text-black/85 uppercase">
                  {section.title}
                </h3>

                <div className="divide-y divide-dashed divide-[#e5e5e5]">
                  {section.items.map((item) => {
                    const priceText = item.offer
                      ? formatMoney(
                          {
                            amountMinor: item.offer.salePriceMinor,
                            currency: item.price.currency,
                          },
                          "en-GB",
                          chrome.showPrices
                        )
                      : formatMoney(item.price, "en-GB", chrome.showPrices);

                    return (
                      <div
                        key={item.id}
                        className="group/item flex items-start gap-4 py-5 first:pt-0"
                      >
                        <div className="size-20 shrink-0 overflow-hidden rounded-full bg-[#eeeeee]">
                          {item.imageUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              loading="lazy"
                              className="size-full object-cover"
                            />
                          ) : (
                            <div className="flex size-full items-center justify-center text-xs font-bold text-[#999999]">
                              {brandInitials}
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="text-[17px] leading-snug font-medium text-black/85 transition-colors group-hover/item:text-[#e52b34]">
                                {item.name}
                              </h4>
                              {(item.dishOfDay || item.offer || item.soldOut) && (
                                <div className="mt-1 flex flex-wrap gap-1.5">
                                  {item.dishOfDay && (
                                    <Badge className="rounded-[2px] bg-[#e52b34]/12 px-2 py-0.5 text-[10px] font-semibold text-[#e52b34] uppercase hover:bg-[#e52b34]/12">
                                      Dish of the day
                                    </Badge>
                                  )}
                                  {item.offer && (
                                    <Badge className="rounded-[2px] bg-[#e52b34] px-2 py-0.5 text-[10px] font-semibold text-white uppercase">
                                      {item.offer.label ?? "Special"}
                                    </Badge>
                                  )}
                                  {item.soldOut && (
                                    <Badge
                                      variant="secondary"
                                      className="rounded-[2px] px-2 py-0.5 text-[10px] uppercase"
                                    >
                                      Sold out
                                    </Badge>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="shrink-0 text-right">
                              {chrome.showPrices && (
                                <span className="text-lg font-semibold text-[#e52b34] tabular-nums">
                                  {priceText}
                                </span>
                              )}
                              {chrome.showPrices && item.offer && (
                                <span className="block text-xs text-[#999999] line-through tabular-nums">
                                  {formatMoney(item.price, "en-GB", chrome.showPrices)}
                                </span>
                              )}
                            </div>
                          </div>

                          {item.description && (
                            <p className="mt-1.5 text-sm leading-relaxed text-black/65">
                              {item.description}
                            </p>
                          )}

                          {item.dietary.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {item.dietary.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-[2px] border border-[#e5e5e5] bg-white px-2 py-0.5 text-[11px] text-[#666666]"
                                >
                                  {DIETARY_LABELS[tag] ?? formatTagLabel(tag)}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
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

      {bottomCta && (
        <Template4CtaBanner
          title={bottomCta.title}
          buttonLabel={bottomCta.buttonLabel}
          buttonHref={bottomCta.buttonHref}
        />
      )}

      <Template4Footer data={chrome} />
    </div>
  );
}
