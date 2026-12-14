"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Template8HomeData } from "./data";
import { Template8ContactBanner } from "./Template8ContactBanner";
import { Template8DishGrid } from "./Template8DishGrid";
import { Template8Footer } from "./Template8Footer";
import { Template8Header } from "./Template8Header";
import { Template8SectionHeading } from "./Template8SectionHeading";
import { Template8TestimonialsSection } from "./Template8TestimonialsSection";
import { Template8VideoBanner } from "./Template8VideoBanner";

interface Template8HomeProps {
  data: Template8HomeData;
}

export function Template8Home({ data }: Template8HomeProps) {
  return (
    <div id="top" className="t8-root flex min-h-screen w-full flex-col bg-white">
      <Template8Header data={data.chrome} transparent />

      <main className="flex-1">
        {/* 1. Full-bleed Hero Banner */}
        <section
          aria-label={data.hero.title}
          className="relative isolate flex min-h-[640px] w-full items-center overflow-hidden bg-[#1c1a18] pt-28 pb-32 sm:min-h-[700px] lg:min-h-[880px] lg:pt-32 lg:pb-52"
        >
          {data.hero.imageUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={data.hero.imageUrl}
              alt={data.chrome.brandName}
              className="absolute inset-0 -z-20 size-full object-cover"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-black/50"
          />

          <div className="mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-12">
            <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
              <p className="text-base font-normal tracking-wide text-[#d6ad86] capitalize sm:text-lg">
                {data.hero.eyebrow}
              </p>
              <h1 className="t8-serif mt-5 text-3xl leading-[1.2] font-normal text-white sm:text-5xl lg:text-[64px] lg:leading-[1.28]">
                {data.hero.title}
              </h1>
              {data.hero.primaryCta && (
                <Button
                  asChild
                  className="t8-btn mt-9 h-auto rounded-none bg-[#d6ad86] px-10 py-5 text-sm font-medium text-white capitalize shadow-none hover:bg-[#ffb830] sm:px-14"
                >
                  <Link href={data.hero.primaryCta.href}>
                    {data.hero.primaryCta.label}
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </section>

        {/* 2. Overlapping About Card */}
        {data.about && (
          <section className="relative z-10 -mt-20 pb-8 lg:-mt-40">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <div className="bg-white p-8 shadow-[0_20px_40px_0_rgba(221,221,221,0.3)] sm:p-12 lg:p-16">
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                  <div className="lg:col-span-7">
                    <p className="text-base font-normal tracking-wide text-[#d6ad86] capitalize sm:text-lg">
                      {data.about.eyebrow}
                    </p>
                    <h2 className="t8-serif mt-2.5 text-3xl leading-[1.25] font-semibold text-[#2c3033] sm:text-[42px]">
                      {data.about.title}
                    </h2>
                    <div className="mt-6 space-y-4 text-[15px] leading-[1.8] text-[#555555]">
                      {data.about.paragraphs.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                    </div>
                    {data.about.cta && (
                      <Button
                        asChild
                        className="t8-btn-dark mt-9 h-auto rounded-none bg-black px-8 py-4 text-sm font-medium text-white capitalize shadow-none hover:bg-[#d6ad86]"
                      >
                        <Link href={data.about.cta.href}>
                          {data.about.cta.label}
                        </Link>
                      </Button>
                    )}
                  </div>

                  {data.about.imageUrl && (
                    <div className="lg:col-span-5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.about.imageUrl}
                        alt={data.about.title}
                        loading="lazy"
                        className="aspect-[4/5] w-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 3. Popular Food Menu */}
        {data.menu && (
          <section className="w-full bg-white py-20 lg:py-28">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template8SectionHeading
                eyebrow={data.menu.eyebrow}
                title={data.menu.title}
                className="mb-12"
              />

              <Tabs
                defaultValue={data.menu.categories[0]?.id}
                className="w-full"
              >
                <TabsList className="mx-auto mb-12 flex h-auto w-full flex-wrap justify-center gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
                  {data.menu.categories.map((category) => (
                    <TabsTrigger
                      key={category.id}
                      value={category.id}
                      className="h-auto flex-none rounded-none border border-[#f3e6da] bg-white px-6 py-2.5 text-xs font-medium tracking-[0.08em] text-[#2c3033] uppercase shadow-none data-[state=active]:border-[#d6ad86] data-[state=active]:bg-[#d6ad86] data-[state=active]:text-white"
                    >
                      {category.title}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {data.menu.categories.map((category) => (
                  <TabsContent
                    key={category.id}
                    value={category.id}
                    className="mt-0"
                  >
                    <Template8DishGrid items={category.items.slice(0, 6)} />
                  </TabsContent>
                ))}
              </Tabs>

              <div className="mt-12 text-center">
                <Button
                  asChild
                  className="t8-btn h-12 rounded-none bg-[#d6ad86] px-9 text-xs font-medium tracking-[0.08em] text-white uppercase shadow-none hover:bg-[#ffb830]"
                >
                  <Link
                    href={data.menu.href}
                    className="inline-flex items-center gap-2"
                  >
                    <span>Explore Full Menu</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* 4. Intro Video Banner */}
        {data.video && (
          <Template8VideoBanner
            backgroundImageUrl={data.video.backgroundImageUrl}
            embedUrl={data.video.embedUrl}
            caption={data.video.caption}
          />
        )}

        {/* 5. Testimonials (Horizontally Scrollable) */}
        <Template8TestimonialsSection
          eyebrow={data.testimonials.eyebrow}
          title={data.testimonials.title}
          items={data.testimonials.items}
        />

        {/* 6. Contact Us Banner */}
        <Template8ContactBanner data={data.contactBanner} />
      </main>

      <Template8Footer data={data.chrome} />
    </div>
  );
}
