"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Clock, MapPin, UtensilsCrossed } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatTagLabel, getMainBranch } from "@/shared/umarella-helpers";
import type { UmarellaRestaurant } from "@/shared/umarella-types";
import type {
  Template7ChromeData,
  Template7CtaLink,
  Template7MenuCategory,
  Template7MenuItemRow,
} from "./data";
import { Template7Footer } from "./Template7Footer";
import { Template7Header } from "./Template7Header";
import { Template7PageBanner } from "./Template7PageBanner";
import { Template7Reveal } from "./Template7Reveal";

interface Template7MenuPageProps {
  chrome: Template7ChromeData;
  restaurant: UmarellaRestaurant;
  categories: Template7MenuCategory[];
  bannerImage: string;
  bannerSubtitle: string;
  heading: { eyebrow: string; title: string };
  bottomCta: Template7CtaLink | null;
}

export function Template7MenuPage({
  chrome,
  restaurant,
  categories,
  bannerImage,
  bannerSubtitle,
  heading,
  bottomCta,
}: Template7MenuPageProps) {
  const [activeDish, setActiveDish] = useState<Template7MenuItemRow | null>(
    null
  );
  const mainBranch = getMainBranch(restaurant);

  return (
    <div id="top" className="t7-root flex min-h-screen w-full flex-col bg-white">
      <Template7Header data={chrome} />

      <Template7PageBanner
        eyebrow={heading.eyebrow}
        title={heading.title}
        subtitle={bannerSubtitle}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="flex-1 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-12">
          <Template7Reveal variant="up">
            <div className="mb-10 flex flex-col items-center gap-3 text-center">
              <p className="t7-script text-2xl text-[#d4a762]">
                {mainBranch.name}
              </p>
              <div className="flex flex-wrap justify-center gap-5 text-xs text-[#7d7468]">
                {mainBranch.address.line1 && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-[#d4a762]" />
                    {mainBranch.address.line1}, {mainBranch.address.city}
                  </span>
                )}
                {mainBranch.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5 text-[#d4a762]" />
                    Open today · {mainBranch.phone}
                  </span>
                )}
              </div>
            </div>
          </Template7Reveal>

          {categories.length === 0 ? (
            <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-lg border border-dashed border-[#d4a762] py-16 text-center">
              <UtensilsCrossed className="size-10 text-[#d4a762]" />
              <h2 className="t7-script text-3xl text-[#050709]">
                Menu Coming Soon
              </h2>
              <p className="text-sm text-[#7d7468]">
                {restaurant.name} has not published dishes yet.
              </p>
            </div>
          ) : (
            <Tabs defaultValue={categories[0].id} className="w-full">
              <TabsList className="mx-auto mb-12 flex h-auto w-full flex-wrap justify-center gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
                {categories.map((category) => (
                  <TabsTrigger
                    key={category.id}
                    value={category.id}
                    className="h-auto flex-none rounded-full border border-[#d4a762] bg-white px-5 py-2 text-xs font-bold tracking-wider text-[#050709] uppercase shadow-none data-[state=active]:bg-[#d4a762] data-[state=active]:text-white"
                  >
                    {category.title}
                  </TabsTrigger>
                ))}
              </TabsList>

              {categories.map((category) => (
                <TabsContent key={category.id} value={category.id} className="mt-0">
                  <div className="grid grid-cols-1 gap-x-12 gap-y-7 lg:grid-cols-2">
                    {category.items.map((item, idx) => (
                      <Template7Reveal
                        key={item.id}
                        variant="up"
                        delay={0.05 * (idx % 6)}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveDish(item)}
                          className="flex w-full items-center gap-5 text-left"
                        >
                          {item.imageUrl ? (
                            <span className="size-24 shrink-0 overflow-hidden rounded-full sm:size-28">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                loading="lazy"
                                className="size-full object-cover"
                              />
                            </span>
                          ) : (
                            <span className="flex size-24 shrink-0 items-center justify-center rounded-full bg-[#FFFCF8] sm:size-28">
                              <UtensilsCrossed className="size-8 text-[#d4a762]" />
                            </span>
                          )}

                          <span className="min-w-0 flex-1">
                            <span className="t7-menu-divider flex items-baseline justify-between gap-4 pb-2">
                              <span className="text-lg font-bold text-[#050709] transition-colors hover:text-[#d4a762]">
                                {item.name}
                              </span>
                              {item.priceLabel && (
                                <span className="shrink-0 text-lg font-bold text-[#d4a762]">
                                  {item.priceLabel}
                                </span>
                              )}
                            </span>
                            {item.description && (
                              <span className="mt-2 line-clamp-2 block text-sm text-[#7d7468]">
                                {item.description}
                              </span>
                            )}
                            {(item.offerLabel || item.dietary.length > 0) && (
                              <span className="mt-2 flex flex-wrap gap-1.5">
                                {item.offerLabel && (
                                  <Badge className="rounded bg-[#d4a762] text-[10px] text-white">
                                    {item.offerLabel}
                                  </Badge>
                                )}
                                {item.dietary.slice(0, 2).map((tag) => (
                                  <Badge
                                    key={tag}
                                    variant="outline"
                                    className="rounded border-[#e9e2d6] text-[10px] text-[#7d7468]"
                                  >
                                    {formatTagLabel(tag)}
                                  </Badge>
                                ))}
                              </span>
                            )}
                          </span>
                        </button>
                      </Template7Reveal>
                    ))}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          )}

          {bottomCta && (
            <Template7Reveal variant="up" className="mt-20">
              <div className="rounded-lg bg-[#050709] px-8 py-12 text-center text-white">
                <p className="t7-script text-2xl text-[#d4a762]">
                  {restaurant.name}
                </p>
                <h2 className="t7-script mt-2 text-3xl sm:text-4xl">
                  Join Us for Dinner
                </h2>
                <Button
                  asChild
                  className="t7-btn mt-7 h-12 bg-[#d4a762] px-8 text-sm text-white shadow-none hover:bg-white hover:text-[#050709]"
                >
                  <Link href={bottomCta.href} className="inline-flex items-center gap-2">
                    <span>{bottomCta.label}</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </Template7Reveal>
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
          <DialogContent className="max-w-lg bg-white text-[#050709]">
            <DialogHeader>
              <DialogTitle className="t7-script text-3xl">
                {activeDish.name}
              </DialogTitle>
              {activeDish.description && (
                <DialogDescription className="text-sm text-[#7d7468]">
                  {activeDish.description}
                </DialogDescription>
              )}
            </DialogHeader>

            {activeDish.imageUrl && (
              <div className="overflow-hidden rounded-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeDish.imageUrl}
                  alt={activeDish.name}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            )}

            {activeDish.priceLabel && (
              <p className="flex items-center gap-2 text-xl font-bold text-[#d4a762]">
                <BadgeCheck className="size-5" />
                {activeDish.offerLabel
                  ? `${activeDish.priceLabel} · ${activeDish.offerLabel}`
                  : activeDish.priceLabel}
              </p>
            )}

            {activeDish.dietary.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {activeDish.dietary.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="border-[#d4a762]/50 text-xs text-[#d4a762]"
                  >
                    {formatTagLabel(tag)}
                  </Badge>
                ))}
              </div>
            )}
          </DialogContent>
        )}
      </Dialog>

      <Template7Footer data={chrome} />
    </div>
  );
}
