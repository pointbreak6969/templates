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
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { formatMoney, sanitizeRichHtml } from "@/shared/umarella-helpers";
import {
  TEMPLATE9_DEMO_IMAGES,
  type Template9EventsData,
} from "./data";
import { Template9Footer } from "./Template9Footer";
import { Template9Header } from "./Template9Header";
import { Template9PageBanner } from "./Template9PageBanner";
import { Template9SectionHeading } from "./Template9SectionHeading";

interface Template9EventsPageProps {
  data: Template9EventsData;
}

export function Template9EventsPage({ data }: Template9EventsPageProps) {
  const cleanRoomHtml = data.room ? sanitizeRichHtml(data.room.bodyHtml) : "";

  return (
    <div id="top" className="t9-root flex min-h-screen w-full flex-col bg-white">
      <Template9Header data={data.chrome} />

      <Template9PageBanner
        eyebrow="Events"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="flex-1 bg-white">
        {data.announcement && (
          <div className="border-b border-[#e6e6e6] bg-[#faebcd]/50 px-6 py-4">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-sm">
              <p className="t9-body font-normal text-black">
                {data.announcement.text}
              </p>
              {data.chrome.reserveHref && (
                <Link
                  href={data.chrome.reserveHref}
                  className="t9-serif text-xs font-bold tracking-[1.5px] text-[#fb6e14] uppercase hover:text-black"
                >
                  {data.announcement.buttonLabel} &rarr;
                </Link>
              )}
            </div>
          </div>
        )}

        {data.room && (
          <section className="w-full bg-white py-20 lg:py-24">
            <div className="mx-auto max-w-6xl px-6 sm:px-10">
              <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <p className="text-xs tracking-[2px] text-[#fb6e14] uppercase">
                    {data.room.eyebrow}
                  </p>
                  <h2 className="t9-serif t9-heading-underline t9-heading-underline-left mt-2 text-3xl font-normal italic text-black sm:text-4xl">
                    {data.room.title}
                  </h2>
                  <div
                    className="t9-body mt-7 space-y-4 text-[15px] leading-[1.85] font-light text-[#5e493a] [&_li]:ml-5 [&_li]:list-disc"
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
                      className="aspect-[16/11] w-full object-cover shadow-md"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {data.occasions.length > 0 && (
          <section className="t9-wood w-full py-24">
            <div className="mx-auto max-w-6xl px-6 sm:px-10">
              <Template9SectionHeading
                title="Hosted With Care"
                subtitle="Tailored menus and private rooms for every celebration."
                iconUrl={TEMPLATE9_DEMO_IMAGES.icons.eventsChef}
                tone="dark"
                className="mb-14"
              />
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.occasions.map((occasion) => (
                  <Card
                    key={occasion.title}
                    className="overflow-hidden rounded-none border-0 bg-white shadow-none"
                  >
                    {occasion.imageUrl && (
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#130d08]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={occasion.imageUrl}
                          alt={occasion.title}
                          loading="lazy"
                          className="size-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="p-7 text-center">
                      <h3 className="t9-serif text-xl font-normal italic text-black">
                        {occasion.title}
                      </h3>
                      {occasion.text && (
                        <p className="t9-body mt-3 text-sm leading-relaxed font-light text-[#5e493a]">
                          {occasion.text}
                        </p>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </section>
        )}

        {data.gallery.length > 0 && (
          <section className="w-full bg-white py-20">
            <div className="mx-auto max-w-6xl px-6 sm:px-10">
              <Template9SectionHeading
                title="Private Dining Moments"
                tone="light"
                className="mb-14"
              />
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {data.gallery.map((item, idx) => (
                  <div
                    key={`${item.imageUrl}-${idx}`}
                    className="group relative aspect-[4/4.2] overflow-hidden bg-[#f5f5f5]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.caption || `Event ${idx + 1}`}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {item.caption && (
                      <div className="t9-serif absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 text-xs tracking-[1.5px] text-white uppercase">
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
          <section className="w-full bg-[#f5f5f5] py-20">
            <div className="mx-auto max-w-6xl px-6 sm:px-10">
              <Template9SectionHeading
                title={data.pricing.title}
                tone="light"
                className="mb-14"
              />
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.pricing.plans.map((plan) => (
                  <div
                    key={plan.title}
                    className={cn(
                      "t9-event-card flex flex-col p-10",
                      plan.highlighted && "ring-2 ring-[#fb6e14]"
                    )}
                  >
                    <div className="relative z-10 flex flex-1 flex-col">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="t9-serif text-2xl font-normal italic text-black">
                          {plan.title}
                        </h3>
                        {plan.highlighted && (
                          <Badge className="rounded bg-[#fb6e14] text-[10px] tracking-wider text-white uppercase">
                            Popular
                          </Badge>
                        )}
                      </div>
                      {data.showPrices && plan.priceMinor !== null && (
                        <p className="t9-serif mt-4 text-3xl font-normal text-[#fb6e14]">
                          {formatMoney(
                            {
                              amountMinor: plan.priceMinor,
                              currency: data.currency,
                            },
                            "en-GB",
                            true
                          )}
                          {plan.period && (
                            <span className="t9-body ml-1.5 text-xs font-light text-[#5e493a]">
                              {plan.period}
                            </span>
                          )}
                        </p>
                      )}
                      <ul className="t9-body mt-6 flex-1 space-y-3 border-t border-dotted border-[#cccccc] pt-6 text-sm font-light text-[#5e493a]">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-center gap-2.5">
                            <Check className="size-4 shrink-0 text-[#fb6e14]" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {(data.tabs.length > 0 || data.faq.items.length > 0) && (
          <section className="w-full bg-white py-20">
            <div className="mx-auto max-w-4xl px-6 sm:px-10">
              {data.tabs.length > 0 && (
                <div className="mb-16">
                  <Tabs defaultValue={data.tabs[0].title} className="w-full">
                    <TabsList className="mb-6 flex h-auto w-full flex-wrap justify-start gap-2 bg-[#f5f5f5] p-1.5 group-data-horizontal/tabs:h-auto">
                      {data.tabs.map((tab) => (
                        <TabsTrigger
                          key={tab.title}
                          value={tab.title}
                          className="t9-serif h-auto flex-none rounded px-5 py-2.5 text-xs font-bold tracking-[1.5px] text-black uppercase data-[state=active]:bg-[#fb6e14] data-[state=active]:text-white"
                        >
                          {tab.title}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    {data.tabs.map((tab) => (
                      <TabsContent
                        key={tab.title}
                        value={tab.title}
                        className="t9-body border border-[#e6e6e6] bg-white p-6 text-sm leading-relaxed font-light text-[#5e493a]"
                      >
                        {tab.body}
                      </TabsContent>
                    ))}
                  </Tabs>
                </div>
              )}

              {data.faq.items.length > 0 && (
                <div>
                  <Template9SectionHeading
                    title={data.faq.title}
                    tone="light"
                    className="mb-10"
                  />
                  <Accordion type="single" collapsible className="w-full">
                    {data.faq.items.map((item, idx) => (
                      <AccordionItem
                        key={idx}
                        value={`faq-${idx}`}
                        className="border-[#e6e6e6]"
                      >
                        <AccordionTrigger className="t9-serif py-5 text-left text-lg font-normal text-black hover:text-[#fb6e14] hover:no-underline">
                          {item.question}
                        </AccordionTrigger>
                        <AccordionContent className="t9-body text-sm leading-relaxed font-light text-[#5e493a]">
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
          <section className="t9-wood w-full px-6 py-16 text-center text-white">
            <div className="mx-auto max-w-2xl">
              <h2 className="t9-serif text-3xl font-normal italic text-white sm:text-4xl">
                {data.bookingBanner.title}
              </h2>
              <p className="t9-body mt-3 text-sm font-light text-[#a99c92]">
                {data.bookingBanner.body}
              </p>
              <Button
                asChild
                className="t9-btn mt-8 h-auto px-9 py-4 shadow-none"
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

      <Template9Footer data={data.chrome} />
    </div>
  );
}
