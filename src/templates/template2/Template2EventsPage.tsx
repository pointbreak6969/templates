"use client";

import { useState, type FormEvent } from "react";
import { Calendar, Check, CheckCircle2, Sparkles } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template2EventsPageData } from "./data";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2PageBanner } from "./Template2PageBanner";

interface Template2EventsPageProps {
  data: Template2EventsPageData;
}

export function Template2EventsPage({ data }: Template2EventsPageProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(
    data.packages[1]?.title ?? data.packages[0]?.title ?? "Private Dinner"
  );
  const [eventDate, setEventDate] = useState("2026-12-20");
  const [guestCount, setGuestCount] = useState("24");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const openInquiryDialog = (packageTitle?: string) => {
    if (packageTitle) {
      setSelectedPackage(packageTitle);
    }
    setSubmittedRef(null);
    setDialogOpen(true);
  };

  const handleInquirySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    setSubmittedRef(`EVT-${randomCode}`);
  };

  const safeRoomHtml = sanitizeRichHtml(data.room.bodyHtml);

  return (
    <div className="flex min-h-screen w-full flex-col bg-white text-[#231E41]">
      <Template2Header data={data.chrome} />

      <Template2PageBanner
        title={data.title}
        homeHref={data.chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-10 sm:py-16 lg:px-12">
        {/* Announcement + Split Intro */}
        <section aria-label="The room" className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="flex flex-col items-start lg:col-span-6">
            {data.announcement && (
              <Badge
                variant="secondary"
                className="mb-5 h-auto gap-2 rounded-sm bg-[#F3F4F8] px-3 py-1.5 text-xs font-semibold text-[#231E41]"
              >
                <Sparkles className="size-3.5 text-[#D49B00]" />
                <span>{data.announcement}</span>
              </Badge>
            )}

            <h2 className="text-3xl leading-[1.12] font-extrabold tracking-[-0.02em] text-[#231E41] sm:text-4xl lg:text-[42px]">
              {data.room.heading}
            </h2>

            <p className="mt-4 text-base font-medium text-[#231E41]">
              {data.subtitle}
            </p>

            <div
              className="mt-4 flex flex-col gap-3 text-[15px] leading-relaxed text-[#6F6F87] [&_li]:ml-5 [&_li]:list-disc"
              dangerouslySetInnerHTML={{ __html: safeRoomHtml }}
            />

            <div className="mt-8">
              <Button
                type="button"
                onClick={() => openInquiryDialog()}
                className="h-12 rounded-none bg-[#F5C332] px-7 text-sm font-semibold text-[#231E41] shadow-none transition-colors hover:bg-[#e7b524]"
              >
                <Calendar className="mr-2 size-4 stroke-[2]" />
                <span>Request an Event</span>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden bg-[#F3F4F8] shadow-[0_24px_48px_rgba(35,30,65,0.1)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.room.imageUrl}
                alt={data.room.imageAlt}
                className="block aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Stats strip */}
        {data.stats.length > 0 && (
          <dl className="mt-16 grid grid-cols-1 gap-6 border border-[#ECEEF4] bg-[#F3F4F8] p-8 sm:grid-cols-3">
            {data.stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center text-center"
              >
                <dd className="text-4xl font-extrabold text-[#231E41] tabular-nums sm:text-5xl">
                  {stat.value}
                </dd>
                <dt className="mt-2 text-xs font-bold tracking-wide text-[#6F6F87] uppercase">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        )}

        {/* Event Packages */}
        {data.packages.length > 0 && (
          <section
            aria-label="Event packages"
            className="mt-20 flex flex-col gap-8"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-6 w-1.5 bg-[#F5C332]" />
                <h2 className="text-2xl font-extrabold tracking-tight text-[#231E41] sm:text-3xl">
                  Choose Your Evening
                </h2>
              </div>
              <p className="text-sm text-[#6F6F87]">
                Select a package to open the event inquiry form.
              </p>
              <Separator className="mt-2 bg-[#ECEEF4]" />
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {data.packages.map((pkg) => (
                <Card
                  key={pkg.title}
                  className={cn(
                    "group flex flex-col justify-between gap-0 rounded-none border bg-white p-0 shadow-[0_12px_32px_rgba(35,30,65,0.04)] ring-0 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1.5 hover:border-[#F5C332] hover:shadow-[0_20px_48px_rgba(35,30,65,0.12)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                    pkg.featured
                      ? "border-[#F5C332]"
                      : "border-[#ECEEF4]"
                  )}
                >
                  <div>
                    <div
                      className={cn(
                        "flex items-stretch justify-between transition-colors duration-200",
                        pkg.featured
                          ? "bg-[#231E41] text-white"
                          : "bg-[#F3F4F8] text-[#231E41] group-hover:bg-[#231E41] group-hover:text-white"
                      )}
                    >
                      <div className="flex items-center gap-2 px-5 py-4">
                        <h3 className="text-lg font-extrabold">{pkg.title}</h3>
                      </div>
                      <div className="flex shrink-0 items-center bg-[#F5C332] px-4 py-4 text-sm font-extrabold text-[#231E41] tabular-nums">
                        {pkg.price ?? "Custom"}
                      </div>
                    </div>

                    <CardContent className="flex flex-col gap-4 p-6">
                      {pkg.period && (
                        <p className="text-xs font-bold tracking-wide text-[#6F6F87] uppercase">
                          {pkg.period}
                        </p>
                      )}
                      <ul className="flex flex-col gap-2.5 text-sm text-[#6F6F87]">
                        {pkg.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2.5">
                            <Check className="mt-0.5 size-4 shrink-0 text-[#D49B00] transition-transform duration-200 group-hover:scale-110" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </div>

                  <div className="px-6 pb-6">
                    <Button
                      type="button"
                      onClick={() => openInquiryDialog(pkg.title)}
                      className="h-11 w-full rounded-none bg-[#F5C332] text-sm font-semibold text-[#231E41] shadow-none transition-colors hover:bg-[#e7b524] group-hover:bg-[#e7b524]"
                    >
                      Inquire about {pkg.title}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Setups / Spaces */}
        {data.spaces.length > 0 && (
          <section
            aria-label="Event setups"
            className="mt-20 flex flex-col gap-8"
          >
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-6 w-1.5 bg-[#F5C332]" />
              <h2 className="text-2xl font-extrabold tracking-tight text-[#231E41] sm:text-3xl">
                How We Set the Room
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {data.spaces.map((space) => (
                <Card
                  key={space.title}
                  className="group gap-0 overflow-hidden rounded-none border border-[#ECEEF4] bg-white p-0 shadow-[0_12px_32px_rgba(35,30,65,0.04)] ring-0 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:border-[#F5C332] hover:shadow-[0_18px_40px_rgba(35,30,65,0.1)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3F4F8]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={space.imageUrl}
                      alt={space.title}
                      loading="lazy"
                      className="block size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                    />
                  </div>
                  <div className="bg-[#F3F4F8] px-4 py-3.5 transition-colors duration-200 group-hover:bg-[#F5C332]">
                    <h3 className="text-base font-bold text-[#231E41]">
                      {space.title}
                    </h3>
                  </div>
                  <p className="p-4 text-sm leading-relaxed text-[#6F6F87]">
                    {space.text}
                  </p>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Guest Testimonials & FAQ */}
        {(data.testimonials.length > 0 || data.faq.length > 0) && (
          <section className="mt-20 grid grid-cols-1 gap-12 lg:grid-cols-12">
            {data.testimonials.length > 0 && (
              <div className="flex flex-col gap-6 lg:col-span-6">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="h-6 w-1.5 bg-[#F5C332]" />
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#231E41]">
                    What Guests Say
                  </h2>
                </div>
                <div className="flex flex-col gap-4">
                  {data.testimonials.map((t, idx) => (
                    <Card
                      key={idx}
                      className="rounded-none border border-[#ECEEF4] bg-[#F3F4F8] p-5 shadow-none ring-0"
                    >
                      <blockquote className="text-sm leading-relaxed font-medium text-[#231E41]">
                        &ldquo;{t.quote}&rdquo;
                      </blockquote>
                      <p className="mt-2 text-xs font-bold text-[#6F6F87]">
                        — {t.name}
                      </p>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {data.faq.length > 0 && (
              <div className="flex flex-col gap-6 lg:col-span-6">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="h-6 w-1.5 bg-[#F5C332]" />
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#231E41]">
                    Frequently Asked Questions
                  </h2>
                </div>
                <Accordion
                  type="single"
                  collapsible
                  className="border border-[#ECEEF4] bg-white px-5"
                >
                  {data.faq.map((item, idx) => (
                    <AccordionItem
                      key={idx}
                      value={`faq-${idx}`}
                      className="border-[#ECEEF4]"
                    >
                      <AccordionTrigger className="py-4 text-left text-sm font-bold text-[#231E41] hover:no-underline">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="pb-4 text-sm text-[#6F6F87]">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Event Inquiry Form Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg rounded-none border border-[#ECEEF4] bg-white p-0 text-[#231E41] shadow-[0_24px_60px_rgba(35,30,65,0.2)] ring-0 sm:max-w-lg">
          <DialogHeader className="border-b border-[#ECEEF4] bg-[#F3F4F8] px-6 py-5 text-left">
            <DialogTitle className="text-xl font-extrabold text-[#231E41]">
              {submittedRef ? "Event Inquiry Sent" : "Plan Your Private Event"}
            </DialogTitle>
            <DialogDescription className="text-sm text-[#6F6F87]">
              {submittedRef
                ? "Our events coordinator replies within one day."
                : "Tell us about your occasion and preferred package."}
            </DialogDescription>
          </DialogHeader>

          {submittedRef ? (
            <div className="flex flex-col gap-5 p-6">
              <div className="flex items-start gap-3 border border-[#ECEEF4] bg-[#F3F4F8] p-4">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#78B833]" />
                <div className="text-sm">
                  <p className="font-bold text-[#231E41]">
                    Inquiry {submittedRef} received
                  </p>
                  <p className="mt-1 text-[#6F6F87]">
                    Thank you, {contactName}. We&apos;ve logged your request for{" "}
                    <span className="font-semibold text-[#231E41]">
                      {selectedPackage}
                    </span>{" "}
                    ({guestCount} guests on {eventDate}) and will follow up at{" "}
                    {contactEmail}.
                  </p>
                </div>
              </div>

              <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
                <Button
                  type="button"
                  onClick={() => setDialogOpen(false)}
                  className="h-11 rounded-none bg-[#F5C332] px-6 text-sm font-semibold text-[#231E41] shadow-none hover:bg-[#e7b524]"
                >
                  Done
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <form
              onSubmit={handleInquirySubmit}
              className="flex flex-col gap-4 p-6"
            >
              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="event-package"
                  className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                >
                  Package
                </Label>
                <Select
                  value={selectedPackage}
                  onValueChange={setSelectedPackage}
                >
                  <SelectTrigger
                    id="event-package"
                    className="h-11 w-full rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {data.packages.map((pkg) => (
                      <SelectItem key={pkg.title} value={pkg.title}>
                        {pkg.title} {pkg.price ? `(${pkg.price})` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="event-date"
                    className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                  >
                    Preferred Date
                  </Label>
                  <Input
                    id="event-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    required
                    className="h-11 rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41] tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="event-guests"
                    className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                  >
                    Estimated Guests
                  </Label>
                  <Input
                    id="event-guests"
                    type="number"
                    min={8}
                    max={90}
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    required
                    className="h-11 rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41] tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="event-name"
                    className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                  >
                    Your Name
                  </Label>
                  <Input
                    id="event-name"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full name"
                    required
                    className="h-11 rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="event-phone"
                    className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                  >
                    Phone
                  </Label>
                  <Input
                    id="event-phone"
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+351 912 345 678"
                    required
                    className="h-11 rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41] tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="event-email"
                  className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                >
                  Email
                </Label>
                <Input
                  id="event-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="h-11 rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="event-notes"
                  className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                >
                  Event Details & Dietary Notes
                </Label>
                <Textarea
                  id="event-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Occasion, music, cake, or dietary preferences..."
                  rows={3}
                  className="rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                />
              </div>

              <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  className="h-11 rounded-none border-[#E2E5EE] bg-white px-5 text-sm font-semibold text-[#231E41]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="h-11 rounded-none bg-[#F5C332] px-6 text-sm font-semibold text-[#231E41] shadow-none hover:bg-[#e7b524]"
                >
                  Submit Inquiry
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Template2Footer data={data.chrome} />
    </div>
  );
}
