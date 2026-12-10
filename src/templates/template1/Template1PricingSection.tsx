"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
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

  const formatPlanPrice = (plan: Template1PricingPlan) =>
    typeof plan.price === "number"
      ? formatMoney({ amountMinor: plan.price, currency })
      : "Custom";

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {plans.map((plan, idx) => (
          <Card
            key={idx}
            className={cn(
              "flex flex-col rounded-2xl bg-white shadow-none ring-0",
              plan.featured
                ? "border-2 border-[#4b6a88]"
                : "border border-neutral-200"
            )}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle
                  style={{ fontFamily: "var(--font-template1-serif)" }}
                  className="text-2xl font-medium text-neutral-900"
                >
                  {plan.title}
                </CardTitle>
                {plan.featured && (
                  <Badge className="bg-[#4b6a88] text-[10px] tracking-[0.12em] text-white uppercase">
                    Popular
                  </Badge>
                )}
              </div>
              <div className="pt-2">
                <span
                  style={{ fontFamily: "var(--font-template1-serif)" }}
                  className="text-4xl font-semibold text-neutral-900"
                >
                  {formatPlanPrice(plan)}
                </span>
                {plan.period && (
                  <span className="ml-2 text-xs text-neutral-500">
                    {plan.period}
                  </span>
                )}
              </div>
            </CardHeader>

            <CardContent className="flex flex-1 flex-col gap-6 pt-0">
              <ul className="flex flex-col gap-2 text-sm text-neutral-600">
                {(plan.features ?? "")
                  .split("\n")
                  .filter(Boolean)
                  .map((line, lineIdx) => (
                    <li key={lineIdx} className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-[#4b6a88]" />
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
                    "mt-auto rounded-full text-xs tracking-[0.14em] uppercase",
                    plan.featured &&
                      "bg-[#4b6a88] text-white hover:bg-[#3f5973]"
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
        <DialogContent className="rounded-2xl border border-neutral-200 bg-white p-6 text-neutral-900 sm:max-w-lg">
          <DialogHeader className="text-left">
            <span className="text-[11px] font-medium tracking-[0.16em] text-neutral-500 uppercase">
              Private Events Inquiry
            </span>
            <DialogTitle
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="text-3xl font-normal tracking-[-0.01em] text-neutral-900"
            >
              {submittedInquiry
                ? "Inquiry Received"
                : `Inquire About ${draft.packageTitle}`}
            </DialogTitle>
            <DialogDescription className="text-sm text-neutral-600">
              {submittedInquiry
                ? "Thank you for reaching out to Casa Demo."
                : "Share a few details about your gathering and our events coordinator will follow up with availability and a tailored proposal."}
            </DialogDescription>
          </DialogHeader>

          {submittedInquiry ? (
            <div className="mt-2 flex flex-col gap-5">
              <div className="flex items-start gap-3 rounded-xl border border-[#8bb1d4]/50 bg-[#8bb1d4]/15 p-4">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#3f5973]" />
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium text-neutral-900">
                    Our representative will contact you shortly.
                  </p>
                  <p className="text-xs leading-relaxed text-neutral-600">
                    We have received your request for{" "}
                    <span className="font-medium text-neutral-900">
                      {submittedInquiry.packageTitle}
                    </span>{" "}
                    and will reach out to{" "}
                    <span className="font-medium text-neutral-900">
                      {submittedInquiry.email}
                    </span>{" "}
                    within one business day.
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-4 rounded-xl border border-neutral-200 p-4 text-xs">
                <div>
                  <dt className="text-neutral-500 uppercase">Package</dt>
                  <dd className="mt-0.5 font-medium text-neutral-900">
                    {submittedInquiry.packageTitle}
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500 uppercase">Guests</dt>
                  <dd className="mt-0.5 font-medium text-neutral-900">
                    {submittedInquiry.guests} guests
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500 uppercase">Preferred Date</dt>
                  <dd className="mt-0.5 font-medium text-neutral-900">
                    {submittedInquiry.date}
                  </dd>
                </div>
                <div>
                  <dt className="text-neutral-500 uppercase">Contact</dt>
                  <dd className="mt-0.5 font-medium text-neutral-900">
                    {submittedInquiry.name}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  type="button"
                  onClick={() => handleOpenChange(false)}
                  className="h-10 flex-1 rounded-full bg-[#4b6a88] text-xs font-medium tracking-[0.14em] text-white uppercase hover:bg-[#3f5973]"
                >
                  Done
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSubmittedInquiry(null)}
                  className="h-10 rounded-full border-neutral-300 text-xs font-medium tracking-[0.14em] uppercase"
                >
                  Send Another
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="event-package">Selected Package</Label>
                <Select
                  value={draft.packageTitle}
                  onValueChange={(value) =>
                    setDraft((prev) => ({ ...prev, packageTitle: value }))
                  }
                >
                  <SelectTrigger
                    id="event-package"
                    className="h-10 w-full rounded-lg border-neutral-300"
                  >
                    <SelectValue placeholder="Choose package" />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map((plan, idx) => {
                      const title = plan.title ?? `Package ${idx + 1}`;
                      return (
                        <SelectItem key={title} value={title}>
                          {title} ({formatPlanPrice(plan)}
                          {plan.period ? ` ${plan.period}` : ""})
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="event-date">Preferred Date</Label>
                  <Input
                    id="event-date"
                    type="date"
                    required
                    value={draft.date}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="h-10 rounded-lg border-neutral-300"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="event-guests">Estimated Guests</Label>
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
                    className="h-10 rounded-lg border-neutral-300"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="event-name">Full Name</Label>
                <Input
                  id="event-name"
                  type="text"
                  required
                  placeholder="Ana Silva"
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="h-10 rounded-lg border-neutral-300"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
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
                    className="h-10 rounded-lg border-neutral-300"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="event-phone">Phone</Label>
                  <Input
                    id="event-phone"
                    type="tel"
                    required
                    placeholder="+351912345678"
                    value={draft.phone}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="h-10 rounded-lg border-neutral-300"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="event-notes">Event Details (Optional)</Label>
                <Textarea
                  id="event-notes"
                  rows={3}
                  placeholder="Celebration details, dietary requirements, preferred wine pairing, or setup requests..."
                  value={draft.notes}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  className="rounded-lg border-neutral-300"
                />
              </div>

              <Template1ReserveButton
                type="submit"
                label="Submit Inquiry"
                className="mt-1 h-11 w-full text-xs tracking-[0.16em]"
              />
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
