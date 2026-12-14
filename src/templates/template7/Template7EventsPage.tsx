"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { formatMoney, sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template7EventPricingPlan, Template7EventsData } from "./data";
import { Template7Counter } from "./Template7Counter";
import { Template7Footer } from "./Template7Footer";
import { Template7Header } from "./Template7Header";
import { Template7PageBanner } from "./Template7PageBanner";
import { Template7Reveal } from "./Template7Reveal";
import { Template7SectionHeading } from "./Template7SectionHeading";

interface Template7EventsPageProps {
  data: Template7EventsData;
}

export function Template7EventsPage({ data }: Template7EventsPageProps) {
  const [activeImage, setActiveImage] = useState<
    Template7EventsData["gallery"][number] | null
  >(null);

  const cleanRoomHtml = data.room
    ? sanitizeRichHtml(data.room.bodyHtml)
    : "";

  const formatPlanPrice = (plan: Template7EventPricingPlan) =>
    typeof plan.priceMinor === "number"
      ? formatMoney({ amountMinor: plan.priceMinor, currency: data.currency })
      : "Custom";

  const galleryCategories = [
    "All",
    ...Array.from(
      new Set(
        data.gallery
          .map((item) => item.caption)
          .filter((caption): caption is string => Boolean(caption))
      )
    ),
  ];

  return (
    <div id="top" className="t7-root flex min-h-screen w-full flex-col bg-white">
      <Template7Header data={data.chrome} />

      <Template7PageBanner
        eyebrow="Celebrations"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      {data.announcement && (
        <div className="w-full bg-[#d4a762] px-6 py-3.5 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-2 font-semibold">
              <Sparkles className="size-4 shrink-0" />
              {data.announcement.text}
            </span>
            {data.bookingBanner && (
              <Button
                asChild
                size="sm"
                className="h-9 rounded-full bg-[#050709] px-4 text-xs tracking-wider text-white uppercase hover:bg-white hover:text-[#050709]"
              >
                <Link href={data.bookingBanner.buttonHref}>
                  {data.announcement.buttonLabel}
                </Link>
              </Button>
            )}
          </div>
        </div>
      )}

      <main className="flex w-full flex-1 flex-col">
        {/* Stats */}
        {data.stats.length > 0 && (
          <section className="w-full bg-[#050709] px-6 py-14 text-white sm:px-10 lg:px-12">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-3">
              {data.stats.map((stat, idx) => (
                <Template7Reveal
                  key={stat.label}
                  variant="up"
                  delay={0.1 * idx}
                  className="text-center"
                >
                  <Template7Counter
                    value={stat.value}
                    className="block text-4xl font-bold text-[#d4a762]"
                  />
                  <p className="mt-2 text-xs font-bold tracking-widest text-white/70 uppercase">
                    {stat.label}
                  </p>
                </Template7Reveal>
              ))}
            </div>
          </section>
        )}

        {/* Room */}
        {data.room && (
          <section className="w-full bg-white py-20">
            <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 sm:px-10 lg:grid-cols-12 lg:px-12">
              <Template7Reveal variant="left" className="lg:col-span-6">
                <Template7SectionHeading
                  eyebrow={data.room.eyebrow}
                  title={data.room.title}
                  align="left"
                />
                {cleanRoomHtml && (
                  <div
                    className="mt-6 space-y-3 text-[15px] leading-[1.85] text-[#7d7468] [&_li]:ml-5 [&_li]:list-disc"
                    dangerouslySetInnerHTML={{ __html: cleanRoomHtml }}
                  />
                )}
              </Template7Reveal>

              <Template7Reveal
                variant="right"
                delay={0.15}
                className="lg:col-span-6"
              >
                {data.room.imageUrl && (
                  <div className="t7-zoom-frame overflow-hidden rounded-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={data.room.imageUrl}
                      alt={data.room.title}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                )}
              </Template7Reveal>
            </div>
          </section>
        )}

        {/* Occasions */}
        {data.occasions.length > 0 && (
          <section className="w-full bg-[#FFFCF8] py-20">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template7Reveal variant="up">
                <Template7SectionHeading
                  eyebrow="Occasions"
                  title="Gatherings"
                  className="mb-12"
                />
              </Template7Reveal>

              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.occasions.map((item, idx) => (
                  <Template7Reveal
                    key={item.title}
                    variant="up"
                    delay={0.1 * idx}
                  >
                    <Card className="overflow-hidden rounded-lg border-0 bg-white shadow-[0_0_30px_rgba(0,0,0,0.06)] ring-0">
                      {item.imageUrl && (
                        <div className="t7-zoom-frame overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            loading="lazy"
                            className="aspect-[4/3] w-full object-cover"
                          />
                        </div>
                      )}
                      <CardContent className="p-6">
                        <h3 className="text-lg font-bold text-[#050709]">
                          {item.title}
                        </h3>
                        {item.text && (
                          <p className="mt-2 text-sm leading-relaxed text-[#7d7468]">
                            {item.text}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </Template7Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Gallery */}
        {data.gallery.length > 0 && (
          <section className="w-full bg-white py-20">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template7Reveal variant="up">
                <Template7SectionHeading
                  eyebrow="Gallery"
                  title="Our Event Gallery"
                  className="mb-10"
                />
              </Template7Reveal>

              <Tabs defaultValue="All" className="w-full">
                <TabsList className="mx-auto mb-10 flex h-auto w-full flex-wrap justify-center gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
                  {galleryCategories.map((category) => (
                    <TabsTrigger
                      key={category}
                      value={category}
                      className="h-auto flex-none rounded-full border border-[#d4a762] bg-white px-5 py-2 text-xs font-bold tracking-wider text-[#050709] uppercase shadow-none data-[state=active]:bg-[#d4a762] data-[state=active]:text-white"
                    >
                      {category}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {galleryCategories.map((category) => {
                  const images =
                    category === "All"
                      ? data.gallery
                      : data.gallery.filter(
                          (item) => item.caption === category
                        );
                  return (
                    <TabsContent key={category} value={category} className="mt-0">
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {images.map((image, idx) => (
                          <div
                            key={`${image.imageUrl}-${idx}`}
                            className="t7-event-img aspect-[4/3]"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={image.imageUrl}
                              alt={image.caption || "Event"}
                              loading="lazy"
                              className="size-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => setActiveImage(image)}
                              className="t7-event-overlay text-left"
                              aria-label={`View ${image.caption || "event"} image`}
                            >
                              <span className="me-auto text-lg font-bold text-[#050709]">
                                {image.caption}
                              </span>
                              <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-white/85 text-[#050709]">
                                <ArrowRight className="size-5 -rotate-45" />
                              </span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </TabsContent>
                  );
                })}
              </Tabs>
            </div>
          </section>
        )}

        {/* Pricing */}
        {data.pricing.plans.length > 0 && (
          <section className="w-full bg-[#FFFCF8] py-20">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template7Reveal variant="up">
                <Template7SectionHeading
                  eyebrow="Group Dining"
                  title={data.pricing.title}
                  className="mb-12"
                />
              </Template7Reveal>

              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.pricing.plans.map((plan, idx) => (
                  <Template7Reveal
                    key={plan.title}
                    variant="up"
                    delay={0.1 * idx}
                    className="h-full"
                  >
                    <Card
                      className={cn(
                        "flex h-full flex-col justify-between rounded-lg bg-white shadow-none ring-0",
                        plan.highlighted
                          ? "border-2 border-[#d4a762]"
                          : "border border-[#e9e2d6]"
                      )}
                    >
                      <CardHeader>
                        <div className="flex items-center justify-between gap-2">
                          <CardTitle className="t7-script text-2xl text-[#050709]">
                            {plan.title}
                          </CardTitle>
                          {plan.highlighted && (
                            <Badge className="bg-[#d4a762] text-white">
                              Popular
                            </Badge>
                          )}
                        </div>
                        {data.showPrices && (
                          <div className="pt-3">
                            <span className="text-3xl font-bold tabular-nums text-[#d4a762]">
                              {formatPlanPrice(plan)}
                            </span>
                            {plan.period && (
                              <span className="ml-2 text-xs text-[#7d7468]">
                                {plan.period}
                              </span>
                            )}
                          </div>
                        )}
                      </CardHeader>
                      <CardContent className="flex flex-1 flex-col justify-between gap-6">
                        <ul className="space-y-2.5 text-sm text-[#7d7468]">
                          {plan.features.map((feature) => (
                            <li
                              key={feature}
                              className="flex items-start gap-2"
                            >
                              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#d4a762]" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                        {data.bookingBanner && (
                          <Button
                            asChild
                            className="t7-btn h-11 w-full text-xs tracking-wider uppercase shadow-none"
                          >
                            <Link href={data.bookingBanner.buttonHref}>
                              Inquire About {plan.title}
                            </Link>
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </Template7Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Tabs + FAQ */}
        {(data.tabs.length > 0 || data.faq.items.length > 0) && (
          <section className="w-full bg-white py-20">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 sm:px-10 lg:grid-cols-12 lg:px-12">
              {data.tabs.length > 0 && (
                <div className="lg:col-span-6">
                  <Template7Reveal variant="up">
                    <Template7SectionHeading
                      eyebrow="Details"
                      title="Event Notes"
                      align="left"
                      className="mb-8"
                    />
                  </Template7Reveal>
                  <Tabs defaultValue={data.tabs[0]?.title} className="w-full">
                    <TabsList className="h-auto w-full flex-wrap justify-start gap-2 bg-[#FFFCF8] p-1.5 group-data-horizontal/tabs:h-auto">
                      {data.tabs.map((tab) => (
                        <TabsTrigger
                          key={tab.title}
                          value={tab.title}
                          className="h-auto flex-none rounded-full px-4 py-2 text-xs tracking-wider uppercase data-[state=active]:bg-[#d4a762] data-[state=active]:text-white"
                        >
                          {tab.title}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    {data.tabs.map((tab) => (
                      <TabsContent
                        key={tab.title}
                        value={tab.title}
                        className="mt-4 rounded-lg border border-[#e9e2d6] bg-white p-6 text-sm leading-relaxed text-[#7d7468]"
                      >
                        {tab.body}
                      </TabsContent>
                    ))}
                  </Tabs>
                </div>
              )}

              {data.faq.items.length > 0 && (
                <div
                  className={
                    data.tabs.length > 0 ? "lg:col-span-6" : "lg:col-span-12"
                  }
                >
                  <Template7Reveal variant="up">
                    <Template7SectionHeading
                      eyebrow="Questions"
                      title={data.faq.title}
                      align="left"
                      className="mb-8"
                    />
                  </Template7Reveal>
                  <Accordion
                    type="single"
                    collapsible
                    className="rounded-lg border border-[#e9e2d6] bg-white px-6"
                  >
                    {data.faq.items.map((item, idx) => (
                      <AccordionItem key={idx} value={`t7-ev-faq-${idx}`}>
                        <AccordionTrigger className="t7-faq-trigger text-left text-sm font-semibold text-[#050709] hover:text-[#d4a762]">
                          {item.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-sm leading-relaxed text-[#7d7468]">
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

        {/* Booking CTA */}
        {data.bookingBanner && (
          <section className="w-full bg-[#d4a762] px-6 py-16 text-center text-white">
            <div className="mx-auto max-w-3xl">
              <h2 className="t7-script text-3xl sm:text-4xl">
                {data.bookingBanner.title}
              </h2>
              {data.bookingBanner.body && (
                <p className="mt-3 text-base text-white/90">
                  {data.bookingBanner.body}
                </p>
              )}
              <Button
                asChild
                className="mt-8 h-12 rounded-full bg-[#050709] px-8 text-sm font-semibold text-white shadow-none hover:bg-white hover:text-[#050709]"
              >
                <Link
                  href={data.bookingBanner.buttonHref}
                  className="inline-flex items-center gap-2"
                >
                  <Calendar className="size-4" />
                  <span>{data.bookingBanner.buttonLabel}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </section>
        )}
      </main>

      <Dialog
        open={Boolean(activeImage)}
        onOpenChange={(open) => {
          if (!open) setActiveImage(null);
        }}
      >
        {activeImage && (
          <DialogContent className="max-w-4xl bg-white text-[#050709]">
            <DialogHeader>
              <DialogTitle className="t7-script text-3xl">
                {activeImage.caption || data.banner.title}
              </DialogTitle>
            </DialogHeader>
            <div className="overflow-hidden rounded-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImage.imageUrl}
                alt={activeImage.caption || "Event"}
                className="w-full object-contain"
              />
            </div>
            <p className="flex items-center gap-2 text-xs text-[#7d7468]">
              <BadgeCheck className="size-4 text-[#d4a762]" />
              {data.chrome.brandName}
            </p>
          </DialogContent>
        )}
      </Dialog>

      <Template7Footer data={data.chrome} />
    </div>
  );
}
