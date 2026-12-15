"use client";

import Link from "next/link";
import { ArrowRight, Clock, MapPin, UtensilsCrossed } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatTagLabel, getMainBranch } from "@/shared/umarella-helpers";
import type { UmarellaRestaurant } from "@/shared/umarella-types";
import {
  TEMPLATE9_DEMO_IMAGES,
  type Template9ChromeData,
  type Template9CtaLink,
  type Template9MenuCategory,
} from "./data";
import { Template9Footer } from "./Template9Footer";
import { Template9Header } from "./Template9Header";
import { Template9PageBanner } from "./Template9PageBanner";
import { Template9SectionHeading } from "./Template9SectionHeading";

interface Template9MenuPageProps {
  chrome: Template9ChromeData;
  restaurant: UmarellaRestaurant;
  categories: Template9MenuCategory[];
  bannerImage: string;
  bannerSubtitle: string;
  heading: { eyebrow: string; title: string };
  bottomCta: Template9CtaLink | null;
}

export function Template9MenuPage({
  chrome,
  restaurant,
  categories,
  bannerImage,
  bannerSubtitle,
  heading,
  bottomCta,
}: Template9MenuPageProps) {
  const mainBranch = getMainBranch(restaurant);

  return (
    <div id="top" className="t9-root flex min-h-screen w-full flex-col bg-white">
      <Template9Header data={chrome} />

      <Template9PageBanner
        eyebrow={heading.eyebrow}
        title="Food Menu"
        subtitle={bannerSubtitle}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="flex-1 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-10 lg:py-24">
          <Template9SectionHeading
            title={heading.title}
            subtitle={bannerSubtitle || undefined}
            iconUrl={TEMPLATE9_DEMO_IMAGES.icons.menuVegan}
            tone="light"
            className="mb-8"
          />

          <div className="t9-body mb-12 flex flex-wrap justify-center gap-6 text-xs font-light text-[#5e493a]">
            {mainBranch.address.line1 && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-[#fb6e14]" />
                {mainBranch.address.line1}, {mainBranch.address.city}
              </span>
            )}
            {mainBranch.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-[#fb6e14]" />
                {mainBranch.phone}
              </span>
            )}
          </div>

          {categories.length === 0 ? (
            <div className="mx-auto flex max-w-md flex-col items-center gap-4 border-2 border-dashed border-[#fb6e14]/40 py-16 text-center">
              <UtensilsCrossed className="size-10 text-[#fb6e14]" />
              <h2 className="t9-serif text-3xl italic text-black">
                Menu Coming Soon
              </h2>
              <p className="t9-body text-sm font-light text-[#5e493a]">
                {restaurant.name} has not published dishes yet.
              </p>
            </div>
          ) : (
            <Tabs defaultValue={categories[0].id} className="w-full">
              <TabsList className="mx-auto mb-14 flex h-auto w-full flex-wrap justify-center gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
                {categories.map((category) => (
                  <TabsTrigger
                    key={category.id}
                    value={category.id}
                    className="t9-serif h-auto flex-none rounded border-2 border-[#e6e6e6] bg-white px-6 py-2.5 text-xs font-bold tracking-[1.5px] text-black uppercase shadow-none transition-colors data-[state=active]:border-[#fb6e14] data-[state=active]:bg-[#fb6e14] data-[state=active]:text-white"
                  >
                    {category.title}
                  </TabsTrigger>
                ))}
              </TabsList>

              {categories.map((category) => (
                <TabsContent
                  key={category.id}
                  value={category.id}
                  className="mt-0"
                >
                  <div className="mb-10 flex items-center gap-4 border-b border-[#e6e6e6] pb-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        category.iconKind === "drinks"
                          ? TEMPLATE9_DEMO_IMAGES.icons.menuDrinks
                          : TEMPLATE9_DEMO_IMAGES.icons.menuDishes
                      }
                      alt=""
                      aria-hidden="true"
                      className="h-12 w-auto object-contain"
                    />
                    <h3 className="t9-serif text-3xl font-normal italic text-black">
                      {category.title}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-x-12 gap-y-6 md:grid-cols-2">
                    {category.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-4 border-b border-dotted border-[#cccccc] pb-6"
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-4">
                          {item.imageUrl && (
                            <figure className="size-20 shrink-0 overflow-hidden rounded bg-[#f5f5f5]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                loading="lazy"
                                className="size-full object-cover"
                              />
                            </figure>
                          )}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="t9-serif text-xl font-normal text-black">
                                {item.name}
                              </h4>
                              {item.offerLabel && (
                                <Badge className="rounded bg-[#faebcd] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#fb6e14] uppercase">
                                  {item.offerLabel}
                                </Badge>
                              )}
                            </div>
                            {item.description && (
                              <p className="t9-body mt-1.5 text-sm leading-relaxed font-light text-[#5e493a]">
                                {item.description}
                              </p>
                            )}
                            {item.dietary.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {item.dietary.map((tag) => (
                                  <Badge
                                    key={tag}
                                    variant="outline"
                                    className="rounded border-[#e6e6e6] px-2 py-0 text-[10px] font-normal text-[#5e493a]"
                                  >
                                    {formatTagLabel(tag)}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {item.priceLabel && (
                          <span className="t9-serif shrink-0 text-xl font-normal text-[#fb6e14] tabular-nums">
                            {item.priceLabel}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          )}

          {bottomCta && (
            <div className="t9-wood mt-20 px-8 py-14 text-center text-white">
              <p className="text-xs tracking-[2px] text-[#fb6e14] uppercase">
                {restaurant.name}
              </p>
              <h2 className="t9-serif mt-3 text-3xl font-normal italic text-white sm:text-4xl">
                Reserve Your Evening Table
              </h2>
              <Button
                asChild
                className="t9-btn mt-8 h-auto px-9 py-4 shadow-none"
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
          )}
        </div>
      </main>

      <Template9Footer data={chrome} />
    </div>
  );
}
