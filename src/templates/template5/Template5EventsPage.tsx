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
import type { Template5EventPricingPlan, Template5EventsData } from "./data";
import { Template5Footer } from "./Template5Footer";
import { Template5Header } from "./Template5Header";
import { Template5PageBanner } from "./Template5PageBanner";
import { Template5SectionHeading } from "./Template5SectionHeading";

interface Template5EventsPageProps {
  data: Template5EventsData;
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

export function Template5EventsPage({ data }: Template5EventsPageProps) {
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

  const formatPlanPrice = (plan: Template5EventPricingPlan) =>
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
    <div id="top" className="t5-root flex min-h-screen w-full flex-col bg-white">
      <Template5Header data={data.chrome} />

      <Template5PageBanner
        eyebrow="Gatherings"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      {data.announcement && (
        <div className="w-full bg-[#ff5600] px-6 py-3.5 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-2 font-medium">
              <Sparkles className="size-4 shrink-0" />
              {data.announcement.text}
            </span>
            <Button
              type="button"
              size="sm"
              onClick={() => openInquiry()}
              className="h-9 rounded-[5px] bg-[#212025] px-4 text-xs font-medium text-white hover:bg-black"
            >
              {data.announcement.buttonLabel}
            </Button>
          </div>
        </div>
      )}

      <main className="flex w-full flex-1 flex-col">
        {data.stats.length > 0 && (
          <section className="w-full bg-[#16161a] px-6 py-14 text-white sm:px-10 lg:px-12">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 text-center md:grid-cols-4">
              {data.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="t5-heading text-4xl font-bold text-[#ff5600] tabular-nums">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-xs tracking-widest text-white/75 uppercase">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {room && (
          <section className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 sm:px-10 lg:grid-cols-12 lg:px-12">
            <div className="lg:col-span-6">
              <Template5SectionHeading
                eyebrow={room.eyebrow}
                title={room.title}
                align="left"
              />
              {cleanRoomHtml && (
                <div
                  className="mt-6 space-y-3 text-base leading-[1.8] font-light text-[#5c5c5c]"
                  dangerouslySetInnerHTML={{ __html: cleanRoomHtml }}
                />
              )}
            </div>
            {room.imageUrl && (
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-[8px] bg-[#f7f7fd]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={room.imageUrl}
                    alt={room.title}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            )}
          </section>
        )}

        {foodToShare && (
          <section className="w-full bg-[#f7f7fd] px-6 py-20 sm:px-10 lg:px-12">
            <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
              {foodToShare.imageUrl && (
                <div className="lg:col-span-6">
                  <div className="overflow-hidden rounded-[8px] bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={foodToShare.imageUrl}
                      alt={foodToShare.title}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                </div>
              )}
              <div className="lg:col-span-6">
                <Template5SectionHeading
                  eyebrow={foodToShare.eyebrow}
                  title={foodToShare.title}
                  align="left"
                />
                {cleanFoodHtml && (
                  <div
                    className="mt-6 space-y-3 text-base leading-[1.8] font-light text-[#5c5c5c]"
                    dangerouslySetInnerHTML={{ __html: cleanFoodHtml }}
                  />
                )}
                {foodToShare.cta && (
                  <div className="mt-8">
                    <Button
                      asChild
                      variant="outline"
                      className="h-12 rounded-[5px] border-[#ff5600] bg-transparent px-8 text-sm font-medium text-[#212025] hover:bg-[#ff5600] hover:text-white"
                    >
                      <Link href={foodToShare.cta.href}>
                        {foodToShare.cta.label}
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {data.occasions.length > 0 && (
          <section className="mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 lg:px-12">
            <Template5SectionHeading
              eyebrow="Occasions"
              title="Tailored Gatherings"
              align="center"
              className="mb-14"
            />
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {data.occasions.map((item) => (
                <Card
                  key={item.title}
                  className="overflow-hidden rounded-[8px] border border-neutral-200 bg-white shadow-none ring-0"
                >
                  {item.imageUrl && (
                    <div className="overflow-hidden bg-[#f7f7fd]">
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
                    <h3 className="t5-heading text-xl font-bold text-[#212025]">
                      {item.title}
                    </h3>
                    {item.text && (
                      <p className="mt-2 text-sm leading-relaxed text-[#7e7e7e]">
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
          <section className="w-full bg-[#f7f7fd] px-6 py-20 sm:px-10 lg:px-12">
            <div className="mx-auto max-w-7xl">
              <Template5SectionHeading
                eyebrow="Group Menus"
                title={data.pricing.title}
                align="center"
                className="mb-14"
              />
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.pricing.plans.map((plan) => (
                  <Card
                    key={plan.title}
                    className={cn(
                      "flex flex-col justify-between rounded-[8px] border bg-white shadow-none ring-0",
                      plan.highlighted
                        ? "border-[#ff5600] shadow-[0_10px_30px_rgba(255,86,0,0.08)]"
                        : "border-neutral-200"
                    )}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="t5-heading text-2xl font-bold text-[#212025]">
                          {plan.title}
                        </CardTitle>
                        {plan.highlighted && (
                          <Badge className="bg-[#ff5600] text-white">
                            Popular
                          </Badge>
                        )}
                      </div>
                      {data.showPrices && (
                        <div className="pt-3">
                          <span className="t5-heading text-3xl font-bold tabular-nums text-[#ff5600]">
                            {formatPlanPrice(plan)}
                          </span>
                          {plan.period && (
                            <span className="ml-2 text-xs text-[#7e7e7e]">
                              {plan.period}
                            </span>
                          )}
                        </div>
                      )}
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col justify-between gap-6">
                      <ul className="space-y-2.5 text-sm text-[#5c5c5c]">
                        {plan.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#ff5600]" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Button
                        type="button"
                        onClick={() => openInquiry(plan.title)}
                        className="h-12 w-full rounded-[6px] bg-[#ff5600] text-sm font-medium text-white hover:bg-[#e74d00]"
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
                  <Template5SectionHeading
                    eyebrow="Details"
                    title="Event Guidelines"
                    align="left"
                    className="mb-8"
                  />
                  <Tabs defaultValue={data.tabs[0]?.title} className="w-full">
                    <TabsList className="h-auto flex-wrap gap-2 bg-[#f7f7fd] p-1.5">
                      {data.tabs.map((tab) => (
                        <TabsTrigger
                          key={tab.title}
                          value={tab.title}
                          className="rounded-[5px] px-4 py-2 text-xs font-medium data-[state=active]:bg-[#ff5600] data-[state=active]:text-white"
                        >
                          {tab.title}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    {data.tabs.map((tab) => (
                      <TabsContent
                        key={tab.title}
                        value={tab.title}
                        className="mt-4 rounded-[8px] border border-neutral-200 bg-[#f7f7fd] p-6 text-sm leading-relaxed text-[#5c5c5c]"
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
                  <Template5SectionHeading
                    eyebrow="FAQ"
                    title={data.faq.title}
                    align="left"
                    className="mb-8"
                  />
                  <Accordion
                    type="single"
                    collapsible
                    className="rounded-[8px] border border-neutral-200 bg-white px-6"
                  >
                    {data.faq.items.map((item, idx) => (
                      <AccordionItem key={idx} value={`event-faq-${idx}`}>
                        <AccordionTrigger className="t5-heading text-left text-base font-semibold text-[#212025] hover:text-[#ff5600]">
                          {item.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-sm leading-relaxed text-[#5c5c5c]">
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
          <section className="w-full bg-[#ff5600] px-6 py-16 text-center text-white">
            <div className="mx-auto max-w-3xl">
              <h2 className="t5-heading text-3xl font-bold sm:text-4xl">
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
                  className="h-12 rounded-[6px] bg-[#212025] px-8 text-sm font-medium text-white hover:bg-black"
                >
                  <Link
                    href={bookingBanner.buttonHref}
                    className="inline-flex items-center gap-2"
                  >
                    <Calendar className="size-4" />
                    <span>{bookingBanner.buttonLabel}</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </section>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg bg-white text-[#212025]">
          <DialogHeader>
            <DialogTitle className="t5-heading text-2xl font-bold text-[#212025]">
              Private Event Inquiry
            </DialogTitle>
            <DialogDescription className="text-sm text-[#7e7e7e]">
              Share your event details and our events team will reply promptly.
            </DialogDescription>
          </DialogHeader>

          {submitted ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <CheckCircle2 className="size-10 text-[#ff5600]" />
              <h3 className="t5-heading text-xl font-bold text-[#212025]">
                Inquiry Received
              </h3>
              <p className="text-sm text-[#5c5c5c]">
                Thank you, {submitted.name}. We recorded your request for{" "}
                {submitted.guests} guests on {submitted.date}.
              </p>
              <Button
                type="button"
                onClick={() => setIsDialogOpen(false)}
                className="mt-2 rounded-[6px] bg-[#ff5600] text-white hover:bg-[#e74d00]"
              >
                Done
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
                    <SelectTrigger className="h-11 bg-[#f9f9f9]">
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
                  <Label htmlFor="t5-event-date">Date</Label>
                  <Input
                    id="t5-event-date"
                    type="date"
                    required
                    value={draft.date}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="h-11 bg-[#f9f9f9]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="t5-event-guests">Guests</Label>
                  <Input
                    id="t5-event-guests"
                    type="number"
                    min={2}
                    required
                    value={draft.guests}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, guests: e.target.value }))
                    }
                    className="h-11 bg-[#f9f9f9]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="t5-event-name">Your Name</Label>
                <Input
                  id="t5-event-name"
                  required
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="h-11 bg-[#f9f9f9]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="t5-event-email">Email</Label>
                  <Input
                    id="t5-event-email"
                    type="email"
                    required
                    value={draft.email}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="h-11 bg-[#f9f9f9]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="t5-event-phone">Phone</Label>
                  <Input
                    id="t5-event-phone"
                    value={draft.phone}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="h-11 bg-[#f9f9f9]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="t5-event-notes">Notes</Label>
                <Textarea
                  id="t5-event-notes"
                  rows={3}
                  value={draft.notes}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  className="bg-[#f9f9f9]"
                />
              </div>

              <Button
                type="submit"
                className="h-12 w-full rounded-[6px] bg-[#ff5600] text-sm font-medium text-white hover:bg-[#e74d00]"
              >
                Submit Inquiry
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Template5Footer data={data.chrome} />
    </div>
  );
}
