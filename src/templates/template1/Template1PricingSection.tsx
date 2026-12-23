"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/shared/umarella-helpers";
import { Template1ReserveButton } from "./Template1ReserveButton";

export interface Template1PricingPlan {
  title?: string;
  price?: number | null;
  period?: string;
  features?: string;
  buttonLabel?: string;
  buttonHref?: string;
  featured?: boolean;
}

interface Template1PricingSectionProps {
  plans: Template1PricingPlan[];
  currency: string;
  showPrices?: boolean;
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

export function Template1PricingSection({
  plans,
  currency,
  showPrices = true,
}: Template1PricingSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [submittedInquiry, setSubmittedInquiry] =
    useState<EventInquiryDraft | null>(null);
  const [draft, setDraft] = useState<EventInquiryDraft>({
    packageTitle: plans[0]?.title ?? "Private Event",
    date: "2026-12-18",
    guests: "20",
    name: "",
    email: "",
    phone: "",
    notes: "",
  });

  const handleSelectPlan = (plan: Template1PricingPlan) => {
    setSubmittedInquiry(null);
    setDraft((prev) => ({
      ...prev,
      packageTitle: plan.title ?? "Private Event",
    }));
    setIsOpen(true);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setIsOpen(nextOpen);
    if (!nextOpen) {
      setSubmittedInquiry(null);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittedInquiry(draft);
  };

  const formatPlanPrice = (plan: Template1PricingPlan) => {
    if (!showPrices) return "";
    return typeof plan.price === "number"
      ? formatMoney({ amountMinor: plan.price, currency }, "en-GB", showPrices)
      : "Custom";
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
        {plans.map((plan, idx) => (
          <Card
            key={idx}
            className={cn(
              "group relative flex flex-col overflow-hidden rounded-[2rem] shadow-none ring-0 transition-[transform,border-color,box-shadow] duration-300 ease-[var(--ease-out)] hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
              plan.featured
                ? "border border-white/10 bg-[#111418] text-[#f5f2ec] hover:shadow-[0_28px_70px_-30px_rgba(17,20,24,0.5)]"
                : "border border-neutral-900/10 bg-[#f8f6f2] text-neutral-950 hover:border-neutral-900/25 hover:shadow-[0_22px_55px_-30px_rgba(17,20,24,0.2)]"
            )}
          >
            {plan.featured && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(65%_65%_at_50%_0%,rgba(139,177,212,0.22),transparent_65%)]"
              />
            )}

            <CardHeader className="relative px-7 pt-8 pb-5 sm:px-8">
              <div className="flex items-center justify-between gap-2">
                <CardTitle
                  style={{ fontFamily: "var(--font-template1-serif)" }}
                  className={cn(
                    "text-3xl font-normal tracking-[-0.015em]",
                    plan.featured ? "text-white" : "text-neutral-950"
                  )}
                >
                  {plan.title}
                </CardTitle>
                {plan.featured && (
                  <span className="text-xs font-medium text-[#8bb1d4]">
                    Most requested
                  </span>
                )}
              </div>
              {showPrices && (
                <div className="pt-3">
                  <span
                    style={{ fontFamily: "var(--font-template1-serif)" }}
                    className={cn(
                      "text-5xl font-normal tabular-nums tracking-[-0.02em]",
                      plan.featured ? "text-white" : "text-neutral-950"
                    )}
                  >
                    {formatPlanPrice(plan)}
                  </span>
                  {plan.period && (
                    <span
                      className={cn(
                        "ml-2.5 text-xs",
                        plan.featured ? "text-[#f5f2ec]/65" : "text-neutral-500"
                      )}
                    >
                      {plan.period}
                    </span>
                  )}
                </div>
              )}
            </CardHeader>

            <CardContent className="relative flex flex-1 flex-col gap-7 px-7 pt-1 pb-8 sm:px-8">
              <ul
                className={cn(
                  "flex flex-col gap-3 text-sm sm:text-[15px]",
                  plan.featured ? "text-[#f5f2ec]/80" : "text-neutral-600"
                )}
              >
                {(plan.features ?? "")
                  .split("\n")
                  .filter(Boolean)
                  .map((line, lineIdx) => (
                    <li key={lineIdx} className="flex items-center gap-3">
                      <span
                        className={cn(
                          "size-1.5 shrink-0 rounded-full transition-transform duration-200 group-hover:scale-125",
                          plan.featured ? "bg-[#8bb1d4]" : "bg-[#3f5973]"
                        )}
                      />
                      <span>{line}</span>
                    </li>
                  ))}
              </ul>

              {plan.buttonLabel && (
                <Button
                  type="button"
                  variant={plan.featured ? "default" : "outline"}
                  onClick={() => handleSelectPlan(plan)}
                  className={cn(
                    "mt-auto h-11 rounded-full text-sm font-medium shadow-none transition-colors duration-200",
                    plan.featured
                      ? "border-0 bg-[#8bb1d4] text-[#111418] hover:bg-white hover:text-[#111418]"
                      : "border-neutral-900/20 bg-white text-neutral-950 hover:border-neutral-950 hover:bg-[#14171a] hover:text-white"
                  )}
                >
                  {plan.buttonLabel}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="rounded-[2rem] border border-neutral-900/10 bg-[#f8f6f2] p-6 text-neutral-900 sm:max-w-lg sm:p-8">
          <DialogHeader className="text-left">
            <span className="text-sm font-medium text-[#3f5973]">
              Private events
            </span>
            <DialogTitle
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="text-3xl font-normal tracking-[-0.02em] text-neutral-950 sm:text-4xl"
            >
              {submittedInquiry
                ? "Inquiry received"
                : `Inquire about ${draft.packageTitle}`}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-neutral-600">
              {submittedInquiry
                ? "Your inquiry is with our events team."
                : "Share your preferred date and party size and our events coordinator will reply with room availability and a menu proposal."}
            </DialogDescription>
          </DialogHeader>

          {submittedInquiry ? (
            <div className="mt-2 flex flex-col gap-5">
              <div className="flex items-start gap-3 rounded-2xl border border-[#8bb1d4]/50 bg-white p-4">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 stroke-[1.6] text-[#3f5973]" />
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium text-neutral-950">
                    We have received your request
                  </p>
                  <p className="text-xs leading-relaxed text-neutral-600">
                    Our events team will write to{" "}
                    <span className="font-medium text-neutral-950">
                      {submittedInquiry.email}
                    </span>{" "}
                    within one business day regarding{" "}
                    <span className="font-medium text-neutral-950">
                      {submittedInquiry.packageTitle}
                    </span>
                    .
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-neutral-900/8 bg-white p-4 text-xs">
                <div>
                  <dt className="text-neutral-500">Package</dt>
                  <dd className="mt-1 font-medium text-neutral-950">
                    {submittedInquiry.packageTitle}
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Guests</dt>
                  <dd className="mt-1 font-medium tabular-nums text-neutral-950">
                    {submittedInquiry.guests} guests
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Preferred date</dt>
                  <dd className="mt-1 font-medium tabular-nums text-neutral-950">
                    {submittedInquiry.date}
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Contact</dt>
                  <dd className="mt-1 font-medium text-neutral-950">
                    {submittedInquiry.name}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Button
                  type="button"
                  onClick={() => handleOpenChange(false)}
                  className="h-11 flex-1 rounded-full bg-[#14171a] text-sm font-medium text-white hover:bg-[#3f5973]"
                >
                  Done
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSubmittedInquiry(null)}
                  className="h-11 rounded-full border-neutral-900/20 bg-white text-sm font-medium text-neutral-950 hover:bg-neutral-100"
                >
                  Send another
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="event-package">Selected package</Label>
                <Select
                  value={draft.packageTitle}
                  onValueChange={(value) =>
                    setDraft((prev) => ({ ...prev, packageTitle: value }))
                  }
                >
                  <SelectTrigger
                    id="event-package"
                    className="h-11 w-full rounded-xl border-neutral-900/15 bg-white"
                  >
                    <SelectValue placeholder="Choose package" />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map((plan, idx) => {
                      const title = plan.title ?? `Package ${idx + 1}`;
                      const priceText = formatPlanPrice(plan);
                      return (
                        <SelectItem key={title} value={title}>
                          {priceText
                            ? `${title} (${priceText}${plan.period ? ` ${plan.period}` : ""})`
                            : title}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="event-date">Preferred date</Label>
                  <Input
                    id="event-date"
                    type="date"
                    required
                    value={draft.date}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="h-11 rounded-xl border-neutral-900/15 bg-white tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="event-guests">Estimated guests</Label>
                  <Input
                    id="event-guests"
                    type="number"
                    min={1}
                    max={90}
                    required
                    value={draft.guests}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, guests: e.target.value }))
                    }
                    className="h-11 rounded-xl border-neutral-900/15 bg-white tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="event-name">Full name</Label>
                <Input
                  id="event-name"
                  type="text"
                  required
                  placeholder="Ana Silva"
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="h-11 rounded-xl border-neutral-900/15 bg-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="event-email">Email</Label>
                  <Input
                    id="event-email"
                    type="email"
                    required
                    placeholder="ana@example.com"
                    value={draft.email}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="h-11 rounded-xl border-neutral-900/15 bg-white"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="event-phone">Phone</Label>
                  <Input
                    id="event-phone"
                    type="tel"
                    required
                    placeholder="+351 912 345 678"
                    value={draft.phone}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="h-11 rounded-xl border-neutral-900/15 bg-white tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="event-notes">Notes (optional)</Label>
                <Textarea
                  id="event-notes"
                  rows={3}
                  placeholder="Dietary requirements, wine pairing, or room setup"
                  value={draft.notes}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  className="rounded-xl border-neutral-900/15 bg-white"
                />
              </div>

              <Template1ReserveButton
                type="submit"
                label="Submit inquiry"
                className="mt-1 h-12 w-full text-[15px]"
              />
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
