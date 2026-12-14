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
import type { Template4EventPricingPlan, Template4EventsData } from "./data";
import { Template4CtaBanner } from "./Template4CtaBanner";
import { Template4Footer } from "./Template4Footer";
import { Template4Header } from "./Template4Header";
import { Template4PageBanner } from "./Template4PageBanner";
import { Template4SectionHeading } from "./Template4SectionHeading";

interface Template4EventsPageProps {
  data: Template4EventsData;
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

export function Template4EventsPage({ data }: Template4EventsPageProps) {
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

  const formatPlanPrice = (plan: Template4EventPricingPlan) =>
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
    <div id="top" className="min-h-screen w-full bg-white text-[#666666]">
      <Template4Header data={data.chrome} />

      <Template4PageBanner
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      {data.announcement && (
        <div className="bg-[#e52b34] px-6 py-3.5 text-white">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
            <p className="inline-flex items-center gap-2 text-xs font-medium sm:text-sm">
              <Sparkles className="size-4" />
              <span>{data.announcement.text}</span>
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => openInquiry()}
              className="h-8 rounded-[2px] border border-white bg-white px-4 text-xs font-semibold text-black shadow-none hover:bg-white/90 hover:text-[#e52b34]"
            >
              {data.announcement.buttonLabel}
            </Button>
          </div>
        </div>
      )}

      <main className="flex w-full flex-col">
        {/* Stats Band */}
        {data.stats.length > 0 && (
          <section className="w-full bg-[#1a1a1a] px-6 py-12 text-white">
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 sm:grid-cols-4">
              {data.stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-3xl font-black text-[#e52b34] tabular-nums sm:text-4xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs font-medium tracking-wider text-white/75 uppercase">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Upstairs Room */}
        {room && (
          <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-6 py-20 lg:grid-cols-12">
            <div className={room.imageUrl ? "lg:col-span-6" : "lg:col-span-12"}>
              <Template4SectionHeading
                eyebrow={room.eyebrow}
                title={room.title}
                align="left"
              />
              {cleanRoomHtml && (
                <div
                  className="mt-6 space-y-3 text-[15px] leading-[1.85] text-[#666666]"
                  dangerouslySetInnerHTML={{ __html: cleanRoomHtml }}
                />
              )}
              <Button
                type="button"
                onClick={() => openInquiry()}
                className="mt-7 h-11 rounded-[2px] border border-[#e52b34] bg-[#e52b34] px-6 text-sm font-medium text-white shadow-none hover:bg-transparent hover:text-[#e52b34]"
              >
                <Calendar className="mr-2 size-4" />
                Request private dining
              </Button>
            </div>

            {room.imageUrl && (
              <div className="lg:col-span-6">
                <div className="aspect-[4/3] overflow-hidden bg-[#fafafa]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={room.imageUrl}
                    alt={room.title}
                    loading="lazy"
                    className="size-full object-cover"
                  />
                </div>
              </div>
            )}
          </section>
        )}

        {/* Food to Share */}
        {foodToShare && (
          <section className="w-full bg-[#fafafa] px-6 py-20">
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
              {foodToShare.imageUrl && (
                <div className="order-2 lg:order-1 lg:col-span-6">
                  <div className="aspect-[4/3] overflow-hidden bg-[#eeeeee]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={foodToShare.imageUrl}
                      alt={foodToShare.title}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  </div>
                </div>
              )}

              <div
                className={`order-1 lg:order-2 ${
                  foodToShare.imageUrl
                    ? "lg:col-span-6 lg:pl-4"
                    : "lg:col-span-12"
                }`}
              >
                <Template4SectionHeading
                  eyebrow={foodToShare.eyebrow}
                  title={foodToShare.title}
                  align="left"
                />
                {cleanFoodHtml && (
                  <div
                    className="mt-6 space-y-3 text-[15px] leading-[1.85] text-[#666666]"
                    dangerouslySetInnerHTML={{ __html: cleanFoodHtml }}
                  />
                )}
                {foodToShare.cta && (
                  <Button
                    asChild
                    variant="outline"
                    className="mt-7 h-11 rounded-[2px] border-black/20 bg-white px-6 text-sm font-medium text-black shadow-none hover:border-[#e52b34] hover:text-[#e52b34]"
                  >
                    <Link
                      href={foodToShare.cta.href}
                      className="inline-flex items-center gap-2"
                    >
                      <span>{foodToShare.cta.label}</span>
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Occasions */}
        {data.occasions.length > 0 && (
          <section className="mx-auto w-full max-w-6xl px-6 py-20">
            <Template4SectionHeading
              eyebrow="Occasions"
              title="Made for celebrating"
              className="mb-14"
            />
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {data.occasions.map((item, idx) => (
                <Card
                  key={`${item.title}-${idx}`}
                  className="gap-0 overflow-hidden rounded-[2px] border border-[#e5e5e5] bg-white py-0 shadow-none ring-0"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#fafafa]">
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
                    <h3 className="text-lg font-bold text-black/85">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#666666]">
                      {item.text}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Pricing Packages */}
        {data.pricing.plans.length > 0 && (
          <section className="w-full bg-[#fafafa] px-6 py-20">
            <div className="mx-auto max-w-6xl">
              <Template4SectionHeading
                eyebrow="Packages"
                title={data.pricing.title}
                className="mb-14"
              />

              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.pricing.plans.map((plan) => (
                  <Card
                    key={plan.title}
                    className={cn(
                      "flex flex-col justify-between gap-0 rounded-[2px] border py-0 shadow-none ring-0",
                      plan.highlighted
                        ? "border-[#e52b34] bg-[#1a1a1a] text-white"
                        : "border-[#e5e5e5] bg-white text-black"
                    )}
                  >
                    <CardHeader className="px-7 pt-8 pb-4">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle
                          className={cn(
                            "text-2xl font-bold",
                            plan.highlighted ? "text-white" : "text-black"
                          )}
                        >
                          {plan.title}
                        </CardTitle>
                        {plan.highlighted && (
                          <Badge className="rounded-[2px] bg-[#e52b34] text-[10px] font-semibold text-white uppercase">
                            Most Popular
                          </Badge>
                        )}
                      </div>
                      <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-3xl font-black text-[#e52b34] tabular-nums">
                          {formatPlanPrice(plan)}
                        </span>
                        {plan.period && (
                          <span
                            className={cn(
                              "text-xs",
                              plan.highlighted
                                ? "text-white/65"
                                : "text-[#666666]"
                            )}
                          >
                            {plan.period}
                          </span>
                        )}
                      </div>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col justify-between gap-6 px-7 pt-2 pb-8">
                      <ul className="space-y-2.5 text-sm">
                        {plan.features.map((feature, idx) => (
                          <li
                            key={idx}
                            className={cn(
                              "flex items-start gap-2.5",
                              plan.highlighted
                                ? "text-white/85"
                                : "text-[#666666]"
                            )}
                          >
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#e52b34]" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <Button
                        type="button"
                        onClick={() => openInquiry(plan.title)}
                        className="h-11 w-full rounded-[2px] border-0 bg-[#e52b34] text-sm font-medium text-white shadow-none hover:bg-[#c82028]"
                      >
                        Inquire for {plan.title}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Good to know Tabs & FAQ */}
        {hasHelpSection && (
          <section className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-6 py-20 lg:grid-cols-12">
            {data.tabs.length > 0 && (
              <div
                className={
                  data.faq.items.length > 0 ? "lg:col-span-5" : "lg:col-span-12"
                }
              >
              <Template4SectionHeading
                eyebrow="How it works"
                title="Good to know"
                align="left"
              />
              <Tabs defaultValue={data.tabs[0].title} className="mt-8 w-full">
                <TabsList className="grid h-auto w-full grid-cols-3 rounded-[2px] bg-[#fafafa] p-1 group-data-horizontal/tabs:h-auto">
                  {data.tabs.map((tab) => (
                    <TabsTrigger
                      key={tab.title}
                      value={tab.title}
                      className="h-auto rounded-[2px] py-2.5 text-xs font-semibold tracking-wider text-black/65 uppercase data-active:bg-[#e52b34] data-active:text-white data-active:shadow-none sm:text-sm"
                    >
                      {tab.title}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {data.tabs.map((tab) => (
                  <TabsContent key={tab.title} value={tab.title} className="mt-4">
                    <div className="border border-[#e5e5e5] bg-[#fafafa] p-6 text-sm leading-relaxed text-[#666666]">
                      {tab.body}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          )}

          {data.faq.items.length > 0 && (
            <div
              className={
                data.tabs.length > 0 ? "lg:col-span-7" : "lg:col-span-12"
              }
            >
              <Template4SectionHeading
                eyebrow="FAQ"
                title={data.faq.title}
                align="left"
              />
              <Accordion
                type="single"
                collapsible
                className="mt-8 w-full border border-[#e5e5e5] bg-[#fafafa] px-6"
              >
                {data.faq.items.map((item, idx) => (
                  <AccordionItem
                    key={idx}
                    value={`t4-ev-faq-${idx}`}
                    className="border-[#e5e5e5]"
                  >
                    <AccordionTrigger className="py-5 text-left text-base font-semibold text-black hover:text-[#e52b34] hover:no-underline">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-sm leading-relaxed text-[#666666]">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          )}
          </section>
        )}

        {bookingBanner && (
          <Template4CtaBanner
            title={bookingBanner.title}
            buttonLabel={bookingBanner.buttonLabel}
            buttonHref={bookingBanner.buttonHref}
          />
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="rounded-[2px] border border-[#e5e5e5] bg-white text-black sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-black">
              Private dining inquiry
            </DialogTitle>
            <DialogDescription className="text-sm text-[#666666]">
              Share your preferred date and party size. We reply within one
              business day.
            </DialogDescription>
          </DialogHeader>

          {submitted ? (
            <div className="mt-2 flex flex-col gap-4 border border-[#e5e5e5] bg-[#fafafa] p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#e52b34]" />
                <div>
                  <p className="font-bold text-black">Inquiry received</p>
                  <p className="mt-1 text-sm text-[#666666]">
                    Thank you, {submitted.name}. We noted{" "}
                    {submitted.packageTitle} for {submitted.guests} guests on{" "}
                    {submitted.date}.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                onClick={() => setIsDialogOpen(false)}
                className="h-10 rounded-[2px] border-0 bg-[#e52b34] text-sm font-medium text-white shadow-none hover:bg-[#c82028]"
              >
                Done
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-4">
              {data.pricing.plans.length > 0 && (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="t4-event-pkg">Package</Label>
                  <Select
                    value={draft.packageTitle}
                    onValueChange={(value) =>
                      setDraft((prev) => ({ ...prev, packageTitle: value }))
                    }
                  >
                    <SelectTrigger
                      id="t4-event-pkg"
                      className="w-full rounded-[2px] border-black/15 bg-white data-[size=default]:h-11"
                    >
                      <SelectValue placeholder="Choose package" />
                    </SelectTrigger>
                    <SelectContent className="rounded-[2px] bg-white">
                      {data.pricing.plans.map((plan) => (
                        <SelectItem key={plan.title} value={plan.title}>
                          {plan.title} ({formatPlanPrice(plan)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="t4-event-date">Date</Label>
                  <Input
                    id="t4-event-date"
                    type="date"
                    required
                    value={draft.date}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="h-11 rounded-[2px] border-black/15 tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="t4-event-guests">Guests</Label>
                  <Input
                    id="t4-event-guests"
                    type="number"
                    min={1}
                    max={90}
                    required
                    value={draft.guests}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, guests: e.target.value }))
                    }
                    className="h-11 rounded-[2px] border-black/15 tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="t4-event-name">Full name</Label>
                <Input
                  id="t4-event-name"
                  required
                  placeholder="Ana Silva"
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="h-11 rounded-[2px] border-black/15"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="t4-event-email">Email</Label>
                  <Input
                    id="t4-event-email"
                    type="email"
                    required
                    placeholder="ana@example.com"
                    value={draft.email}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="h-11 rounded-[2px] border-black/15"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="t4-event-phone">Phone</Label>
                  <Input
                    id="t4-event-phone"
                    type="tel"
                    required
                    placeholder="+351 912 345 678"
                    value={draft.phone}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="h-11 rounded-[2px] border-black/15 tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="t4-event-notes">Notes (optional)</Label>
                <Textarea
                  id="t4-event-notes"
                  rows={3}
                  value={draft.notes}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  className="rounded-[2px] border-black/15"
                />
              </div>

              <Button
                type="submit"
                className="mt-1 h-11 w-full rounded-[2px] border-0 bg-[#e52b34] text-sm font-medium text-white shadow-none hover:bg-[#c82028]"
              >
                Submit inquiry
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Template4Footer data={data.chrome} />
    </div>
  );
}
