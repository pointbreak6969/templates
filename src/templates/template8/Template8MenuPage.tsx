"use client";

import Link from "next/link";
import { ArrowRight, Clock, MapPin, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getMainBranch } from "@/shared/umarella-helpers";
import type { UmarellaRestaurant } from "@/shared/umarella-types";
import type {
  Template8ChromeData,
  Template8CtaLink,
  Template8MenuCategory,
} from "./data";
import { Template8DishGrid } from "./Template8DishGrid";
import { Template8Footer } from "./Template8Footer";
import { Template8Header } from "./Template8Header";
import { Template8PageBanner } from "./Template8PageBanner";
import { Template8SectionHeading } from "./Template8SectionHeading";

interface Template8MenuPageProps {
  chrome: Template8ChromeData;
  restaurant: UmarellaRestaurant;
  categories: Template8MenuCategory[];
  bannerImage: string;
  bannerSubtitle: string;
  heading: { eyebrow: string; title: string };
  bottomCta: Template8CtaLink | null;
}

export function Template8MenuPage({
  chrome,
  restaurant,
  categories,
  bannerImage,
  bannerSubtitle,
  heading,
  bottomCta,
}: Template8MenuPageProps) {
  const mainBranch = getMainBranch(restaurant);

  return (
    <div id="top" className="t8-root flex min-h-screen w-full flex-col bg-white">
      <Template8Header data={chrome} transparent />

      <Template8PageBanner
        eyebrow={heading.eyebrow}
        title="Food Menu"
        subtitle={bannerSubtitle}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="flex-1 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-12 lg:py-24">
          <Template8SectionHeading
            eyebrow={heading.eyebrow}
            title={heading.title}
            className="mb-8"
          />

          <div className="mb-12 flex flex-wrap justify-center gap-6 text-xs text-[#7f7f7f]">
            {mainBranch.address.line1 && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-[#d6ad86]" />
                {mainBranch.address.line1}, {mainBranch.address.city}
              </span>
            )}
            {mainBranch.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-[#d6ad86]" />
                Open today · {mainBranch.phone}
              </span>
            )}
          </div>

          {categories.length === 0 ? (
            <div className="mx-auto flex max-w-md flex-col items-center gap-4 border border-dashed border-[#d6ad86] py-16 text-center">
              <UtensilsCrossed className="size-10 text-[#d6ad86]" />
              <h2 className="t8-serif text-3xl text-[#2c3033]">
                Menu Coming Soon
              </h2>
              <p className="text-sm text-[#7f7f7f]">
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
                    className="h-auto flex-none rounded-none border border-[#f3e6da] bg-white px-6 py-2.5 text-xs font-medium tracking-[0.08em] text-[#2c3033] uppercase shadow-none data-[state=active]:border-[#d6ad86] data-[state=active]:bg-[#d6ad86] data-[state=active]:text-white"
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
                  <Template8DishGrid items={category.items} />
                </TabsContent>
              ))}
            </Tabs>
          )}

          {bottomCta && (
            <div className="mt-20 bg-[#1c1a18] px-8 py-14 text-center text-white">
              <p className="text-sm tracking-[0.08em] text-[#d6ad86] uppercase">
                {restaurant.name}
              </p>
              <h2 className="t8-serif mt-3 text-3xl font-medium text-white sm:text-4xl">
                Reserve Your Evening Table
              </h2>
              <Button
                asChild
                className="t8-btn mt-8 h-12 rounded-none bg-[#d6ad86] px-10 text-xs font-medium tracking-[0.08em] text-white uppercase shadow-none hover:bg-[#ffb830]"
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

      <Template8Footer data={chrome} />
    </div>
  );
}
