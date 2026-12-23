"use client";

import { useMemo, useState, type FormEvent } from "react";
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
import { Template2DatePicker } from "./Template2DatePicker";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2Motion } from "./Template2Motion";
import { Template2PageBanner } from "./Template2PageBanner";
import {
  validateEmail,
  validateGuestCount,
  validateName,
  validatePhone,
} from "./validation";

function defaultEventDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  return date.toISOString().slice(0, 10);
}

interface Template2EventsPageProps {
  data: Template2EventsPageData;
}

export function Template2EventsPage({ data }: Template2EventsPageProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(
    data.packages[1]?.title ?? data.packages[0]?.title ?? "Private dinner"
  );
  const [eventDate, setEventDate] = useState(defaultEventDate);
  const [guestCount, setGuestCount] = useState("24");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [touched, setTouched] = useState<{
    guests?: boolean;
    name?: boolean;
    phone?: boolean;
    email?: boolean;
  }>({});

  const fieldErrors = useMemo(
    () => ({
      guests: validateGuestCount(guestCount, 8, 90),
      name: validateName(contactName),
      phone: validatePhone(contactPhone),
      email: validateEmail(contactEmail),
    }),
    [guestCount, contactName, contactPhone, contactEmail]
  );

  const openInquiryDialog = (packageTitle?: string) => {
    if (packageTitle) {
      setSelectedPackage(packageTitle);
    }
    setTouched({});
    setSubmittedRef(null);
    setDialogOpen(true);
  };

  const handleInquirySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ guests: true, name: true, phone: true, email: true });
    if (
      fieldErrors.guests ||
      fieldErrors.name ||
      fieldErrors.phone ||
      fieldErrors.email
    ) {
      return;
    }
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    setSubmittedRef(`EVT-${randomCode}`);
  };

  const safeRoomHtml = sanitizeRichHtml(data.room.bodyHtml);

  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--t2-bg)] text-[var(--t2-ink)]">
      <Template2Header data={data.chrome} />

      <Template2PageBanner
        title={data.title}
        homeHref={data.chrome.homeHref}
      />

      <Template2Motion>
        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-8 sm:py-16 lg:px-12"
        >
          {/* Split intro */}
          <section
            aria-label="The room"
            data-t2-reveal
            className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12"
          >
            <div className="flex flex-col items-start lg:col-span-6">
              {data.announcement && (
                <p className="mb-4 text-sm font-medium text-[var(--t2-ink-secondary)]">
                  {data.announcement}
                </p>
              )}

              <h2 className="template2-display text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.1] font-normal tracking-[-0.025em] text-[var(--t2-ink)]">
                {data.room.heading}
              </h2>

              {data.subtitle && (
                <p className="mt-4 text-lg leading-[1.5] font-medium text-[var(--t2-ink)]">
                  {data.subtitle}
                </p>
              )}

              {safeRoomHtml && (
                <div
                  className="mt-4 flex flex-col gap-3 text-base leading-[1.68] text-[var(--t2-ink-secondary)] sm:text-[17px] [&_li]:ml-5 [&_li]:list-disc"
                  dangerouslySetInnerHTML={{ __html: safeRoomHtml }}
                />
              )}

              <div className="mt-8">
                <Button
                  type="button"
                  onClick={() => openInquiryDialog()}
                  className="t2-btn-primary min-h-11 rounded-[8px] border-0 px-5 py-2.5 text-[15px] font-medium shadow-none"
                >
                  <Calendar className="mr-2 size-4 stroke-[1.5]" />
                  <span>Request an event</span>
                </Button>
              </div>
            </div>

            {data.room.imageUrl && (
              <div className="lg:col-span-6">
                <div className="t2-card-elevated rounded-[16px] p-2">
                  <div className="overflow-hidden rounded-[8px] bg-[var(--t2-raised)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={data.room.imageUrl}
                      alt={data.room.imageAlt}
                      fetchPriority="high"
                      decoding="async"
                      className="block aspect-[4/3] w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Stats strip */}
          {data.stats.length > 0 && (
            <dl
              data-t2-reveal
              className="t2-card mt-16 grid grid-cols-1 gap-6 rounded-[16px] p-8 sm:grid-cols-3"
            >
              {data.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col items-center text-center"
                >
                  <dd className="template2-display text-4xl font-normal text-[var(--t2-ink)] tabular-nums sm:text-5xl">
                    {stat.value}
                  </dd>
                  <dt className="mt-2 text-sm font-normal text-[var(--t2-ink-secondary)]">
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
              data-t2-reveal
              className="mt-20 flex flex-col gap-6"
            >
              <div className="flex flex-col gap-2">
                <h2 className="template2-display text-[clamp(1.875rem,3vw,2.375rem)] leading-[1.12] font-normal tracking-[-0.02em] text-[var(--t2-ink)]">
                  Choose your evening
                </h2>
                <p className="text-base text-[var(--t2-ink-secondary)]">
                  Select a package to open the event inquiry form
                </p>
                <Separator className="mt-2 bg-[var(--t2-border-subtle)]" />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {data.packages.map((pkg) => (
                  <Card
                    key={pkg.title}
                    className={cn(
                      "flex flex-col justify-between gap-0 rounded-[16px] bg-[var(--t2-surface)] p-6 shadow-[var(--t2-shadow-resting),var(--t2-specular)] ring-0 transition-colors duration-150 ease-[var(--t2-ease)]",
                      pkg.featured
                        ? "border border-[var(--t2-accent-line)]"
                        : "t2-card-interactive border border-[var(--t2-border-subtle)]"
                    )}
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-3 border-b border-[var(--t2-border-subtle)] pb-4">
                        <div className="min-w-0">
                          {pkg.featured && (
                            <span className="mb-1 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--t2-primary)]">
                              <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-[var(--t2-accent-line)]"
                              />
                              <span>Most popular</span>
                            </span>
                          )}
                          <h3 className="text-xl font-medium text-[var(--t2-ink)]">
                            {pkg.title}
                          </h3>
                        </div>
                        <span className="shrink-0 text-lg font-medium text-[var(--t2-ink)] tabular-nums">
                          {pkg.price}
                        </span>
                      </div>

                      <CardContent className="flex flex-col gap-4 px-0 pt-4 pb-6">
                        {pkg.period && (
                          <p className="text-sm font-medium text-[var(--t2-ink-secondary)]">
                            {pkg.period}
                          </p>
                        )}
                        <ul className="flex flex-col gap-2.5 text-[15px] text-[var(--t2-ink-secondary)]">
                          {pkg.features.map((feature) => (
                            <li key={feature} className="flex items-start gap-2.5">
                              <Check className="mt-1 size-4 shrink-0 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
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
                        "min-h-11 w-full rounded-[8px] py-2.5 text-[15px] font-medium shadow-none",
                        pkg.featured
                          ? "t2-btn-primary border-0"
                          : "t2-btn-outline"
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
              data-t2-reveal
              className="mt-20 flex flex-col gap-6"
            >
              <div className="flex flex-col gap-2">
                <h2 className="template2-display text-[clamp(1.875rem,3vw,2.375rem)] leading-[1.12] font-normal tracking-[-0.02em] text-[var(--t2-ink)]">
                  How we set the room
                </h2>
                <Separator className="mt-2 bg-[var(--t2-border-subtle)]" />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {data.spaces.map((space) => (
                  <Card
                    key={space.title}
                    className="t2-card gap-0 overflow-hidden rounded-[16px] p-2 ring-0"
                  >
                    {space.imageUrl && (
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-[8px] bg-[var(--t2-raised)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={space.imageUrl}
                          alt={space.title}
                          loading="lazy"
                          decoding="async"
                          className="block size-full object-cover"
                        />
                      </div>
                    )}
                    <div className="px-3 pt-4 pb-3">
                      <h3 className="text-lg font-medium text-[var(--t2-ink)]">
                        {space.title}
                      </h3>
                      <p className="mt-1.5 text-[15px] leading-[1.58] text-[var(--t2-ink-secondary)]">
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
            <section
              data-t2-reveal
              className="mt-20 grid grid-cols-1 gap-12 lg:grid-cols-12"
            >
              {data.testimonials.length > 0 && (
                <div className="flex flex-col gap-6 lg:col-span-6">
                  <h2 className="template2-display text-[clamp(1.875rem,3vw,2.375rem)] leading-[1.12] font-normal tracking-[-0.02em] text-[var(--t2-ink)]">
                    What guests say
                  </h2>
                  <div className="flex flex-col gap-4">
                    {data.testimonials.map((t, idx) => (
                      <Card
                        key={idx}
                        className="t2-card rounded-[16px] p-5 ring-0"
                      >
                        <blockquote className="template2-display text-xl leading-[1.45] italic text-[var(--t2-ink)]">
                          &ldquo;{t.quote}&rdquo;
                        </blockquote>
                        <p className="mt-3 text-sm font-medium text-[var(--t2-ink-secondary)]">
                          {t.name}
                        </p>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {data.faq.length > 0 && (
                <div className="flex flex-col gap-6 lg:col-span-6">
                  <h2 className="template2-display text-[clamp(1.875rem,3vw,2.375rem)] leading-[1.12] font-normal tracking-[-0.02em] text-[var(--t2-ink)]">
                    Frequently asked questions
                  </h2>
                  <Accordion
                    type="single"
                    collapsible
                    className="t2-card rounded-[16px] px-6"
                  >
                    {data.faq.map((item, idx) => (
                      <AccordionItem
                        key={idx}
                        value={`faq-${idx}`}
                        className="border-[var(--t2-border-subtle)]"
                      >
                        <AccordionTrigger className="py-4 text-left text-base font-medium text-[var(--t2-ink)] hover:no-underline">
                          {item.question}
                        </AccordionTrigger>
                        <AccordionContent className="pb-4 text-base leading-[1.6] text-[var(--t2-ink-secondary)]">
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
      </Template2Motion>

      {/* Event Inquiry Form Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          overlayClassName="t2-dialog-overlay template2-portal"
          className="t2-dialog template2-portal max-w-lg rounded-[16px] border border-[var(--t2-border-subtle)] bg-[var(--t2-surface)] p-0 text-[var(--t2-ink)] ring-0 sm:max-w-lg"
        >
          <DialogHeader className="border-b border-[var(--t2-border-subtle)] bg-[var(--t2-surface-soft)] px-6 py-5 text-left">
            <DialogTitle className="template2-display text-2xl font-normal tracking-[-0.015em] text-[var(--t2-ink)]">
              {submittedRef ? "Event inquiry sent" : "Plan your private event"}
            </DialogTitle>
            <DialogDescription className="text-base text-[var(--t2-ink-secondary)]">
              {submittedRef
                ? "Our events coordinator replies within one day."
                : "Tell us about your occasion and preferred package"}
            </DialogDescription>
          </DialogHeader>

          {submittedRef ? (
            <div className="t2-enter flex flex-col gap-5 p-6">
              <div className="flex items-start gap-3 rounded-[12px] border border-[var(--t2-border-subtle)] bg-[var(--t2-bg)] p-4">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 stroke-[1.5] text-[var(--t2-positive)]" />
                <div className="text-base">
                  <p className="font-medium text-[var(--t2-ink)] tabular-nums">
                    Inquiry {submittedRef} received
                  </p>
                  <p className="mt-1 leading-[1.55] text-[var(--t2-ink-secondary)]">
                    Thank you, {contactName}. Your request for{" "}
                    <span className="font-medium text-[var(--t2-ink)]">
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
                  className="t2-btn-primary min-h-10 rounded-[8px] border-0 px-5 py-2 text-[15px] font-medium shadow-none"
                >
                  Done
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <form
              onSubmit={handleInquirySubmit}
              noValidate
              className="flex flex-col gap-4 p-6"
            >
              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="event-package"
                  className="text-sm font-medium text-[var(--t2-ink-secondary)]"
                >
                  Package
                </Label>
                <Select
                  value={selectedPackage}
                  onValueChange={setSelectedPackage}
                >
                  <SelectTrigger
                    id="event-package"
                    className="min-h-10 w-full rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-surface)] text-base text-[var(--t2-ink)] shadow-none"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="template2-portal rounded-[12px] border border-[var(--t2-border)] bg-[var(--t2-surface)] text-[var(--t2-ink)] shadow-[var(--t2-shadow-floating)]">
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
                    className="text-sm font-medium text-[var(--t2-ink-secondary)]"
                  >
                    Preferred date
                  </Label>
                  <Template2DatePicker
                    id="event-date"
                    value={eventDate}
                    onChange={setEventDate}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="event-guests"
                    className="text-sm font-medium text-[var(--t2-ink-secondary)]"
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
                    onBlur={() =>
                      setTouched((prev) => ({ ...prev, guests: true }))
                    }
                    aria-invalid={Boolean(touched.guests && fieldErrors.guests)}
                    aria-describedby={
                      touched.guests && fieldErrors.guests
                        ? "event-guests-error"
                        : undefined
                    }
                    required
                    className="min-h-10 rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-surface)] text-base text-[var(--t2-ink)] tabular-nums shadow-none md:text-base"
                  />
                  {touched.guests && fieldErrors.guests && (
                    <p
                      id="event-guests-error"
                      role="alert"
                      className="t2-field-error text-xs text-[var(--t2-negative)]"
                    >
                      {fieldErrors.guests}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="event-name"
                    className="text-sm font-medium text-[var(--t2-ink-secondary)]"
                  >
                    Your name
                  </Label>
                  <Input
                    id="event-name"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    onBlur={() =>
                      setTouched((prev) => ({ ...prev, name: true }))
                    }
                    placeholder="Full name"
                    aria-invalid={Boolean(touched.name && fieldErrors.name)}
                    aria-describedby={
                      touched.name && fieldErrors.name
                        ? "event-name-error"
                        : undefined
                    }
                    required
                    className="min-h-10 rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-surface)] text-base text-[var(--t2-ink)] shadow-none md:text-base"
                  />
                  {touched.name && fieldErrors.name && (
                    <p
                      id="event-name-error"
                      role="alert"
                      className="t2-field-error text-xs text-[var(--t2-negative)]"
                    >
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="event-phone"
                    className="text-sm font-medium text-[var(--t2-ink-secondary)]"
                  >
                    Phone
                  </Label>
                  <Input
                    id="event-phone"
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    onBlur={() =>
                      setTouched((prev) => ({ ...prev, phone: true }))
                    }
                    placeholder="+351 912 345 678"
                    aria-invalid={Boolean(touched.phone && fieldErrors.phone)}
                    aria-describedby={
                      touched.phone && fieldErrors.phone
                        ? "event-phone-error"
                        : undefined
                    }
                    required
                    className="min-h-10 rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-surface)] text-base text-[var(--t2-ink)] tabular-nums shadow-none md:text-base"
                  />
                  {touched.phone && fieldErrors.phone && (
                    <p
                      id="event-phone-error"
                      role="alert"
                      className="t2-field-error text-xs text-[var(--t2-negative)]"
                    >
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="event-email"
                  className="text-sm font-medium text-[var(--t2-ink-secondary)]"
                >
                  Email
                </Label>
                <Input
                  id="event-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, email: true }))
                  }
                  placeholder="name@domain.com"
                  aria-invalid={Boolean(touched.email && fieldErrors.email)}
                  aria-describedby={
                    touched.email && fieldErrors.email
                      ? "event-email-error"
                      : undefined
                  }
                  required
                  className="min-h-10 rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-surface)] text-base text-[var(--t2-ink)] shadow-none md:text-base"
                />
                {touched.email && fieldErrors.email && (
                  <p
                    id="event-email-error"
                    role="alert"
                    className="t2-field-error text-xs text-[var(--t2-negative)]"
                  >
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="event-notes"
                  className="text-sm font-medium text-[var(--t2-ink-secondary)]"
                >
                  Event details & dietary notes
                </Label>
                <Textarea
                  id="event-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Occasion, seating preference, or dietary notes"
                  rows={3}
                  className="rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-surface)] text-base text-[var(--t2-ink)] shadow-none md:text-base"
                />
              </div>

              <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  className="t2-btn-outline min-h-10 rounded-[8px] px-4 py-2 text-[15px] font-medium shadow-none"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="t2-btn-primary min-h-10 rounded-[8px] border-0 px-5 py-2 text-[15px] font-medium shadow-none"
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
