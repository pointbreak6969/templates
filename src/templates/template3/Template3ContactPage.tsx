"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Users,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { formatBranchHours, getMainBranch } from "@/shared/umarella-helpers";
import type { UmarellaBranch, UmarellaRestaurant } from "@/shared/umarella-types";
import { TEMPLATE3_BASE_PATH, type Template3ChromeData } from "./data";
import { Template3Footer } from "./Template3Footer";
import { Template3Header } from "./Template3Header";
import { Template3PageBanner } from "./Template3PageBanner";

interface Template3ContactPageProps {
  chrome: Template3ChromeData;
  restaurant: UmarellaRestaurant;
  whatsapp: { phone: string; message?: string } | null;
  faq: { title: string; items: { question: string; answer: string }[] } | null;
}

interface ContactFormDraft {
  message: string;
  name: string;
  email: string;
  subject: string;
}

const FALLBACK_LOCATION = { latitude: 38.7103, longitude: -9.1369 };

function getEmbedUrl(branch: UmarellaBranch): string {
  if (branch.mapEmbedUrl) return branch.mapEmbedUrl;
  const { latitude, longitude } = branch.location ?? FALLBACK_LOCATION;
  return `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${latitude},${longitude}!6i15`;
}

export function Template3ContactPage({
  chrome,
  restaurant,
  whatsapp,
  faq,
}: Template3ContactPageProps) {
  const visibleBranches = restaurant.branches.filter((b) => b.onWebsite);
  const mappableBranches = visibleBranches.filter(
    (b) => b.mapEmbedUrl || b.location
  );
  const mainBranch = getMainBranch(restaurant);
  const mainHours = formatBranchHours(mainBranch);

  const whatsappUrl = whatsapp
    ? `https://wa.me/${whatsapp.phone.replace(/[^\d]/g, "")}${
        whatsapp.message
          ? `?text=${encodeURIComponent(whatsapp.message)}`
          : ""
      }`
    : null;

  const [submitted, setSubmitted] = useState<ContactFormDraft | null>(null);
  const [draft, setDraft] = useState<ContactFormDraft>({
    message: "",
    name: "",
    email: "",
    subject: "",
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(draft);
  };

  const bannerImage =
    restaurant.images[0]?.url ?? restaurant.coverUrl ?? "";

  return (
    <div id="top" className="min-h-screen bg-[#F4EBDD] text-[#183D32]">
      <Template3Header data={chrome} />

      <Template3PageBanner
        eyebrow={`${restaurant.name} · ${visibleBranches.length} locations`}
        title="Contact Us"
        subtitle="Find our dining rooms and market stall, send us a message, or browse common questions before your visit."
        imageUrl={bannerImage}
      />

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-20 px-6 py-16 sm:px-10 sm:py-24 lg:px-12">
        {/* Interactive Map Tabs */}
        {mappableBranches.length > 0 && (
          <section aria-labelledby="t3-contact-map-heading">
            <div className="mb-6 flex flex-col items-baseline justify-between gap-2 border-b border-[#183D32]/12 pb-4 sm:flex-row">
              <h2
                id="t3-contact-map-heading"
                style={{ fontFamily: "var(--font-template3-serif)" }}
                className="text-3xl font-medium text-[#183D32] sm:text-4xl"
              >
                Find us
              </h2>
              <span className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                Interactive map
              </span>
            </div>

            <Tabs defaultValue={mappableBranches[0].id} className="w-full">
              <TabsList className="mb-6 flex h-auto w-full flex-wrap justify-start gap-1.5 rounded-full bg-[#E9DEC9] p-1.5 group-data-horizontal/tabs:h-auto sm:w-fit">
                {mappableBranches.map((branch) => (
                  <TabsTrigger
                    key={branch.id}
                    value={branch.id}
                    className="h-auto rounded-full px-5 py-2 text-xs font-medium text-[#285C46] data-active:bg-[#183D32] data-active:text-[#F4EBDD] data-active:shadow-sm sm:text-sm"
                  >
                    {branch.name}
                  </TabsTrigger>
                ))}
              </TabsList>

              {mappableBranches.map((branch) => {
                const embedUrl = getEmbedUrl(branch);
                const mapsUrl = branch.location
                  ? `https://www.google.com/maps?q=${branch.location.latitude},${branch.location.longitude}`
                  : null;

                return (
                  <TabsContent key={branch.id} value={branch.id} className="mt-0">
                    <div className="overflow-hidden rounded-2xl border border-[#183D32]/12 bg-[#EDE2CF]">
                      <iframe
                        src={embedUrl}
                        title={`Google Map for ${branch.name}`}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                        className="block aspect-[16/9] min-h-[320px] max-h-[460px] w-full border-0"
                      />
                    </div>

                    <div className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                      <p className="inline-flex items-center gap-2 text-sm text-[#183D32]/80">
                        <MapPin className="size-4 shrink-0 text-[#C6A15B]" />
                        <span>
                          {branch.name} · {branch.address.line1}
                          {branch.address.line2
                            ? `, ${branch.address.line2}`
                            : ""}
                          , {branch.address.postalCode} {branch.address.city}
                        </span>
                      </p>

                      {mapsUrl && (
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="h-9 rounded-full border-[#285C46]/30 bg-[#FAF5EC] px-4 text-xs text-[#183D32] hover:border-[#C6A15B] hover:bg-[#C6A15B]"
                        >
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>Open in Google Maps</span>
                            <ExternalLink className="ml-2 size-3.5 stroke-[1.75]" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </TabsContent>
                );
              })}
            </Tabs>
          </section>
        )}

        {/* 2-column Get in Touch Form + Contact Sidebar */}
        <section aria-labelledby="t3-contact-form-heading">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                Write to us
              </p>
              <h2
                id="t3-contact-form-heading"
                style={{ fontFamily: "var(--font-template3-serif)" }}
                className="mt-2 text-3xl font-medium text-[#183D32] sm:text-4xl"
              >
                Get in Touch
              </h2>

              <Card className="mt-6 rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-[0_12px_36px_rgba(24,61,50,0.06)] ring-0">
                <CardContent className="p-6 sm:p-8">
                  {submitted ? (
                    <div className="flex flex-col gap-5">
                      <div className="flex items-start gap-3 rounded-xl border border-[#C6A15B]/50 bg-[#C6A15B]/15 p-4">
                        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#285C46]" />
                        <div>
                          <p className="text-sm font-medium text-[#183D32]">
                            Message sent
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#183D32]/80">
                            Thank you, {submitted.name}. Our team at{" "}
                            {restaurant.name} will reply to{" "}
                            <span className="font-medium text-[#183D32]">
                              {submitted.email}
                            </span>{" "}
                            shortly.
                          </p>
                        </div>
                      </div>

                      <dl className="grid grid-cols-1 gap-3 rounded-xl border border-[#183D32]/10 bg-[#F4EBDD] p-4 text-xs sm:grid-cols-2">
                        <div>
                          <dt className="text-[#285C46]">Subject</dt>
                          <dd className="mt-1 font-medium text-[#183D32]">
                            {submitted.subject}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#285C46]">Email</dt>
                          <dd className="mt-1 font-medium text-[#183D32]">
                            {submitted.email}
                          </dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-[#285C46]">Message</dt>
                          <dd className="mt-1 text-[#183D32]/85">
                            {submitted.message}
                          </dd>
                        </div>
                      </dl>

                      <div>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setSubmitted(null);
                            setDraft({
                              message: "",
                              name: "",
                              email: "",
                              subject: "",
                            });
                          }}
                          className="h-10 rounded-full border-[#285C46]/30 px-6 text-sm text-[#183D32]"
                        >
                          Send another message
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="t3-contact-message">Message</Label>
                        <Textarea
                          id="t3-contact-message"
                          rows={6}
                          required
                          placeholder="Tell us about your visit, group dining, or dietary question..."
                          value={draft.message}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              message: e.target.value,
                            }))
                          }
                          className="rounded-xl border-[#183D32]/15 bg-[#F4EBDD] text-[#183D32] placeholder:text-[#183D32]/45"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-2">
                          <Label htmlFor="t3-contact-name">Your name</Label>
                          <Input
                            id="t3-contact-name"
                            type="text"
                            required
                            placeholder="Ana Silva"
                            value={draft.name}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                name: e.target.value,
                              }))
                            }
                            className="h-11 rounded-xl border-[#183D32]/15 bg-[#F4EBDD] text-[#183D32] placeholder:text-[#183D32]/45"
                          />
                        </div>

                        <div className="flex flex-col gap-2">
                          <Label htmlFor="t3-contact-email">Email address</Label>
                          <Input
                            id="t3-contact-email"
                            type="email"
                            required
                            placeholder="ana@example.com"
                            value={draft.email}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                email: e.target.value,
                              }))
                            }
                            className="h-11 rounded-xl border-[#183D32]/15 bg-[#F4EBDD] text-[#183D32] placeholder:text-[#183D32]/45"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label htmlFor="t3-contact-subject">Subject</Label>
                        <Input
                          id="t3-contact-subject"
                          type="text"
                          required
                          placeholder="Table inquiry, private event, or feedback"
                          value={draft.subject}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              subject: e.target.value,
                            }))
                          }
                          className="h-11 rounded-xl border-[#183D32]/15 bg-[#F4EBDD] text-[#183D32] placeholder:text-[#183D32]/45"
                        />
                      </div>

                      <div className="pt-1">
                        <Button
                          type="submit"
                          className="h-11 rounded-full border-0 bg-[#C6A15B] px-8 text-sm font-semibold text-[#183D32] shadow-none hover:bg-[#b58f48]"
                        >
                          Send Message
                        </Button>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col justify-start gap-5 lg:col-span-5 lg:pt-14">
              <Card className="rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-none ring-0">
                <CardContent className="flex flex-col gap-6 p-6 sm:p-8">
                  <div className="flex items-start gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#183D32] text-[#C6A15B]">
                      <MapPin className="size-5 stroke-[1.75]" />
                    </span>
                    <div>
                      <h3
                        style={{ fontFamily: "var(--font-template3-serif)" }}
                        className="text-xl font-medium text-[#183D32]"
                      >
                        {mainBranch.name}
                      </h3>
                      <p className="mt-1 text-sm text-[#183D32]/75">
                        {mainBranch.address.line1},{" "}
                        {mainBranch.address.postalCode}{" "}
                        {mainBranch.address.city}
                      </p>
                    </div>
                  </div>

                  {mainBranch.phone && (
                    <div className="flex items-start gap-4">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#183D32] text-[#C6A15B]">
                        <Phone className="size-5 stroke-[1.75]" />
                      </span>
                      <div>
                        <a
                          href={`tel:${mainBranch.phone}`}
                          style={{ fontFamily: "var(--font-template3-serif)" }}
                          className="text-xl font-medium tabular-nums text-[#183D32] hover:underline"
                        >
                          {mainBranch.phone}
                        </a>
                        {mainHours[0] && (
                          <p className="mt-1 text-sm tabular-nums text-[#285C46]">
                            {mainHours[0].label}: {mainHours[0].value}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {mainBranch.email && (
                    <div className="flex items-start gap-4">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#183D32] text-[#C6A15B]">
                        <Mail className="size-5 stroke-[1.75]" />
                      </span>
                      <div>
                        <a
                          href={`mailto:${mainBranch.email}`}
                          style={{ fontFamily: "var(--font-template3-serif)" }}
                          className="text-xl font-medium text-[#183D32] hover:underline"
                        >
                          {mainBranch.email}
                        </a>
                        <p className="mt-1 text-sm text-[#183D32]/75">
                          Send us your query anytime
                        </p>
                      </div>
                    </div>
                  )}

                  <Separator className="bg-[#183D32]/12" />

                  <div className="flex flex-wrap gap-3">
                    {chrome.reserveHref && (
                      <Button
                        asChild
                        className="h-10 rounded-full border-0 bg-[#183D32] px-5 text-sm font-medium text-[#F4EBDD] shadow-none hover:bg-[#285C46]"
                      >
                        <Link
                          href={chrome.reserveHref}
                          className="inline-flex items-center gap-2"
                        >
                          <Calendar className="size-4 stroke-[1.75] text-[#C6A15B]" />
                          <span>Book a table</span>
                        </Link>
                      </Button>
                    )}

                    {whatsappUrl && (
                      <Button
                        asChild
                        variant="outline"
                        className="h-10 rounded-full border-[#285C46]/30 bg-transparent px-5 text-sm font-medium text-[#183D32] hover:border-[#C6A15B] hover:bg-[#C6A15B]"
                      >
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2"
                        >
                          <MessageCircle className="size-4 stroke-[1.75]" />
                          <span>WhatsApp</span>
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Multi-branch locations & hours */}
        <section aria-labelledby="t3-contact-branches-heading">
          <div className="mb-8 flex flex-col items-baseline justify-between gap-2 border-b border-[#183D32]/12 pb-4 sm:flex-row">
            <h2
              id="t3-contact-branches-heading"
              style={{ fontFamily: "var(--font-template3-serif)" }}
              className="text-3xl font-medium text-[#183D32] sm:text-4xl"
            >
              Locations & opening hours
            </h2>
            <span className="text-xs font-medium tabular-nums text-[#285C46]">
              {visibleBranches.length}{" "}
              {visibleBranches.length === 1 ? "location" : "locations"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {visibleBranches.map((branch) => {
              const hours = formatBranchHours(branch);
              const mapsUrl = branch.location
                ? `https://www.google.com/maps?q=${branch.location.latitude},${branch.location.longitude}`
                : null;

              return (
                <Card
                  key={branch.id}
                  className="flex flex-col rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-[0_12px_36px_rgba(24,61,50,0.06)] ring-0"
                >
                  <CardHeader className="px-6 pt-7 pb-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle
                        style={{ fontFamily: "var(--font-template3-serif)" }}
                        className="text-3xl font-medium text-[#183D32]"
                      >
                        {branch.name}
                      </CardTitle>
                      {branch.isDefault && (
                        <Badge
                          variant="secondary"
                          className="rounded-full bg-[#C6A15B]/25 text-xs font-medium text-[#183D32]"
                        >
                          Main branch
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="flex items-start gap-2 pt-1 text-sm text-[#183D32]/75">
                      <MapPin className="mt-1 size-4 shrink-0 text-[#C6A15B]" />
                      <span>
                        {branch.address.line1}
                        {branch.address.line2 ? `, ${branch.address.line2}` : ""}
                        <br />
                        {branch.address.postalCode} {branch.address.city}
                      </span>
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex flex-1 flex-col gap-5 px-6 pt-0 pb-7 text-sm">
                    <dl className="flex flex-col gap-2 text-xs">
                      {hours.map((entry) => (
                        <div
                          key={entry.label}
                          className="flex items-center justify-between gap-2 rounded-lg bg-[#F4EBDD] px-3 py-2"
                        >
                          <dt className="inline-flex items-center gap-1.5 font-medium text-[#183D32]">
                            <Clock className="size-3.5 text-[#C6A15B]" />
                            <span>{entry.label}</span>
                          </dt>
                          <dd className="tabular-nums text-[#285C46]">
                            {entry.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {branch.hours.special.length > 0 && (
                      <div className="flex flex-col gap-1.5 rounded-xl border border-[#183D32]/10 bg-[#F4EBDD]/70 p-3 text-xs text-[#183D32]/75">
                        <span className="font-medium text-[#285C46]">
                          Special hours
                        </span>
                        {branch.hours.special.map((special) => (
                          <p
                            key={`${special.startDate}-${special.endDate}`}
                            className="tabular-nums"
                          >
                            <span className="font-medium text-[#183D32]">
                              {special.startDate === special.endDate
                                ? special.startDate
                                : `${special.startDate} – ${special.endDate}`}
                              :
                            </span>{" "}
                            {special.note ? `${special.note} · ` : ""}
                            {special.closed
                              ? "Closed"
                              : special.shifts
                                  .map((s) => `${s.opens}–${s.closes}`)
                                  .join(", ")}
                          </p>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 border-t border-[#183D32]/10 pt-3 text-xs text-[#285C46]">
                      {branch.booking.enabled ? (
                        <>
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <Users className="size-3.5 text-[#C6A15B]" />
                            {branch.booking.minPartySize ?? 1}–
                            {branch.booking.maxPartySize ?? 10} guests
                          </span>
                          {branch.booking.waitlist && (
                            <Badge
                              variant="outline"
                              className="rounded-full border-[#183D32]/20 text-xs text-[#183D32]"
                            >
                              Waitlist available
                            </Badge>
                          )}
                        </>
                      ) : (
                        <Badge
                          variant="outline"
                          className="rounded-full border-[#183D32]/20 text-xs text-[#285C46]"
                        >
                          Walk-in only
                        </Badge>
                      )}
                    </div>

                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                      {mapsUrl && (
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="h-9 rounded-full border-[#285C46]/30 px-4 text-xs text-[#183D32] hover:border-[#C6A15B] hover:bg-[#C6A15B]"
                        >
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>Directions</span>
                            <ExternalLink className="ml-1.5 size-3.5 stroke-[1.75]" />
                          </a>
                        </Button>
                      )}
                      {branch.booking.enabled && (
                        <Button
                          asChild
                          size="sm"
                          className="h-9 rounded-full border-0 bg-[#183D32] px-4 text-xs font-medium text-[#F4EBDD] shadow-none hover:bg-[#285C46]"
                        >
                          <Link
                            href={`${TEMPLATE3_BASE_PATH}/reserve?branch=${branch.slug}`}
                          >
                            Book table
                          </Link>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* FAQ */}
        {faq && faq.items.length > 0 && (
          <section aria-labelledby="t3-contact-faq-heading">
            <div className="mb-6 flex flex-col items-baseline justify-between gap-2 border-b border-[#183D32]/12 pb-4 sm:flex-row">
              <h2
                id="t3-contact-faq-heading"
                style={{ fontFamily: "var(--font-template3-serif)" }}
                className="text-3xl font-medium text-[#183D32] sm:text-4xl"
              >
                {faq.title}
              </h2>
              <span className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                Frequently asked
              </span>
            </div>

            <Accordion
              type="single"
              collapsible
              className="w-full rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] px-6"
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
          </section>
        )}
      </main>

      <Template3Footer data={chrome} />
    </div>
  );
}
