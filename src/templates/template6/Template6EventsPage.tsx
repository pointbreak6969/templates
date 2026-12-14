"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, CheckCircle2, Sparkles } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { formatMoney, sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template6EventPricingPlan, Template6EventsData } from "./data";
import { Template6Footer } from "./Template6Footer";
import { Template6Header } from "./Template6Header";
import { Template6PageBanner } from "./Template6PageBanner";
import { Template6SectionHeading } from "./Template6SectionHeading";

interface Template6EventsPageProps {
  data: Template6EventsData;
}

interface EventInquiryDraft {
  packageTitle: string;
  date: string;
  guests: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
}

export function Template6EventsPage({ data }: Template6EventsPageProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [submitted, setSubmitted] = useState<EventInquiryDraft | null>(null);
  const [draft, setDraft] = useState<EventInquiryDraft>({
    packageTitle: data.pricing.plans[0]?.title ?? "",
    date: "2026-12-18",
    guests: "20",
    name: "",
    email: "",
    phone: "",
    notes: "",
  });

  const room = data.room;
  const foodToShare = data.foodToShare;
  const bookingBanner = data.bookingBanner;
  const hasHelpSection = data.tabs.length > 0 || data.faq.items.length > 0;

  const cleanRoomHtml = room ? sanitizeRichHtml(room.bodyHtml) : "";
  const cleanFoodHtml = foodToShare
    ? sanitizeRichHtml(foodToShare.bodyHtml)
    : "";

  const formatPlanPrice = (plan: Template6EventPricingPlan) =>
    typeof plan.priceMinor === "number"
      ? formatMoney({ amountMinor: plan.priceMinor, currency: data.currency })
      : "Custom";

  const openInquiry = (packageTitle?: string) => {
    setSubmitted(null);
    if (packageTitle) {
      setDraft((prev) => ({ ...prev, packageTitle }));
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(draft);
  };

  return (
    <div id="top" className="t6-root flex min-h-screen w-full flex-col bg-white">
      <Template6Header data={data.chrome} />

      <Template6PageBanner
        scriptEyebrow="Celebrations"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      {data.announcement && (
        <div className="w-full bg-[#ec1d25] px-6 py-3.5 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-2 font-medium">
              <Sparkles className="size-4 shrink-0" />
              {data.announcement.text}
            </span>
            <Button
              type="button"
              size="sm"
              onClick={() => openInquiry()}
              className="h-9 rounded-[8px] bg-[#111111] px-4 text-xs tracking-wider text-white uppercase hover:bg-black"
            >
              {data.announcement.buttonLabel}
            </Button>
          </div>
        </div>
      )}

      <main className="flex w-full flex-1 flex-col">
        {data.stats.length > 0 && (
          <section className="w-full bg-[#222222] px-6 py-14 text-white sm:px-10 lg:px-12">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 text-center md:grid-cols-4">
              {data.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-4xl font-bold text-[#ec1d25] tabular-nums">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-xs font-bold tracking-widest text-[#999999] uppercase">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {room && (
          <section className="t6-pattern-light px-6 py-20 sm:px-10 lg:px-12">
            <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <Template6SectionHeading
                  scriptEyebrow={room.eyebrow}
                  title={room.title}
                  align="left"
                />
                {cleanRoomHtml && (
                  <div
                    className="mt-6 space-y-3 text-[15px] leading-[1.8] text-[#666666]"
                    dangerouslySetInnerHTML={{ __html: cleanRoomHtml }}
                  />
                )}
              </div>
              {room.imageUrl && (
                <div className="t6-zoom-frame overflow-hidden rounded-[10px] lg:col-span-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={room.imageUrl}
                    alt={room.title}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              )}
            </div>
          </section>
        )}

        {foodToShare && (
          <section className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 sm:px-10 lg:grid-cols-12 lg:px-12">
            {foodToShare.imageUrl && (
              <div className="t6-zoom-frame overflow-hidden rounded-[10px] lg:col-span-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={foodToShare.imageUrl}
                  alt={foodToShare.title}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            )}
            <div className="lg:col-span-6">
              <Template6SectionHeading
                scriptEyebrow={foodToShare.eyebrow}
                title={foodToShare.title}
                align="left"
              />
              {cleanFoodHtml && (
                <div
                  className="mt-6 space-y-3 text-[15px] leading-[1.8] text-[#666666]"
                  dangerouslySetInnerHTML={{ __html: cleanFoodHtml }}
                />
              )}
              {foodToShare.cta && (
                <Link
                  href={foodToShare.cta.href}
                  className="mt-6 inline-flex items-center gap-2 text-xs tracking-wider text-[#222222] uppercase hover:text-[#ec1d25]"
                >
                  <span>{foodToShare.cta.label}</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              )}
            </div>
          </section>
        )}

        {data.occasions.length > 0 && (
          <section className="mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 lg:px-12">
            <Template6SectionHeading
              scriptEyebrow="Occasions"
              title="Gatherings"
              align="center"
              className="mb-14"
            />
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {data.occasions.map((item) => (
                <Card
                  key={item.title}
                  className="overflow-hidden rounded-[10px] border border-[#e6e6e6] bg-white shadow-none ring-0"
                >
                  {item.imageUrl && (
                    <div className="t6-zoom-frame overflow-hidden">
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
                    <h3 className="t6-display text-lg font-medium tracking-wider text-[#222222] uppercase">
                      {item.title}
                    </h3>
                    {item.text && (
                      <p className="mt-2 text-sm leading-relaxed text-[#666666]">
                        {item.text}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {data.pricing.plans.length > 0 && (
          <section className="t6-pattern-light w-full px-6 py-20 sm:px-10 lg:px-12">
            <div className="mx-auto max-w-7xl">
              <Template6SectionHeading
                scriptEyebrow="Group Dining"
                title={data.pricing.title}
                align="center"
                className="mb-14"
              />
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.pricing.plans.map((plan) => (
                  <Card
                    key={plan.title}
                    className={cn(
                      "flex flex-col justify-between rounded-[10px] border-2 bg-white shadow-none ring-0",
                      plan.highlighted
                        ? "border-[#ec1d25]"
                        : "border-[#e6e6e6]"
                    )}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="t6-display text-xl font-bold tracking-wider text-[#222222] uppercase">
                          {plan.title}
                        </CardTitle>
                        {plan.highlighted && (
                          <Badge className="bg-[#ec1d25] text-white">
                            Popular
                          </Badge>
                        )}
                      </div>
                      {data.showPrices && (
                        <div className="pt-3">
                          <span className="text-3xl font-bold tabular-nums text-[#ec1d25]">
                            {formatPlanPrice(plan)}
                          </span>
                          {plan.period && (
                            <span className="ml-2 text-xs text-[#666666]">
                              {plan.period}
                            </span>
                          )}
                        </div>
                      )}
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col justify-between gap-6">
                      <ul className="space-y-2.5 text-sm text-[#666666]">
                        {plan.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#ec1d25]" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Button
                        type="button"
                        onClick={() => openInquiry(plan.title)}
                        className="h-11 w-full rounded-[10px] bg-[#111111] text-xs tracking-widest text-white uppercase hover:bg-[#ec1d25]"
                      >
                        Inquire About {plan.title}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>
        )}

        {hasHelpSection && (
          <section className="mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 lg:px-12">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              {data.tabs.length > 0 && (
                <div className="lg:col-span-6">
                  <Template6SectionHeading
                    scriptEyebrow="Details"
                    title="Event Notes"
                    align="left"
                    className="mb-8"
                  />
                  <Tabs defaultValue={data.tabs[0]?.title} className="w-full">
                    <TabsList className="h-auto flex-wrap gap-2 bg-[#f6f4f0] p-1.5">
                      {data.tabs.map((tab) => (
                        <TabsTrigger
                          key={tab.title}
                          value={tab.title}
                          className="rounded-[8px] px-4 py-2 text-xs tracking-wider uppercase data-[state=active]:bg-[#111111] data-[state=active]:text-white"
                        >
                          {tab.title}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    {data.tabs.map((tab) => (
                      <TabsContent
                        key={tab.title}
                        value={tab.title}
                        className="mt-4 rounded-[10px] border border-[#e6e6e6] bg-white p-6 text-sm leading-relaxed text-[#666666]"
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
                  <Template6SectionHeading
                    scriptEyebrow="Questions"
                    title={data.faq.title}
                    align="left"
                    className="mb-8"
                  />
                  <Accordion
                    type="single"
                    collapsible
                    className="rounded-[10px] border border-[#e6e6e6] bg-white px-6"
                  >
                    {data.faq.items.map((item, idx) => (
                      <AccordionItem key={idx} value={`t6-ev-faq-${idx}`}>
                        <AccordionTrigger className="t6-display text-left text-sm font-medium tracking-wider text-[#222222] uppercase hover:text-[#ec1d25]">
                          {item.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-sm leading-relaxed text-[#666666]">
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

        {bookingBanner && (
          <section className="w-full bg-[#ec1d25] px-6 py-16 text-center text-white">
            <div className="mx-auto max-w-3xl">
              <h2 className="t6-display text-2xl font-bold tracking-[0.12em] uppercase sm:text-4xl">
                {bookingBanner.title}
              </h2>
              {bookingBanner.body && (
                <p className="mt-3 text-base text-white/90">
                  {bookingBanner.body}
                </p>
              )}
              <div className="mt-8">
                <Button
                  asChild
                  className="h-11 rounded-[10px] bg-white px-8 text-xs font-normal tracking-widest text-[#ec1d25] uppercase hover:bg-[#111111] hover:text-white"
                >
                  <Link
                    href={bookingBanner.buttonHref}
                    className="inline-flex items-center gap-2"
                  >
                    <Calendar className="size-3.5" />
                    <span>{bookingBanner.buttonLabel}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          </section>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg bg-white text-[#222222]">
          <DialogHeader>
            <DialogTitle className="t6-display text-xl font-bold tracking-wider uppercase">
              Private Event Inquiry
            </DialogTitle>
            <DialogDescription className="text-sm text-[#666666]">
              Share your event details and our events coordinator will reply.
            </DialogDescription>
          </DialogHeader>

          {submitted ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <CheckCircle2 className="size-10 text-[#ec1d25]" />
              <h3 className="t6-display text-lg font-bold tracking-wider uppercase">
                Inquiry Recorded
              </h3>
              <p className="text-sm text-[#666666]">
                Thank you, {submitted.name}. Requested {submitted.guests} guests
                on {submitted.date}.
              </p>
              <Button
                type="button"
                onClick={() => setIsDialogOpen(false)}
                className="mt-2 rounded-[10px] bg-[#111111] px-8 text-xs tracking-widest text-white uppercase hover:bg-[#ec1d25]"
              >
                Close
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {data.pricing.plans.length > 0 && (
                <div className="space-y-1.5">
                  <Label>Package</Label>
                  <Select
                    value={draft.packageTitle}
                    onValueChange={(value) =>
                      setDraft((prev) => ({ ...prev, packageTitle: value }))
                    }
                  >
                    <SelectTrigger className="h-11 rounded-[10px] border-2 border-[#d9d9d9]">
                      <SelectValue placeholder="Choose package" />
                    </SelectTrigger>
                    <SelectContent>
                      {data.pricing.plans.map((p) => (
                        <SelectItem key={p.title} value={p.title}>
                          {p.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="t6-ev-date">Date</Label>
                  <Input
                    id="t6-ev-date"
                    type="date"
                    required
                    value={draft.date}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="h-11 rounded-[10px] border-2 border-[#d9d9d9]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="t6-ev-guests">Guests</Label>
                  <Input
                    id="t6-ev-guests"
                    type="number"
                    min={2}
                    required
                    value={draft.guests}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, guests: e.target.value }))
                    }
                    className="h-11 rounded-[10px] border-2 border-[#d9d9d9]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="t6-ev-name">Name</Label>
                <Input
                  id="t6-ev-name"
                  required
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="h-11 rounded-[10px] border-2 border-[#d9d9d9]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="t6-ev-email">Email</Label>
                  <Input
                    id="t6-ev-email"
                    type="email"
                    required
                    value={draft.email}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="h-11 rounded-[10px] border-2 border-[#d9d9d9]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="t6-ev-phone">Phone</Label>
                  <Input
                    id="t6-ev-phone"
                    value={draft.phone}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="h-11 rounded-[10px] border-2 border-[#d9d9d9]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="t6-ev-notes">Notes</Label>
                <Textarea
                  id="t6-ev-notes"
                  rows={3}
                  value={draft.notes}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  className="rounded-[10px] border-2 border-[#d9d9d9]"
                />
              </div>

              <Button
                type="submit"
                className="h-11 w-full rounded-[10px] bg-[#111111] text-xs tracking-widest text-white uppercase hover:bg-[#ec1d25]"
              >
                Submit Inquiry
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Template6Footer data={data.chrome} />
    </div>
  );
}
