"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Check, CheckCircle2 } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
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

/**
 * Private events page: fabricated stats strip removed, horizontal hairline-divided
 * package rows with upfront prices, upright Fraunces quotes, no matching cards.
 */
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

      <Template2Motion>
        <main id="main-content" className="flex w-full flex-1 flex-col">
          {/* Private dining section (#3F1418 exclusive band) */}
          <section
            aria-label="Private dining room"
            data-t2-reveal
            className="w-full border-b border-[var(--t2-border-subtle)] bg-[var(--t2-private-bg)]"
          >
            <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 py-14 sm:px-8 sm:py-20 lg:grid-cols-12 lg:gap-14 lg:px-12">
              <div className="flex flex-col items-start lg:col-span-6">
                <h1 className="template2-display text-[clamp(2.5rem,5.5vw,4.25rem)] leading-[1.02] font-medium tracking-[-0.03em] text-[var(--t2-ink)]">
                  {data.room.heading}
                </h1>

                {data.subtitle && (
                  <p className="mt-5 max-w-lg text-lg leading-[1.5] text-[var(--t2-ink-soft)]">
                    {data.subtitle}
                  </p>
                )}

                {safeRoomHtml && (
                  <div
                    className="mt-4 flex max-w-lg flex-col gap-3 text-base leading-[1.6] text-[var(--t2-ink-soft)] [&_li]:ml-5 [&_li]:list-disc"
                    dangerouslySetInnerHTML={{ __html: safeRoomHtml }}
                  />
                )}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => openInquiryDialog()}
                  className="t2-btn-primary mt-8 min-h-12 rounded-[6px] px-7 py-3 text-[15px] font-medium shadow-none"
                >
                  Request a private event
                </Button>
              </div>

              {data.room.imageUrl && (
                <div className="lg:col-span-6">
                  <div className="overflow-hidden rounded-[6px] border border-[var(--t2-border-subtle)] bg-[var(--t2-bg)]">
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
              )}
            </div>
          </section>

          <div className="mx-auto w-full max-w-7xl px-6 pb-14 sm:px-8 sm:pb-20 lg:px-12">

          {/* Hairline-divided event package rows with upfront pricing */}
          {data.packages.length > 0 && (
            <section
              aria-label="Event packages"
              data-t2-reveal
              className="mt-20 border-t border-[var(--t2-border-subtle)] pt-14"
            >
              <h2 className="template2-display text-[clamp(2rem,3.6vw,2.875rem)] leading-[1.08] font-medium tracking-[-0.025em] text-[var(--t2-ink)]">
                Packages & pricing
              </h2>

              <div className="mt-8 flex flex-col">
                {data.packages.map((pkg) => (
                  <div
                    key={pkg.title}
                    className={cn(
                      "grid grid-cols-1 items-start gap-6 border-t border-[var(--t2-border-subtle)] py-8 last:border-b lg:grid-cols-12 lg:items-center",
                      pkg.featured && "bg-[var(--t2-surface-soft)] px-5 -mx-5 rounded-[6px]"
                    )}
                  >
                    <div className="lg:col-span-4">
                      <h3 className="template2-display text-2xl font-medium tracking-[-0.015em] text-[var(--t2-ink)]">
                        {pkg.title}
                      </h3>
                      {pkg.period && (
                        <p className="mt-1 text-sm text-[var(--t2-ink-secondary)]">
                          {pkg.period}
                        </p>
                      )}
                    </div>

                    <ul className="flex flex-col gap-2 text-sm text-[var(--t2-ink-secondary)] lg:col-span-4">
                      {pkg.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <Check className="mt-0.5 size-4 shrink-0 stroke-[1.5] text-[var(--t2-accent)]" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center justify-between gap-4 lg:col-span-4 lg:justify-end">
                      {pkg.price && (
                        <span className="template2-display text-2xl font-medium text-[var(--t2-ink)] tabular-nums">
                          {pkg.price}
                        </span>
                      )}
                      <Button
                        type="button"
                        onClick={() => openInquiryDialog(pkg.title)}
                        variant="outline"
                        className={cn(
                          "min-h-10 shrink-0 rounded-[6px] px-5 py-2 text-sm font-medium shadow-none",
                          pkg.featured ? "t2-btn-primary" : "t2-btn-outline"
                        )}
                      >
                        Inquire
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Unboxed room setups */}
          {data.spaces.length > 0 && (
            <section
              aria-label="Event setups"
              data-t2-reveal
              className="mt-20 border-t border-[var(--t2-border-subtle)] pt-14"
            >
              <h2 className="template2-display text-[clamp(2rem,3.6vw,2.875rem)] leading-[1.08] font-medium tracking-[-0.025em] text-[var(--t2-ink)]">
                Room setups
              </h2>

              <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.spaces.map((space, idx) => (
                  <div
                    key={space.title}
                    className={cn(
                      "flex flex-col gap-3",
                      idx === 0 && "md:col-span-2"
                    )}
                  >
                    {space.imageUrl && (
                      <div
                        className={cn(
                          "w-full overflow-hidden rounded-[6px] bg-[var(--t2-surface)]",
                          idx === 0 ? "aspect-[16/9]" : "aspect-[4/3]"
                        )}
                      >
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
                    <h3 className="template2-display text-xl font-medium text-[var(--t2-ink)]">
                      {space.title}
                    </h3>
                    <p className="max-w-lg text-sm leading-[1.6] text-[var(--t2-ink-secondary)]">
                      {space.text}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Guest quotes (upright, unboxed) & FAQ */}
          {(data.testimonials.length > 0 || data.faq.length > 0) && (
            <section
              data-t2-reveal
              className="mt-20 grid grid-cols-1 gap-12 border-t border-[var(--t2-border-subtle)] pt-14 lg:grid-cols-12"
            >
              {data.testimonials.length > 0 && (
                <div className="flex flex-col gap-6 lg:col-span-5">
                  <h2 className="template2-display text-[clamp(1.875rem,3vw,2.5rem)] leading-[1.08] font-medium tracking-[-0.02em] text-[var(--t2-ink)]">
                    Guest notes
                  </h2>
                  <div className="flex flex-col gap-8">
                    {data.testimonials.map((t, idx) => (
                      <div
                        key={idx}
                        className="border-l-2 border-[var(--t2-accent)] pl-5"
                      >
                        <blockquote className="template2-display text-xl leading-[1.4] font-normal text-[var(--t2-ink)]">
                          &ldquo;{t.quote}&rdquo;
                        </blockquote>
                        <p className="mt-2 text-sm font-medium text-[var(--t2-ink-secondary)]">
                          {t.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {data.faq.length > 0 && (
                <div className="flex flex-col gap-6 lg:col-span-7">
                  <h2 className="template2-display text-[clamp(1.875rem,3vw,2.5rem)] leading-[1.08] font-medium tracking-[-0.02em] text-[var(--t2-ink)]">
                    Common questions
                  </h2>
                  <Separator className="bg-[var(--t2-border-subtle)]" />
                  <Accordion type="single" collapsible className="w-full">
                    {data.faq.map((item, idx) => (
                      <AccordionItem
                        key={idx}
                        value={`faq-${idx}`}
                        className="border-[var(--t2-border-subtle)]"
                      >
                        <AccordionTrigger className="py-4 text-left text-base font-medium text-[var(--t2-ink)] hover:no-underline">
                          {item.question}
                        </AccordionTrigger>
                        <AccordionContent className="pb-4 text-sm leading-[1.65] text-[var(--t2-ink-secondary)]">
                          {item.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              )}
            </section>
          )}
          </div>
        </main>
      </Template2Motion>

      {/* Event Inquiry Form Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          overlayClassName="t2-dialog-overlay template2-portal"
          className="t2-dialog template2-portal max-w-lg rounded-[12px] border border-[var(--t2-border-subtle)] bg-[var(--t2-surface)] p-0 text-[var(--t2-ink)] ring-0 sm:max-w-lg"
        >
          <DialogHeader className="border-b border-[var(--t2-border-subtle)] bg-[var(--t2-surface-soft)] px-6 py-5 text-left">
            <DialogTitle className="template2-display text-2xl font-medium tracking-[-0.015em] text-[var(--t2-ink)]">
              {submittedRef ? "Event inquiry sent" : "Request a private event"}
            </DialogTitle>
            <DialogDescription className="text-sm text-[var(--t2-ink-secondary)]">
              {submittedRef
                ? "Our team replies within one day."
                : "Share your date, guests, and preferred package."}
            </DialogDescription>
          </DialogHeader>

          {submittedRef ? (
            <div className="t2-enter flex flex-col gap-5 p-6">
              <div className="flex items-start gap-3 rounded-[8px] border border-[var(--t2-border-subtle)] bg-[var(--t2-bg)] p-4">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 stroke-[1.5] text-[var(--t2-positive)]" />
                <div className="text-sm">
                  <p className="font-medium text-[var(--t2-ink)] tabular-nums">
                    Inquiry {submittedRef} received
                  </p>
                  <p className="mt-1 leading-[1.55] text-[var(--t2-ink-secondary)]">
                    Thank you, {contactName}. We logged{" "}
                    <span className="font-medium text-[var(--t2-ink)]">
                      {selectedPackage}
                    </span>{" "}
                    ({guestCount} guests on {eventDate}) and will reply to{" "}
                    {contactEmail}.
                  </p>
                </div>
              </div>

              <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  className="t2-btn-primary min-h-10 rounded-[6px] px-5 py-2 text-[15px] font-medium shadow-none"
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
                    className="min-h-10 w-full rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-bg)] text-base text-[var(--t2-ink)] shadow-none"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="template2-portal rounded-[10px] border border-[var(--t2-border)] bg-[var(--t2-surface)] text-[var(--t2-ink)] shadow-[var(--t2-shadow-floating)]">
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
                    className="min-h-10 rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-bg)] text-base text-[var(--t2-ink)] tabular-nums shadow-none md:text-base"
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
                    className="min-h-10 rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-bg)] text-base text-[var(--t2-ink)] shadow-none md:text-base"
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
                    className="min-h-10 rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-bg)] text-base text-[var(--t2-ink)] tabular-nums shadow-none md:text-base"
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
                  className="min-h-10 rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-bg)] text-base text-[var(--t2-ink)] shadow-none md:text-base"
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
                  Notes (optional)
                </Label>
                <Textarea
                  id="event-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Dietary needs or seating preference"
                  rows={3}
                  className="rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-bg)] text-base text-[var(--t2-ink)] shadow-none md:text-base"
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
                  variant="outline"
                  className="t2-btn-primary min-h-10 rounded-[6px] px-5 py-2 text-[15px] font-medium shadow-none"
                >
                  Send inquiry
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
