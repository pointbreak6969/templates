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
import type { Template3EventPricingPlan, Template3EventsData } from "./data";
import { Template3Footer } from "./Template3Footer";
import { Template3Header } from "./Template3Header";
import { Template3PageBanner } from "./Template3PageBanner";

interface Template3EventsPageProps {
  data: Template3EventsData;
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

export function Template3EventsPage({ data }: Template3EventsPageProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [submitted, setSubmitted] = useState<EventInquiryDraft | null>(null);
  const pricingPlans = data.pricing?.plans ?? [];
  const faq = data.faq;
  const [draft, setDraft] = useState<EventInquiryDraft>({
    packageTitle: pricingPlans[0]?.title ?? "Dinner",
    date: "2026-12-18",
    guests: "20",
    name: "",
    email: "",
    phone: "",
    notes: "",
  });

  const cleanRoomHtml = data.room
    ? sanitizeRichHtml(data.room.bodyHtml)
    : "";
  const cleanFoodHtml = data.foodToShare
    ? sanitizeRichHtml(data.foodToShare.bodyHtml)
    : "";

  const formatPlanPrice = (plan: Template3EventPricingPlan) =>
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
    <div id="top" className="min-h-screen bg-[#F4EBDD] text-[#183D32]">
      <Template3Header data={data.chrome} />

      <Template3PageBanner
        eyebrow={[data.banner.eyebrow, data.banner.note]
          .filter(Boolean)
          .join(" · ")}
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
      />

      {data.announcement && (
        <div className="border-b border-[#183D32]/12 bg-[#285C46] text-[#F4EBDD]">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-3.5 text-center sm:flex-row sm:px-10 sm:text-left lg:px-12">
            <p className="inline-flex items-center gap-2 text-xs font-medium sm:text-sm">
              <Sparkles className="size-4 text-[#C6A15B]" />
              <span>{data.announcement.text}</span>
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => openInquiry()}
              className="h-8 rounded-full border-0 bg-[#C6A15B] px-4 text-xs font-semibold text-[#183D32] shadow-none hover:bg-[#b58f48]"
            >
              {data.announcement.buttonLabel}
            </Button>
          </div>
        </div>
      )}

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-20 px-6 py-16 sm:gap-24 sm:px-10 sm:py-24 lg:px-12">
        {/* Stats */}
        {data.stats.length > 0 && (
          <section aria-label="Event space highlights">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {data.stats.map((stat) => (
                <Card
                  key={stat.label}
                  className="rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-none ring-0"
                >
                  <CardContent className="flex flex-col items-center px-6 py-8 text-center">
                    <span
                      style={{ fontFamily: "var(--font-template3-serif)" }}
                      className="text-4xl font-medium tabular-nums text-[#183D32] sm:text-5xl"
                    >
                      {stat.value}
                    </span>
                    <span className="mt-2 text-xs font-medium tracking-wider text-[#285C46] uppercase">
                      {stat.label}
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* The Room */}
        {data.room && (
          <section
            aria-label={data.room.title}
            className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12"
          >
            <div
              className={`flex flex-col items-start ${
                data.room.imageUrl ? "lg:col-span-6 lg:pr-8" : "lg:col-span-12"
              }`}
            >
              <p className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                Upstairs Space
              </p>
              <h2
                style={{ fontFamily: "var(--font-template3-serif)" }}
                className="mt-3 text-4xl font-medium tracking-[-0.02em] text-[#183D32] sm:text-5xl"
              >
                {data.room.title}
              </h2>
              {cleanRoomHtml && (
                <div
                  className="mt-5 flex flex-col gap-3 text-base leading-relaxed text-[#183D32]/80 [&_li]:ml-5 [&_li]:list-disc"
                  dangerouslySetInnerHTML={{ __html: cleanRoomHtml }}
                />
              )}
              <div className="mt-8">
                <Button
                  type="button"
                  onClick={() => openInquiry()}
                  className="h-11 rounded-full border-0 bg-[#183D32] px-7 text-sm font-medium text-[#F4EBDD] shadow-none hover:bg-[#285C46]"
                >
                  Ask about dates
                </Button>
              </div>
            </div>

            {data.room.imageUrl && (
              <div className="lg:col-span-6">
                <div className="relative overflow-hidden rounded-2xl border border-[#183D32]/12 bg-[#EDE2CF] shadow-[0_20px_44px_rgba(24,61,50,0.12)]">

                  <img
                    src={data.room.imageUrl}
                    alt={data.room.imageAlt}
                    loading="lazy"
                    className="block aspect-[4/3] w-full object-cover"
                  />
                  {data.room.caption && (
                    <Badge className="absolute bottom-4 left-4 rounded-full bg-[#FAF5EC]/95 px-3.5 py-1 text-xs font-medium text-[#183D32] shadow-sm backdrop-blur-sm hover:bg-[#FAF5EC]">
                      {data.room.caption}
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Food made to share */}
        {data.foodToShare && (
          <section
            aria-label={data.foodToShare.title}
            className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12"
          >
            {data.foodToShare.imageUrl && (
              <div className="order-2 lg:order-1 lg:col-span-6">
                <div className="overflow-hidden rounded-2xl border border-[#183D32]/12 bg-[#EDE2CF] shadow-[0_20px_44px_rgba(24,61,50,0.12)]">

                  <img
                    src={data.foodToShare.imageUrl}
                    alt={data.foodToShare.title}
                    loading="lazy"
                    className="block aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            )}

            <div
              className={`order-1 flex flex-col items-start lg:order-2 ${
                data.foodToShare.imageUrl
                  ? "lg:col-span-6 lg:pl-8"
                  : "lg:col-span-12"
              }`}
            >
              <p className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                Family-Style Kitchen
              </p>
              <h2
                style={{ fontFamily: "var(--font-template3-serif)" }}
                className="mt-3 text-4xl font-medium tracking-[-0.02em] text-[#183D32] sm:text-5xl"
              >
                {data.foodToShare.title}
              </h2>
              {cleanFoodHtml && (
                <div
                  className="mt-5 flex flex-col gap-3 text-base leading-relaxed text-[#183D32]/80"
                  dangerouslySetInnerHTML={{ __html: cleanFoodHtml }}
                />
              )}
              {data.foodToShare.cta && (
                <div className="mt-8">
                  <Button
                    asChild
                    variant="outline"
                    className="h-11 rounded-full border-[#285C46]/30 bg-transparent px-7 text-sm font-medium text-[#183D32] hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#183D32]"
                  >
                    <Link
                      href={data.foodToShare.cta.href}
                      className="inline-flex items-center gap-2"
                    >
                      <span>{data.foodToShare.cta.label}</span>
                      <ArrowRight className="size-4 stroke-[1.75]" />
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Occasions & Gallery */}
        {(data.occasions.length > 0 || data.gallery.length > 0) && (
          <section aria-label="Occasions and gallery">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                Gatherings
              </p>
              <h2
                style={{ fontFamily: "var(--font-template3-serif)" }}
                className="mt-3 text-4xl font-medium tracking-[-0.02em] text-[#183D32] sm:text-5xl"
              >
                Built for evenings worth celebrating
              </h2>
              {data.occasions.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  {data.occasions.map((occasion) => (
                    <Badge
                      key={occasion}
                      variant="secondary"
                      className="rounded-full bg-[#C6A15B]/25 px-4 py-1.5 text-xs font-medium text-[#183D32] sm:text-sm"
                    >
                      {occasion}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {data.gallery.length > 0 && (
              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {data.gallery.map((img, idx) => (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-2xl border border-[#183D32]/12 bg-[#EDE2CF]"
                  >
  
                    <img
                      src={img.imageUrl}
                      alt={img.alt}
                      loading="lazy"
                      className="block aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Pricing Packages */}
        {data.pricing && data.pricing.plans.length > 0 && (
          <section id="packages" aria-label={data.pricing.title}>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                Packages
              </p>
              <h2
                style={{ fontFamily: "var(--font-template3-serif)" }}
                className="mt-3 text-4xl font-medium tracking-[-0.02em] text-[#183D32] sm:text-5xl"
              >
                {data.pricing.title}
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {data.pricing.plans.map((plan) => (
                <Card
                  key={plan.title}
                  className={cn(
                    "flex flex-col rounded-2xl bg-[#FAF5EC] py-0 shadow-[0_12px_36px_rgba(24,61,50,0.06)] ring-0",
                    plan.featured
                      ? "border-2 border-[#C6A15B]"
                      : "border border-[#183D32]/12"
                  )}
                >
                  <CardHeader className="px-7 pt-8 pb-4">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle
                        style={{ fontFamily: "var(--font-template3-serif)" }}
                        className="text-3xl font-medium text-[#183D32]"
                      >
                        {plan.title}
                      </CardTitle>
                      {plan.featured && (
                        <Badge className="rounded-full bg-[#C6A15B]/30 text-[#183D32] hover:bg-[#C6A15B]/30">
                          Most requested
                        </Badge>
                      )}
                    </div>

                    <div className="pt-3">
                      <span
                        style={{ fontFamily: "var(--font-template3-serif)" }}
                        className="text-4xl font-medium tabular-nums text-[#183D32]"
                      >
                        {formatPlanPrice(plan)}
                      </span>
                      {plan.period && (
                        <span className="ml-2 text-xs text-[#285C46]">
                          {plan.period}
                        </span>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="flex flex-1 flex-col gap-6 px-7 pt-0 pb-8">
                    <ul className="flex flex-col gap-2.5 text-sm text-[#183D32]/80">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-3">
                          <span className="size-1.5 shrink-0 rounded-full bg-[#C6A15B]" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      type="button"
                      variant={plan.featured ? "default" : "outline"}
                      onClick={() => openInquiry(plan.title)}
                      className={cn(
                        "mt-auto h-11 rounded-full text-sm font-semibold shadow-none",
                        plan.featured
                          ? "border-0 bg-[#C6A15B] text-[#183D32] hover:bg-[#b58f48]"
                          : "border-[#285C46]/30 bg-transparent text-[#183D32] hover:border-[#183D32] hover:bg-[#183D32] hover:text-[#F4EBDD]"
                      )}
                    >
                      {plan.buttonLabel}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Food / Drinks / Music Tabs & FAQ */}
        {(data.tabs.length > 0 || (faq && faq.items.length > 0)) && (
          <section
            aria-label="Event details and frequently asked questions"
            className="grid grid-cols-1 gap-12 lg:grid-cols-12"
          >
          {data.tabs.length > 0 && (
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                How it works
              </p>
              <h2
                style={{ fontFamily: "var(--font-template3-serif)" }}
                className="mt-2 text-3xl font-medium text-[#183D32] sm:text-4xl"
              >
                Good to know
              </h2>

              <Tabs
                defaultValue={data.tabs[0].title}
                className="mt-6 w-full"
              >
                <TabsList className="grid h-auto w-full grid-cols-3 rounded-full bg-[#E9DEC9] p-1 group-data-horizontal/tabs:h-auto">
                  {data.tabs.map((tab) => (
                    <TabsTrigger
                      key={tab.title}
                      value={tab.title}
                      className="h-auto rounded-full py-2 text-xs font-medium text-[#285C46] data-active:bg-[#183D32] data-active:text-[#F4EBDD] data-active:shadow-sm sm:text-sm"
                    >
                      {tab.title}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {data.tabs.map((tab) => (
                  <TabsContent key={tab.title} value={tab.title} className="mt-4">
                    <Card className="rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-none ring-0">
                      <CardContent className="p-6 text-base leading-relaxed text-[#183D32]/85">
                        {tab.body}
                      </CardContent>
                    </Card>
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          )}

          {faq && faq.items.length > 0 && (
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                FAQ
              </p>
              <h2
                style={{ fontFamily: "var(--font-template3-serif)" }}
                className="mt-2 text-3xl font-medium text-[#183D32] sm:text-4xl"
              >
                {faq.title}
              </h2>

              <Accordion
                type="single"
                collapsible
                className="mt-6 w-full rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] px-6"
              >
                {faq.items.map((item, idx) => (
                  <AccordionItem
                    key={idx}
                    value={`faq-${idx}`}
                    className="border-[#183D32]/10"
                  >
                    <AccordionTrigger className="py-5 text-left text-base font-medium text-[#183D32]">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-sm leading-relaxed text-[#183D32]/78">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          )}
          </section>
        )}

        {/* Bottom Booking Banner */}
        <Card className="rounded-2xl border border-[#183D32]/15 bg-[#183D32] py-0 text-[#F4EBDD] shadow-none ring-0">
          <CardContent className="flex flex-col items-center justify-between gap-6 px-8 py-10 text-center sm:flex-row sm:text-left">
            <div>
              <h2
                style={{ fontFamily: "var(--font-template3-serif)" }}
                className="text-3xl font-medium text-[#F4EBDD] sm:text-4xl"
              >
                {data.bookingBanner.title}
              </h2>
              <p className="mt-2 text-sm text-[#F4EBDD]/78 sm:text-base">
                {data.bookingBanner.body}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                onClick={() => openInquiry()}
                className="h-11 rounded-full border-0 bg-[#C6A15B] px-7 text-sm font-semibold text-[#183D32] shadow-none hover:bg-[#b58f48]"
              >
                Send an inquiry
              </Button>
              {data.bookingBanner.reserveCta && (
                <Button
                  asChild
                  variant="outline"
                  className="h-11 rounded-full border-[#F4EBDD]/30 bg-transparent px-7 text-sm font-medium text-[#F4EBDD] hover:bg-[#285C46] hover:text-[#F4EBDD]"
                >
                  <Link
                    href={data.bookingBanner.reserveCta.href}
                    className="inline-flex items-center gap-2"
                  >
                    <Calendar className="size-4 stroke-[1.75] text-[#C6A15B]" />
                    <span>{data.bookingBanner.reserveCta.label}</span>
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Private Events Inquiry Dialog */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setSubmitted(null);
        }}
      >
        <DialogContent className="rounded-2xl border border-[#183D32]/15 bg-[#FAF5EC] p-6 text-[#183D32] sm:max-w-lg">
          <DialogHeader className="text-left">
            <span className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
              Private events
            </span>
            <DialogTitle
              style={{ fontFamily: "var(--font-template3-serif)" }}
              className="text-3xl font-medium text-[#183D32]"
            >
              {submitted
                ? "Inquiry received"
                : `Inquire about ${draft.packageTitle}`}
            </DialogTitle>
            <DialogDescription className="text-sm text-[#183D32]/75">
              {submitted
                ? `Our events team at ${data.chrome.brandName} has your request.`
                : "Share your preferred date and party size and we will reply with availability and a tailored menu."}
            </DialogDescription>
          </DialogHeader>

          {submitted ? (
            <div className="mt-2 flex flex-col gap-4">
              <div className="flex items-start gap-3 rounded-xl border border-[#C6A15B]/50 bg-[#C6A15B]/15 p-4">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#285C46]" />
                <div className="text-xs leading-relaxed text-[#183D32]/85">
                  <p className="text-sm font-medium text-[#183D32]">
                    We have received your request
                  </p>
                  <p className="mt-1">
                    We will reply to{" "}
                    <span className="font-medium text-[#183D32]">
                      {submitted.email}
                    </span>{" "}
                    within one business day regarding{" "}
                    <span className="font-medium text-[#183D32]">
                      {submitted.packageTitle}
                    </span>
                    .
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-4 rounded-xl border border-[#183D32]/10 bg-[#F4EBDD] p-4 text-xs">
                <div>
                  <dt className="text-[#285C46]">Package</dt>
                  <dd className="mt-1 font-medium text-[#183D32]">
                    {submitted.packageTitle}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#285C46]">Guests</dt>
                  <dd className="mt-1 font-medium tabular-nums text-[#183D32]">
                    {submitted.guests} guests
                  </dd>
                </div>
                <div>
                  <dt className="text-[#285C46]">Preferred date</dt>
                  <dd className="mt-1 font-medium tabular-nums text-[#183D32]">
                    {submitted.date}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#285C46]">Contact</dt>
                  <dd className="mt-1 font-medium text-[#183D32]">
                    {submitted.name}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="h-10 flex-1 rounded-full border-0 bg-[#183D32] text-sm font-medium text-[#F4EBDD] shadow-none hover:bg-[#285C46]"
                >
                  Done
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSubmitted(null)}
                  className="h-10 rounded-full border-[#183D32]/20 text-sm font-medium text-[#183D32]"
                >
                  Send another
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-4">
              {pricingPlans.length > 0 && (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="t3-event-package">Selected package</Label>
                  <Select
                    value={draft.packageTitle}
                    onValueChange={(value) =>
                      setDraft((prev) => ({ ...prev, packageTitle: value }))
                    }
                  >
                    <SelectTrigger
                      id="t3-event-package"
                      className="h-10 w-full rounded-lg border-[#183D32]/20 bg-[#F4EBDD]"
                    >
                      <SelectValue placeholder="Choose package" />
                    </SelectTrigger>
                    <SelectContent>
                      {pricingPlans.map((plan) => (
                        <SelectItem key={plan.title} value={plan.title}>
                          {plan.title} ({formatPlanPrice(plan)}
                          {plan.period ? ` ${plan.period}` : ""})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="t3-event-date">Preferred date</Label>
                  <Input
                    id="t3-event-date"
                    type="date"
                    required
                    value={draft.date}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="h-10 rounded-lg border-[#183D32]/20 bg-[#F4EBDD] tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="t3-event-guests">Estimated guests</Label>
                  <Input
                    id="t3-event-guests"
                    type="number"
                    min={1}
                    max={90}
                    required
                    value={draft.guests}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, guests: e.target.value }))
                    }
                    className="h-10 rounded-lg border-[#183D32]/20 bg-[#F4EBDD] tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="t3-event-name">Full name</Label>
                <Input
                  id="t3-event-name"
                  type="text"
                  required
                  placeholder="Ana Silva"
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="h-10 rounded-lg border-[#183D32]/20 bg-[#F4EBDD]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="t3-event-email">Email</Label>
                  <Input
                    id="t3-event-email"
                    type="email"
                    required
                    placeholder="ana@example.com"
                    value={draft.email}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="h-10 rounded-lg border-[#183D32]/20 bg-[#F4EBDD]"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="t3-event-phone">Phone</Label>
                  <Input
                    id="t3-event-phone"
                    type="tel"
                    required
                    placeholder="+351 912 345 678"
                    value={draft.phone}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="h-10 rounded-lg border-[#183D32]/20 bg-[#F4EBDD] tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="t3-event-notes">Notes (optional)</Label>
                <Textarea
                  id="t3-event-notes"
                  rows={3}
                  placeholder="Dietary requirements, wine pairing, or room setup"
                  value={draft.notes}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  className="rounded-lg border-[#183D32]/20 bg-[#F4EBDD]"
                />
              </div>

              <Button
                type="submit"
                className="mt-1 h-11 w-full rounded-full border-0 bg-[#C6A15B] text-sm font-semibold text-[#183D32] shadow-none hover:bg-[#b58f48]"
              >
                Submit inquiry
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Template3Footer data={data.chrome} />
    </div>
  );
}
