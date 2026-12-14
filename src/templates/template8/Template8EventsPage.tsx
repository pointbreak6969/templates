"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { formatMoney, sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template8EventsData } from "./data";
import { Template8Footer } from "./Template8Footer";
import { Template8Header } from "./Template8Header";
import { Template8PageBanner } from "./Template8PageBanner";
import { Template8SectionHeading } from "./Template8SectionHeading";

interface Template8EventsPageProps {
  data: Template8EventsData;
}

export function Template8EventsPage({ data }: Template8EventsPageProps) {
  const cleanRoomHtml = data.room ? sanitizeRichHtml(data.room.bodyHtml) : "";

  return (
    <div id="top" className="t8-root flex min-h-screen w-full flex-col bg-white">
      <Template8Header data={data.chrome} transparent />

      <Template8PageBanner
        eyebrow="Events"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="flex-1 bg-white">
        {data.announcement && (
          <div className="border-b border-[#f3e6da] bg-[#f6f5f1] px-6 py-4">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-sm">
              <p className="font-medium text-[#2c3033]">
                {data.announcement.text}
              </p>
              {data.chrome.reserveHref && (
                <Link
                  href={data.chrome.reserveHref}
                  className="text-xs font-semibold tracking-wider text-[#d6ad86] uppercase hover:text-[#2c3033]"
                >
                  {data.announcement.buttonLabel} →
                </Link>
              )}
            </div>
          </div>
        )}

        {data.room && (
          <section className="w-full bg-white py-20 lg:py-24">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <p className="text-sm tracking-[0.08em] text-[#d6ad86] uppercase">
                    {data.room.eyebrow}
                  </p>
                  <h2 className="t8-serif mt-2 text-3xl font-semibold text-[#2c3033] sm:text-4xl">
                    {data.room.title}
                  </h2>
                  <div
                    className="mt-5 space-y-4 text-[15px] leading-[1.8] text-[#555555] [&_li]:ml-5 [&_li]:list-disc"
                    dangerouslySetInnerHTML={{ __html: cleanRoomHtml }}
                  />
                </div>
                {data.room.imageUrl && (
                  <div className="lg:col-span-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={data.room.imageUrl}
                      alt={data.room.title}
                      loading="lazy"
                      className="aspect-[16/11] w-full object-cover shadow-[0_20px_40px_0_rgba(221,221,221,0.35)]"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {data.occasions.length > 0 && (
          <section className="w-full bg-[#f6f5f1] py-20">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template8SectionHeading
                eyebrow="Occasions"
                title="Hosted With Care"
                className="mb-12"
              />
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.occasions.map((occasion) => (
                  <article
                    key={occasion.title}
                    className="border border-[#f3e6da] bg-white"
                  >
                    {occasion.imageUrl && (
                      <div className="t8-zoom-frame aspect-[16/10] w-full">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={occasion.imageUrl}
                          alt={occasion.title}
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <h3 className="t8-serif text-xl font-semibold text-[#2c3033]">
                        {occasion.title}
                      </h3>
                      {occasion.text && (
                        <p className="mt-2 text-sm leading-relaxed text-[#555555]">
                          {occasion.text}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {data.gallery.length > 0 && (
          <section className="w-full bg-white py-20">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template8SectionHeading
                eyebrow="Gallery"
                title="Private Dining Moments"
                className="mb-12"
              />
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {data.gallery.map((item, idx) => (
                  <div
                    key={`${item.imageUrl}-${idx}`}
                    className="t8-zoom-frame group relative aspect-[4/4.2] bg-[#f6f5f1]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.caption || `Event ${idx + 1}`}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                    {item.caption && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-4 text-xs font-medium tracking-wider text-white uppercase">
                        {item.caption}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {data.pricing.plans.length > 0 && (
          <section className="w-full bg-[#f6f5f1] py-20">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template8SectionHeading
                eyebrow="Private Menus"
                title={data.pricing.title}
                className="mb-12"
              />
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.pricing.plans.map((plan) => (
                  <div
                    key={plan.title}
                    className={cn(
                      "flex flex-col border bg-white p-8",
                      plan.highlighted
                        ? "border-[#d6ad86] shadow-[0_20px_40px_0_rgba(214,173,134,0.16)]"
                        : "border-[#f3e6da]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="t8-serif text-2xl font-semibold text-[#2c3033]">
                        {plan.title}
                      </h3>
                      {plan.highlighted && (
                        <Badge className="rounded-none bg-[#d6ad86] text-[10px] tracking-wider text-white uppercase">
                          Popular
                        </Badge>
                      )}
                    </div>
                    {data.showPrices && plan.priceMinor !== null && (
                      <p className="mt-4 text-3xl font-bold text-[#2c3033]">
                        {formatMoney(
                          { amountMinor: plan.priceMinor, currency: data.currency },
                          "en-GB",
                          true
                        )}
                        {plan.period && (
                          <span className="ml-1.5 text-xs font-normal text-[#7f7f7f]">
                            {plan.period}
                          </span>
                        )}
                      </p>
                    )}
                    <ul className="mt-6 flex-1 space-y-3 border-t border-[#f3e6da] pt-6 text-sm text-[#555555]">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2.5">
                          <Check className="size-4 shrink-0 text-[#d6ad86]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {(data.tabs.length > 0 || data.faq.items.length > 0) && (
          <section className="w-full bg-white py-20">
            <div className="mx-auto max-w-5xl px-6 sm:px-10 lg:px-12">
              {data.tabs.length > 0 && (
                <div className="mb-16">
                  <Tabs defaultValue={data.tabs[0].title} className="w-full">
                    <TabsList className="mb-6 flex h-auto w-full flex-wrap justify-start gap-2 bg-[#f6f5f1] p-1.5 group-data-horizontal/tabs:h-auto">
                      {data.tabs.map((tab) => (
                        <TabsTrigger
                          key={tab.title}
                          value={tab.title}
                          className="h-auto flex-none rounded-none px-5 py-2.5 text-xs font-medium tracking-wider text-[#2c3033] uppercase data-[state=active]:bg-[#d6ad86] data-[state=active]:text-white"
                        >
                          {tab.title}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    {data.tabs.map((tab) => (
                      <TabsContent
                        key={tab.title}
                        value={tab.title}
                        className="border border-[#f3e6da] bg-white p-6 text-sm leading-relaxed text-[#555555]"
                      >
                        {tab.body}
                      </TabsContent>
                    ))}
                  </Tabs>
                </div>
              )}

              {data.faq.items.length > 0 && (
                <div>
                  <Template8SectionHeading
                    eyebrow="FAQ"
                    title={data.faq.title}
                    className="mb-10"
                  />
                  <Accordion type="single" collapsible className="w-full">
                    {data.faq.items.map((item, idx) => (
                      <AccordionItem
                        key={idx}
                        value={`faq-${idx}`}
                        className="border-[#f3e6da]"
                      >
                        <AccordionTrigger className="t8-serif py-5 text-left text-lg font-medium text-[#2c3033] hover:text-[#d6ad86] hover:no-underline">
                          {item.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-sm leading-relaxed text-[#555555]">
                          {item.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              )}
            </div>
          </section>
        )}

        {data.bookingBanner && (
          <section className="w-full bg-[#1c1a18] px-6 py-16 text-center text-white">
            <div className="mx-auto max-w-2xl">
              <h2 className="t8-serif text-3xl font-medium text-white sm:text-4xl">
                {data.bookingBanner.title}
              </h2>
              <p className="mt-3 text-sm text-[#a9a9a9]">
                {data.bookingBanner.body}
              </p>
              <Button
                asChild
                className="t8-btn mt-8 h-12 rounded-none bg-[#d6ad86] px-10 text-xs font-medium tracking-[0.08em] text-white uppercase shadow-none hover:bg-[#ffb830]"
              >
                <Link
                  href={data.bookingBanner.buttonHref}
                  className="inline-flex items-center gap-2"
                >
                  <span>{data.bookingBanner.buttonLabel}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </section>
        )}
      </main>

      <Template8Footer data={data.chrome} />
    </div>
  );
}
