"use client";

import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { formatMoney, sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template10EventsData } from "./data";
import { Template10Footer } from "./Template10Footer";
import { Template10Header } from "./Template10Header";
import { Template10PageBanner } from "./Template10PageBanner";

interface Template10EventsPageProps {
  data: Template10EventsData;
}

export function Template10EventsPage({ data }: Template10EventsPageProps) {
  const cleanRoomHtml = data.room ? sanitizeRichHtml(data.room.bodyHtml) : "";

  return (
    <div
      id="top"
      className="t10-root flex min-h-screen w-full flex-col bg-[#f2efe7]"
    >
      <Template10Header data={data.chrome} transparent />

      <Template10PageBanner
        eyebrow="Gatherings"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="flex-1">
        {data.announcement && (
          <div className="border-b border-[#ddd6c8] bg-[#eae4d7] px-6 py-4 text-center text-[15px] text-[#1e1b18]">
            <span className="inline-flex flex-wrap items-center justify-center gap-2">
              <Sparkles className="size-4 text-[#9e4836]" />
              <span>{data.announcement.text}</span>
              {data.bookingBanner && (
                <Link
                  href={data.bookingBanner.buttonHref}
                  className="font-semibold underline underline-offset-4"
                >
                  {data.announcement.buttonLabel}
                </Link>
              )}
            </span>
          </div>
        )}

        {/* Private Cellar / Room Split */}
        {data.room && (
          <section className="mx-auto max-w-5xl px-6 py-20 sm:px-8 lg:py-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="t10-eyebrow">{data.room.eyebrow}</p>
                <h2 className="t10-serif mt-2.5 text-3xl leading-[1.15] font-normal text-[#1e1b18] sm:text-4xl">
                  {data.room.title}
                </h2>
                <div
                  className="mt-5 space-y-4 text-base leading-[1.85] text-[#4a433b] [&_li]:ml-5 [&_li]:list-disc"
                  dangerouslySetInnerHTML={{ __html: cleanRoomHtml }}
                />
              </div>

              <div className="lg:col-span-6">
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#e5dfd2]">
                  {data.room.imageUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={data.room.imageUrl}
                      alt={data.room.title}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Occasions */}
        {data.occasions.length > 0 && (
          <section className="border-t border-[#ddd6c8] bg-[#eae4d7]/50 py-20">
            <div className="mx-auto max-w-5xl px-6 sm:px-8">
              <div className="text-center">
                <p className="t10-eyebrow">Occasions</p>
                <h2 className="t10-serif mt-2.5 text-3xl font-normal text-[#1e1b18] sm:text-[42px]">
                  Curated Evenings &amp; Gatherings
                </h2>
              </div>

              <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.occasions.map((item) => (
                  <Card
                    key={item.title}
                    className="overflow-hidden rounded-none border-[#ddd6c8] bg-[#f2efe7] p-0 shadow-none"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#e5dfd2]">
                      {item.imageUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      )}
                    </div>
                    <CardContent className="p-6">
                      <h3 className="t10-serif text-2xl font-normal text-[#1e1b18]">
                        {item.title}
                      </h3>
                      {item.text && (
                        <p className="mt-2 text-[15px] leading-relaxed text-[#4a433b]">
                          {item.text}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Pricing Packages */}
        {data.pricing.plans.length > 0 && (
          <section className="mx-auto max-w-5xl px-6 py-20 sm:px-8">
            <div className="text-center">
              <p className="t10-eyebrow">Packages</p>
              <h2 className="t10-serif mt-2.5 text-3xl font-normal text-[#1e1b18] sm:text-[42px]">
                {data.pricing.title}
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {data.pricing.plans.map((plan) => (
                <Card
                  key={plan.title}
                  className={cn(
                    "flex flex-col rounded-none border-[#ddd6c8] p-7 shadow-none",
                    plan.highlighted ? "bg-[#eae4d7]" : "bg-[#f2efe7]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="t10-serif text-2xl font-normal text-[#1e1b18]">
                      {plan.title}
                    </h3>
                    {plan.highlighted && (
                      <Badge className="rounded-[2px] bg-[#3b332c] px-2.5 py-0.5 text-xs tracking-widest text-[#f9f7f2] uppercase shadow-none">
                        Signature
                      </Badge>
                    )}
                  </div>

                  {data.showPrices && plan.priceMinor !== null ? (
                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="t10-serif text-4xl text-[#1e1b18]">
                        {formatMoney(
                          { amountMinor: plan.priceMinor, currency: data.currency },
                          "en-GB",
                          true
                        )}
                      </span>
                      {plan.period && (
                        <span className="text-[15px] text-[#7a7065]">
                          {plan.period}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="mt-4 text-[15px] text-[#7a7065]">
                      Tailored by inquiry
                    </p>
                  )}

                  <ul className="mt-6 flex-1 space-y-2.5 text-[15px] text-[#4a433b]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="mt-1 size-4 shrink-0 text-[#5c7382]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Format Tabs & Gallery */}
        {data.tabs.length > 0 && (
          <section className="border-t border-[#ddd6c8] bg-[#eae4d7]/40 py-20">
            <div className="mx-auto max-w-4xl px-6 sm:px-8">
              <Tabs defaultValue={data.tabs[0].title} className="w-full">
                <TabsList className="mx-auto mb-8 flex h-auto flex-wrap justify-center gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
                  {data.tabs.map((tab) => (
                    <TabsTrigger
                      key={tab.title}
                      value={tab.title}
                      className="h-auto flex-none rounded-[2px] border border-[#ddd6c8] bg-transparent px-5 py-2.5 text-[13px] font-medium tracking-[0.16em] text-[#4a433b] uppercase shadow-none data-[state=active]:border-[#3b332c] data-[state=active]:bg-[#3b332c] data-[state=active]:text-[#f9f7f2]"
                    >
                      {tab.title}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {data.tabs.map((tab) => (
                  <TabsContent
                    key={tab.title}
                    value={tab.title}
                    className="border border-[#ddd6c8] bg-[#f2efe7] p-8 text-center text-[17px] leading-relaxed text-[#4a433b]"
                  >
                    {tab.body}
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          </section>
        )}

        {/* FAQ */}
        {data.faq.items.length > 0 && (
          <section className="mx-auto max-w-3xl px-6 py-20 sm:px-8">
            <div className="text-center">
              <p className="t10-eyebrow">Details</p>
              <h2 className="t10-serif mt-2.5 text-3xl font-normal text-[#1e1b18] sm:text-4xl">
                {data.faq.title}
              </h2>
            </div>

            <Accordion type="single" collapsible className="mt-10 w-full">
              {data.faq.items.map((item, idx) => (
                <AccordionItem
                  key={item.question}
                  value={`faq-${idx}`}
                  className="border-[#ddd6c8]"
                >
                  <AccordionTrigger className="t10-serif text-left text-2xl font-normal text-[#1e1b18] hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-[15px] leading-relaxed text-[#4a433b]">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        )}

        {/* Booking Banner */}
        {data.bookingBanner && (
          <section className="mx-auto max-w-5xl px-6 pb-24 sm:px-8">
            <div className="border border-[#ddd6c8] bg-[#eae4d7]/70 px-8 py-14 text-center">
              <p className="t10-eyebrow">Reservations</p>
              <h2 className="t10-serif mt-2.5 text-3xl font-normal text-[#1e1b18] sm:text-4xl">
                {data.bookingBanner.title}
              </h2>
              <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-[#4a433b]">
                {data.bookingBanner.body}
              </p>
              <Button
                asChild
                className="t10-btn-espresso mt-7 h-11 px-8 shadow-none"
              >
                <Link href={data.bookingBanner.buttonHref}>
                  {data.bookingBanner.buttonLabel}
                </Link>
              </Button>
            </div>
          </section>
        )}
      </main>

      <Template10Footer data={data.chrome} />
    </div>
  );
}
