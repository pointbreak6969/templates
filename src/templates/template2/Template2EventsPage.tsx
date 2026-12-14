"use client";

import { useState, type FormEvent } from "react";
import { Calendar, Check, CheckCircle2 } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
    data.packages[1]?.title ?? data.packages[0]?.title ?? "Private dinner"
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
    <div className="flex min-h-screen w-full flex-col bg-[#F7F0ED] text-[#30262D]">
      <Template2Header data={data.chrome} />

      <Template2PageBanner
        title={data.title}
        homeHref={data.chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-8 sm:py-16 lg:px-12">
        {/* Split intro */}
        <section
          aria-label="The room"
          className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12"
        >
          <div className="flex flex-col items-start lg:col-span-6">
            {data.announcement && (
              <p className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#79576D]">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-[#C9A6A8]"
                />
                <span>{data.announcement}</span>
              </p>
            )}

            <h2 className="text-3xl leading-[1.15] font-medium tracking-[-0.02em] text-[#30262D] sm:text-4xl lg:text-[44px]">
              {data.room.heading}
            </h2>

            {data.subtitle && (
              <p className="mt-4 text-lg font-medium text-[#30262D]">
                {data.subtitle}
              </p>
            )}

            {safeRoomHtml && (
              <div
                className="mt-4 flex flex-col gap-3 text-base leading-[1.65] text-[#79576D] sm:text-lg [&_li]:ml-5 [&_li]:list-disc"
                dangerouslySetInnerHTML={{ __html: safeRoomHtml }}
              />
            )}

            <div className="mt-8">
              <Button
                type="button"
                onClick={() => openInquiryDialog()}
                className="h-11 rounded-[8px] bg-[#513449] px-5 text-base font-medium text-[#FCF9F7] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#79576D]"
              >
                <Calendar className="mr-2 size-4 stroke-[1.5]" />
                <span>Request an event</span>
              </Button>
            </div>
          </div>

          {data.room.imageUrl && (
            <div className="lg:col-span-6">
              <div className="rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-2 shadow-[0_1px_2px_rgba(48,38,45,0.05)]">
                <div className="overflow-hidden rounded-[8px] bg-[#EFE4DF]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.room.imageUrl}
                    alt={data.room.imageAlt}
                    className="block aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Stats strip */}
        {data.stats.length > 0 && (
          <dl className="mt-16 grid grid-cols-1 gap-6 rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-8 shadow-[0_1px_2px_rgba(48,38,45,0.04)] sm:grid-cols-3">
            {data.stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center text-center"
              >
                <dd className="text-4xl font-medium text-[#30262D] tabular-nums sm:text-5xl">
                  {stat.value}
                </dd>
                <dt className="mt-2 text-sm font-normal text-[#79576D]">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        )}

        {/* Event packages */}
        {data.packages.length > 0 && (
          <section
            aria-label="Event packages"
            className="mt-20 flex flex-col gap-6"
          >
            <div className="flex flex-col gap-2">
              <h2 className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#30262D]">
                Choose your evening
              </h2>
              <p className="text-base text-[#79576D]">
                Select a package to open the event inquiry form
              </p>
              <Separator className="mt-2 bg-[#513449]/8" />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {data.packages.map((pkg) => (
                <Card
                  key={pkg.title}
                  className={cn(
                    "flex flex-col justify-between gap-0 rounded-[16px] border bg-[#FCF9F7] p-6 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0 transition-colors duration-150 ease-[var(--t2-ease)]",
                    pkg.featured
                      ? "border-[#C9A6A8]"
                      : "border-[#30262D]/8 hover:border-[#30262D]/16"
                  )}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-3 border-b border-[#30262D]/8 pb-4">
                      <div className="min-w-0">
                        {pkg.featured && (
                          <span className="mb-1 inline-flex items-center gap-1.5 text-sm font-medium text-[#513449]">
                            <span
                              aria-hidden="true"
                              className="size-1.5 rounded-full bg-[#C9A6A8]"
                            />
                            <span>Most popular</span>
                          </span>
                        )}
                        <h3 className="text-xl font-medium text-[#30262D]">
                          {pkg.title}
                        </h3>
                      </div>
                      <span className="shrink-0 text-lg font-medium text-[#30262D] tabular-nums">
                        {pkg.price}
                      </span>
                    </div>

                    <CardContent className="flex flex-col gap-4 px-0 pt-4 pb-6">
                      {pkg.period && (
                        <p className="text-sm font-medium text-[#79576D]">
                          {pkg.period}
                        </p>
                      )}
                      <ul className="flex flex-col gap-2.5 text-base text-[#79576D]">
                        {pkg.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2.5">
                            <Check className="mt-1 size-4 shrink-0 stroke-[1.5] text-[#79576D]" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </div>

                  <Button
                    type="button"
                    onClick={() => openInquiryDialog(pkg.title)}
                    variant={pkg.featured ? "default" : "outline"}
                    className={cn(
                      "h-11 w-full rounded-[8px] text-base font-medium shadow-none transition-colors duration-150 ease-[var(--t2-ease)]",
                      pkg.featured
                        ? "bg-[#513449] text-[#FCF9F7] hover:bg-[#79576D]"
                        : "border-[#30262D]/14 bg-[#FCF9F7] text-[#30262D] hover:bg-[#EFE4DF]"
                    )}
                  >
                    Inquire about {pkg.title}
                  </Button>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Setups / Spaces */}
        {data.spaces.length > 0 && (
          <section
            aria-label="Event setups"
            className="mt-20 flex flex-col gap-6"
          >
            <div className="flex flex-col gap-2">
              <h2 className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#30262D]">
                How we set the room
              </h2>
              <Separator className="mt-2 bg-[#513449]/8" />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {data.spaces.map((space) => (
                <Card
                  key={space.title}
                  className="gap-0 overflow-hidden rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-2 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0"
                >
                  {space.imageUrl && (
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-[8px] bg-[#EFE4DF]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={space.imageUrl}
                        alt={space.title}
                        loading="lazy"
                        className="block size-full object-cover"
                      />
                    </div>
                  )}
                  <div className="px-3 pt-4 pb-3">
                    <h3 className="text-lg font-medium text-[#30262D]">
                      {space.title}
                    </h3>
                    <p className="mt-1.5 text-base leading-[1.55] text-[#79576D]">
                      {space.text}
                    </p>
                  </div>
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
                <h2 className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#30262D]">
                  What guests say
                </h2>
                <div className="flex flex-col gap-4">
                  {data.testimonials.map((t, idx) => (
                    <Card
                      key={idx}
                      className="rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-5 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0"
                    >
                      <blockquote className="text-base leading-[1.6] text-[#30262D]">
                        &ldquo;{t.quote}&rdquo;
                      </blockquote>
                      <p className="mt-3 text-sm font-medium text-[#79576D]">
                        {t.name}
                      </p>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {data.faq.length > 0 && (
              <div className="flex flex-col gap-6 lg:col-span-6">
                <h2 className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#30262D]">
                  Frequently asked questions
                </h2>
                <Accordion
                  type="single"
                  collapsible
                  className="rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] px-6 shadow-[0_1px_2px_rgba(48,38,45,0.04)]"
                >
                  {data.faq.map((item, idx) => (
                    <AccordionItem
                      key={idx}
                      value={`faq-${idx}`}
                      className="border-[#30262D]/8"
                    >
                      <AccordionTrigger className="py-4 text-left text-base font-medium text-[#30262D] hover:no-underline">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="pb-4 text-base leading-[1.6] text-[#79576D]">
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
        <DialogContent className="max-w-lg rounded-[16px] border border-[#30262D]/10 bg-[#FCF9F7] p-0 text-[#30262D] shadow-[0_8px_24px_rgba(48,38,45,0.08)] ring-0 sm:max-w-lg">
          <DialogHeader className="border-b border-[#30262D]/8 bg-[#EFE4DF]/45 px-6 py-5 text-left">
            <DialogTitle className="text-xl font-medium text-[#30262D]">
              {submittedRef ? "Event inquiry sent" : "Plan your private event"}
            </DialogTitle>
            <DialogDescription className="text-base text-[#79576D]">
              {submittedRef
                ? "Our events coordinator replies within one day."
                : "Tell us about your occasion and preferred package"}
            </DialogDescription>
          </DialogHeader>

          {submittedRef ? (
            <div className="flex flex-col gap-5 p-6">
              <div className="flex items-start gap-3 rounded-[12px] border border-[#30262D]/8 bg-[#F7F0ED] p-4">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 stroke-[1.5] text-[#236b43]" />
                <div className="text-base">
                  <p className="font-medium text-[#30262D] tabular-nums">
                    Inquiry {submittedRef} received
                  </p>
                  <p className="mt-1 leading-[1.55] text-[#79576D]">
                    Thank you, {contactName}. Your request for{" "}
                    <span className="font-medium text-[#30262D]">
                      {selectedPackage}
                    </span>{" "}
                    ({guestCount} guests on {eventDate}) has been logged. We
                    will follow up at {contactEmail}.
                  </p>
                </div>
              </div>

              <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
                <Button
                  type="button"
                  onClick={() => setDialogOpen(false)}
                  className="h-10 rounded-[8px] bg-[#513449] px-5 text-base font-medium text-[#FCF9F7] shadow-none hover:bg-[#79576D]"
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
                  className="text-sm font-medium text-[#79576D]"
                >
                  Package
                </Label>
                <Select
                  value={selectedPackage}
                  onValueChange={setSelectedPackage}
                >
                  <SelectTrigger
                    id="event-package"
                    className="h-10 w-full rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-[12px] border border-[#30262D]/10 bg-[#FCF9F7] text-[#30262D] shadow-[0_8px_24px_rgba(48,38,45,0.08)]">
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
                    className="text-sm font-medium text-[#79576D]"
                  >
                    Preferred date
                  </Label>
                  <Input
                    id="event-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    required
                    className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] tabular-nums shadow-none md:text-base"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="event-guests"
                    className="text-sm font-medium text-[#79576D]"
                  >
                    Estimated guests
                  </Label>
                  <Input
                    id="event-guests"
                    type="number"
                    min={8}
                    max={90}
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    required
                    className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] tabular-nums shadow-none md:text-base"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="event-name"
                    className="text-sm font-medium text-[#79576D]"
                  >
                    Your name
                  </Label>
                  <Input
                    id="event-name"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full name"
                    required
                    className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none md:text-base"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="event-phone"
                    className="text-sm font-medium text-[#79576D]"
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
                    className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] tabular-nums shadow-none md:text-base"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="event-email"
                  className="text-sm font-medium text-[#79576D]"
                >
                  Email
                </Label>
                <Input
                  id="event-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="name@domain.com"
                  required
                  className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none md:text-base"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="event-notes"
                  className="text-sm font-medium text-[#79576D]"
                >
                  Event details & dietary notes
                </Label>
                <Textarea
                  id="event-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Occasion, seating preference, or dietary notes"
                  rows={3}
                  className="rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none md:text-base"
                />
              </div>

              <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] px-4 text-base font-medium text-[#30262D] shadow-none hover:bg-[#EFE4DF]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="h-10 rounded-[8px] bg-[#513449] px-5 text-base font-medium text-[#FCF9F7] shadow-none hover:bg-[#79576D]"
                >
                  Submit inquiry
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
