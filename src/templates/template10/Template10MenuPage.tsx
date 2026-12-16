"use client";

import Link from "next/link";
import { Clock, MapPin, UtensilsCrossed } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatTagLabel, getMainBranch } from "@/shared/umarella-helpers";
import type { UmarellaRestaurant } from "@/shared/umarella-types";
import type {
  Template10ChromeData,
  Template10CtaLink,
  Template10MenuCategory,
} from "./data";
import { Template10Footer } from "./Template10Footer";
import { Template10Header } from "./Template10Header";
import { Template10PageBanner } from "./Template10PageBanner";

interface Template10MenuPageProps {
  chrome: Template10ChromeData;
  restaurant: UmarellaRestaurant;
  categories: Template10MenuCategory[];
  bannerImage: string;
  bannerSubtitle: string;
  heading: { eyebrow: string; title: string };
  bottomCta: Template10CtaLink | null;
}

export function Template10MenuPage({
  chrome,
  restaurant,
  categories,
  bannerImage,
  bannerSubtitle,
  heading,
  bottomCta,
}: Template10MenuPageProps) {
  const mainBranch = getMainBranch(restaurant);

  return (
    <div
      id="top"
      className="t10-root flex min-h-screen w-full flex-col bg-[#f2efe7]"
    >
      <Template10Header data={chrome} transparent />

      <Template10PageBanner
        eyebrow={heading.eyebrow}
        title="The Menu"
        subtitle={bannerSubtitle}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-6 py-20 sm:px-8 lg:py-24">
          <div className="text-center">
            <p className="t10-eyebrow">{heading.eyebrow}</p>
            <h2 className="t10-serif mt-2.5 text-3xl font-normal text-[#1e1b18] sm:text-[42px]">
              {heading.title}
            </h2>
            <div className="mt-5 flex flex-wrap justify-center gap-6 text-[15px] text-[#7a7065]">
              {mainBranch.address.line1 && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4" />
                  {mainBranch.address.line1}, {mainBranch.address.city}
                </span>
              )}
              {mainBranch.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-4" />
                  {mainBranch.phone}
                </span>
              )}
            </div>
          </div>

          {categories.length === 0 ? (
            <div className="mx-auto mt-14 flex max-w-md flex-col items-center gap-4 border border-[#ddd6c8] bg-[#eae4d7]/40 px-8 py-16 text-center">
              <UtensilsCrossed className="size-8 text-[#7a7065]" />
              <h3 className="t10-serif text-3xl font-normal text-[#1e1b18]">
                Menu Coming Soon
              </h3>
              <p className="text-[15px] leading-relaxed text-[#4a433b]">
                {restaurant.name} has not published dishes yet.
              </p>
            </div>
          ) : (
            <Tabs defaultValue={categories[0].id} className="mt-14 w-full">
              <TabsList className="mx-auto mb-12 flex h-auto w-full flex-wrap justify-center gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
                {categories.map((category) => (
                  <TabsTrigger
                    key={category.id}
                    value={category.id}
                    className="h-auto flex-none rounded-[2px] border border-[#ddd6c8] bg-transparent px-5 py-2.5 text-[13px] font-medium tracking-[0.16em] text-[#4a433b] uppercase shadow-none transition-colors data-[state=active]:border-[#3b332c] data-[state=active]:bg-[#3b332c] data-[state=active]:text-[#f9f7f2]"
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
                  <div className="mb-8 border-b border-[#ddd6c8] pb-3">
                    <h3 className="t10-serif text-3xl font-normal text-[#1e1b18]">
                      {category.title}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-x-12 gap-y-7 md:grid-cols-2">
                    {category.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-4 border-b border-[#ddd6c8]/70 pb-6"
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-4">
                          {item.imageUrl && (
                            <figure className="size-20 shrink-0 overflow-hidden bg-[#e5dfd2]">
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
                              <h4 className="t10-serif text-2xl font-normal text-[#1e1b18]">
                                {item.name}
                              </h4>
                              {item.offerLabel && (
                                <Badge className="rounded-[2px] bg-[#9e4836]/12 px-2.5 py-0.5 text-xs font-semibold tracking-wider text-[#9e4836] uppercase shadow-none">
                                  {item.offerLabel}
                                </Badge>
                              )}
                            </div>
                            {item.description && (
                              <p className="mt-1.5 text-[15px] leading-relaxed text-[#4a433b]">
                                {item.description}
                              </p>
                            )}
                            {item.dietary.length > 0 && (
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {item.dietary.map((tag) => (
                                  <span
                                    key={tag}
                                    className="border border-[#ddd6c8] px-2.5 py-0.5 text-xs tracking-[0.12em] text-[#7a7065] uppercase"
                                  >
                                    {formatTagLabel(tag)}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {item.priceLabel && (
                          <span className="t10-serif shrink-0 text-xl text-[#1e1b18] tabular-nums">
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
            <div className="mt-16 border-t border-[#ddd6c8] pt-12 text-center">
              <Button
                asChild
                className="t10-btn-espresso h-11 px-8 shadow-none"
              >
                <Link href={bottomCta.href}>{bottomCta.label}</Link>
              </Button>
            </div>
          )}
        </div>
      </main>

      <Template10Footer data={chrome} />
    </div>
  );
}

