"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Users,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { formatBranchHours, getMainBranch } from "@/shared/umarella-helpers";
import type {
  UmarellaBranch,
  UmarellaRestaurant,
} from "@/shared/umarella-types";
import type { Template2ChromeData } from "./data";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2PageBanner } from "./Template2PageBanner";

const FALLBACK_LOCATION = { latitude: 38.7103, longitude: -9.1369 };

function getEmbedUrl(branch: UmarellaBranch): string {
  if (branch.mapEmbedUrl) return branch.mapEmbedUrl;
  const { latitude, longitude } = branch.location ?? FALLBACK_LOCATION;
  return `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${latitude},${longitude}!6i15`;
}

interface Template2ContactPageProps {
  chrome: Template2ChromeData;
  restaurant: UmarellaRestaurant;
  whatsapp: { phone: string; message?: string } | null;
  faq: { title: string; items: { question: string; answer: string }[] } | null;
}

export function Template2ContactPage({
  chrome,
  restaurant,
  whatsapp,
  faq,
}: Template2ContactPageProps) {
  const visibleBranches = restaurant.branches.filter((b) => b.onWebsite);
  const mappable = visibleBranches.filter((b) => b.mapEmbedUrl || b.location);
  const mainBranch = getMainBranch(restaurant);

  const [selectedBranchId, setSelectedBranchId] = useState(mainBranch.id);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sentMessage, setSentMessage] = useState(false);

  const whatsappUrl = whatsapp
    ? `https://wa.me/${whatsapp.phone.replace(/[^\d]/g, "")}${
        whatsapp.message
          ? `?text=${encodeURIComponent(whatsapp.message)}`
          : ""
      }`
    : null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSentMessage(true);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#f7f4ee] text-[#1f1b16]">
      <Template2Header data={chrome} />

      <Template2PageBanner
        title="Contact"
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-8 sm:py-16 lg:px-12">
        {/* Top split: Message form + Direct Contact */}
        <section
          aria-label="Send a message"
          className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <Card className="gap-0 rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-0 shadow-[0_1px_2px_rgba(31,27,22,0.04)] ring-0">
              <CardHeader className="border-b border-[#1f1b16]/8 bg-[#efe9df]/45 px-6 py-5">
                <CardTitle className="text-xl font-medium text-[#1f1b16]">
                  Send us a message
                </CardTitle>
                <CardDescription className="mt-1 text-base text-[#5e554a]">
                  Questions about tables, private dining, or allergies? Write to
                  our team directly.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6">
                {sentMessage ? (
                  <div className="flex flex-col gap-4 rounded-[12px] border border-[#1f1b16]/8 bg-[#f7f4ee] p-5">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 stroke-[1.5] text-[#236b43]" />
                      <div>
                        <h2 className="text-lg font-medium text-[#1f1b16]">
                          Message sent
                        </h2>
                        <p className="mt-1 text-base text-[#5e554a]">
                          Thank you, {name}. Our team will reply to{" "}
                          <span className="font-medium text-[#1f1b16]">
                            {email}
                          </span>{" "}
                          shortly.
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setSentMessage(false);
                        setMessage("");
                      }}
                      className="h-10 w-fit rounded-[8px] border-[#1f1b16]/14 bg-[#fdfbf7] px-4 text-sm font-medium text-[#1f1b16] shadow-none hover:bg-[#efe9df]"
                    >
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <Label
                        htmlFor="contact-branch"
                        className="text-sm font-medium text-[#5e554a]"
                      >
                        Location
                      </Label>
                      <Select
                        value={selectedBranchId}
                        onValueChange={setSelectedBranchId}
                      >
                        <SelectTrigger
                          id="contact-branch"
                          className="h-10 w-full rounded-[8px] border-[#1f1b16]/14 bg-[#fdfbf7] text-base text-[#1f1b16] shadow-none"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-[12px] border border-[#1f1b16]/10 bg-[#fdfbf7] text-[#1f1b16] shadow-[0_8px_24px_rgba(31,27,22,0.08)]">
                          {visibleBranches.map((branch) => (
                            <SelectItem key={branch.id} value={branch.id}>
                              {branch.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label
                          htmlFor="contact-name"
                          className="text-sm font-medium text-[#5e554a]"
                        >
                          Your name
                        </Label>
                        <Input
                          id="contact-name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Full name"
                          required
                          className="h-10 rounded-[8px] border-[#1f1b16]/14 bg-[#fdfbf7] text-base text-[#1f1b16] shadow-none md:text-base"
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label
                          htmlFor="contact-email"
                          className="text-sm font-medium text-[#5e554a]"
                        >
                          Email
                        </Label>
                        <Input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@domain.com"
                          required
                          className="h-10 rounded-[8px] border-[#1f1b16]/14 bg-[#fdfbf7] text-base text-[#1f1b16] shadow-none md:text-base"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label
                        htmlFor="contact-message"
                        className="text-sm font-medium text-[#5e554a]"
                      >
                        Message
                      </Label>
                      <Textarea
                        id="contact-message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="How can we help"
                        rows={4}
                        required
                        className="rounded-[8px] border-[#1f1b16]/14 bg-[#fdfbf7] text-base text-[#1f1b16] shadow-none md:text-base"
                      />
                    </div>

                    <Button
                      type="submit"
                      className="h-11 w-full rounded-[8px] bg-[#b04320] px-5 text-base font-medium text-[#fdfbf7] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#973718] sm:w-fit"
                    >
                      <Send className="mr-2 size-4 stroke-[1.5]" />
                      <span>Send message</span>
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Direct channels */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <Card className="gap-0 rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-0 shadow-[0_1px_2px_rgba(31,27,22,0.04)] ring-0">
              <CardHeader className="border-b border-[#1f1b16]/8 bg-[#efe9df]/45 px-6 py-5">
                <CardTitle className="text-xl font-medium text-[#1f1b16]">
                  Get in touch directly
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-5 p-6 text-base">
                <div className="flex flex-col gap-3">
                  {mainBranch.phone && (
                    <a
                      href={`tel:${mainBranch.phone}`}
                      className="inline-flex items-center gap-3 font-medium text-[#1f1b16] tabular-nums transition-colors duration-150 ease-[var(--t2-ease)] hover:text-[#b04320]"
                    >
                      <span className="flex size-9 items-center justify-center rounded-[8px] bg-[#efe9df]">
                        <Phone className="size-4 stroke-[1.5] text-[#5e554a]" />
                      </span>
                      <span>{mainBranch.phone}</span>
                    </a>
                  )}
                  {mainBranch.email && (
                    <a
                      href={`mailto:${mainBranch.email}`}
                      className="inline-flex items-center gap-3 font-medium text-[#1f1b16] transition-colors duration-150 ease-[var(--t2-ease)] hover:text-[#b04320]"
                    >
                      <span className="flex size-9 items-center justify-center rounded-[8px] bg-[#efe9df]">
                        <Mail className="size-4 stroke-[1.5] text-[#5e554a]" />
                      </span>
                      <span>{mainBranch.email}</span>
                    </a>
                  )}
                </div>

                <Separator className="bg-[#1f1b16]/8" />

                <div className="flex flex-wrap gap-3">
                  {chrome.reserveHref && (
                    <Button
                      asChild
                      className="h-10 rounded-[8px] bg-[#1f1b16] px-4 text-base font-medium text-[#fdfbf7] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#342d25]"
                    >
                      <Link
                        href={chrome.reserveHref}
                        className="inline-flex items-center gap-2"
                      >
                        <Calendar className="size-4 stroke-[1.5]" />
                        <span>{chrome.reserveLabel}</span>
                      </Link>
                    </Button>
                  )}
                  {whatsappUrl && (
                    <Button
                      asChild
                      variant="outline"
                      className="h-10 rounded-[8px] border-[#1f1b16]/14 bg-[#fdfbf7] px-4 text-base font-medium text-[#1f1b16] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#efe9df]"
                    >
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2"
                      >
                        <MessageCircle className="size-4 stroke-[1.5] text-[#5e554a]" />
                        <span>WhatsApp</span>
                      </a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Locations & Opening Hours */}
        <section
          aria-labelledby="contact-locations-heading"
          className="mt-20 flex flex-col gap-6"
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="contact-locations-heading"
                className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#1f1b16]"
              >
                Locations & opening hours
              </h2>
              <span className="text-sm text-[#70675c] tabular-nums">
                {visibleBranches.length}{" "}
                {visibleBranches.length === 1 ? "location" : "locations"}
              </span>
            </div>
            <Separator className="mt-2 bg-[#1f1b16]/8" />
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
                  className="flex flex-col gap-0 rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-0 shadow-[0_1px_2px_rgba(31,27,22,0.04)] ring-0 transition-colors duration-150 ease-[var(--t2-ease)] hover:border-[#1f1b16]/16"
                >
                  <CardHeader className="border-b border-[#1f1b16]/8 bg-[#efe9df]/45 px-6 py-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="text-lg font-medium text-[#1f1b16]">
                        {branch.name}
                      </CardTitle>
                      {branch.isDefault && (
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#b04320]">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-[#b04320]"
                          />
                          <span>Main branch</span>
                        </span>
                      )}
                    </div>
                    <CardDescription className="mt-2 flex items-start gap-2 text-base text-[#5e554a]">
                      <MapPin className="mt-1 size-4 shrink-0 stroke-[1.5] text-[#70675c]" />
                      <span>
                        {branch.address.line1}
                        {branch.address.line2
                          ? `, ${branch.address.line2}`
                          : ""}
                        <br />
                        {branch.address.postalCode} {branch.address.city}
                      </span>
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex flex-1 flex-col gap-5 p-6 text-base">
                    {(branch.phone || branch.email) && (
                      <div className="flex flex-col gap-2 text-sm text-[#5e554a]">
                        {branch.phone && (
                          <a
                            href={`tel:${branch.phone}`}
                            className="inline-flex w-fit items-center gap-2 font-medium text-[#1f1b16] tabular-nums hover:text-[#b04320]"
                          >
                            <Phone className="size-4 stroke-[1.5] text-[#70675c]" />
                            <span>{branch.phone}</span>
                          </a>
                        )}
                        {branch.email && (
                          <a
                            href={`mailto:${branch.email}`}
                            className="inline-flex w-fit items-center gap-2 hover:text-[#1f1b16] hover:underline"
                          >
                            <Mail className="size-4 stroke-[1.5] text-[#70675c]" />
                            <span>{branch.email}</span>
                          </a>
                        )}
                      </div>
                    )}

                    <div className="flex flex-col gap-2">
                      <h3 className="text-sm font-medium text-[#70675c]">
                        Opening hours
                      </h3>
                      <dl className="flex flex-col gap-1.5 text-sm">
                        {hours.map((entry) => (
                          <div
                            key={entry.label}
                            className="flex items-center justify-between gap-2 rounded-[6px] bg-[#f7f4ee] px-3 py-2"
                          >
                            <dt className="font-medium text-[#1f1b16]">
                              {entry.label}
                            </dt>
                            <dd className="text-[#5e554a] tabular-nums">
                              {entry.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    {branch.hours.special.length > 0 && (
                      <div className="flex flex-col gap-1.5 rounded-[8px] border border-[#1f1b16]/8 bg-[#f7f4ee] p-3 text-sm text-[#5e554a]">
                        <span className="font-medium text-[#1f1b16]">
                          Special hours
                        </span>
                        {branch.hours.special.map((special) => (
                          <p
                            key={`${special.startDate}-${special.endDate}`}
                            className="tabular-nums"
                          >
                            <span className="font-medium text-[#1f1b16]">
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

                    <div className="flex flex-wrap items-center gap-2 border-t border-[#1f1b16]/8 pt-3 text-sm text-[#5e554a]">
                      {branch.booking.enabled ? (
                        <>
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#1f1b16] tabular-nums">
                            <Users className="size-4 stroke-[1.5] text-[#70675c]" />
                            {branch.booking.minPartySize ?? 1}–
                            {branch.booking.maxPartySize ?? 10} guests
                          </span>
                          {branch.booking.waitlist && (
                            <span className="rounded-[4px] border border-[#1f1b16]/10 bg-[#f7f4ee] px-2 py-0.5 text-sm text-[#5e554a]">
                              Waitlist available
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="rounded-[4px] border border-[#1f1b16]/10 bg-[#f7f4ee] px-2 py-0.5 text-sm text-[#5e554a]">
                          Walk-in only
                        </span>
                      )}
                    </div>

                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                      {mapsUrl && (
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="h-9 rounded-[8px] border-[#1f1b16]/14 bg-[#fdfbf7] px-3.5 text-sm font-medium text-[#1f1b16] shadow-none hover:bg-[#efe9df]"
                        >
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5"
                          >
                            <span>Open in Maps</span>
                            <ExternalLink className="size-3.5 stroke-[1.5] text-[#70675c]" />
                          </a>
                        </Button>
                      )}
                      {branch.booking.enabled && (
                        <Button
                          asChild
                          size="sm"
                          className="h-9 rounded-[8px] bg-[#b04320] px-4 text-sm font-medium text-[#fdfbf7] shadow-none hover:bg-[#973718]"
                        >
                          <Link
                            href={`${chrome.homeHref}/reserve?branch=${branch.slug}`}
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

        {/* Interactive Map */}
        {mappable.length > 0 && (
          <section
            aria-labelledby="contact-map-heading"
            className="mt-20 flex flex-col gap-6"
          >
            <h2
              id="contact-map-heading"
              className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#1f1b16]"
            >
              Find us
            </h2>

            <Tabs defaultValue={mappable[0].id} className="w-full">
              <TabsList className="h-auto flex-wrap gap-1 rounded-[8px] border border-[#1f1b16]/8 bg-[#efe9df] p-1 group-data-horizontal/tabs:h-auto">
                {mappable.map((branch) => (
                  <TabsTrigger
                    key={branch.id}
                    value={branch.id}
                    className="h-10 rounded-[6px] px-4 text-base font-medium text-[#5e554a] transition-colors duration-150 ease-[var(--t2-ease)] data-active:bg-[#fdfbf7] data-active:text-[#1f1b16] data-active:shadow-[0_1px_2px_rgba(31,27,22,0.06)]"
                  >
                    {branch.name}
                  </TabsTrigger>
                ))}
              </TabsList>

              {mappable.map((branch) => {
                const embedUrl = getEmbedUrl(branch);
                const googleMapsUrl = branch.location
                  ? `https://www.google.com/maps?q=${branch.location.latitude},${branch.location.longitude}`
                  : null;

                return (
                  <TabsContent key={branch.id} value={branch.id} className="mt-6">
                    <div className="rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] p-2 shadow-[0_1px_2px_rgba(31,27,22,0.04)]">
                      <div className="overflow-hidden rounded-[8px] bg-[#efe9df]">
                        <iframe
                          src={embedUrl}
                          title={`Google Map for ${branch.name}`}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          allowFullScreen
                          className="block aspect-[16/9] min-h-[320px] w-full border-0"
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                      <p className="inline-flex items-center gap-2 text-base text-[#5e554a]">
                        <MapPin className="size-4 shrink-0 stroke-[1.5] text-[#70675c]" />
                        <span>
                          {branch.name} · {branch.address.line1}
                          {branch.address.line2
                            ? `, ${branch.address.line2}`
                            : ""}
                          , {branch.address.postalCode} {branch.address.city}
                        </span>
                      </p>

                      {googleMapsUrl && (
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="h-9 rounded-[8px] border-[#1f1b16]/14 bg-[#fdfbf7] px-3.5 text-sm font-medium text-[#1f1b16] shadow-none hover:bg-[#efe9df]"
                        >
                          <a
                            href={googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5"
                          >
                            <span>Open in Google Maps</span>
                            <ExternalLink className="size-3.5 stroke-[1.5] text-[#70675c]" />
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

        {/* FAQ */}
        {faq && faq.items.length > 0 && (
          <section
            aria-labelledby="contact-faq-heading"
            className="mt-20 flex flex-col gap-6"
          >
            <h2
              id="contact-faq-heading"
              className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#1f1b16]"
            >
              {faq.title}
            </h2>

            <Accordion
              type="single"
              collapsible
              className="w-full rounded-[16px] border border-[#1f1b16]/8 bg-[#fdfbf7] px-6 shadow-[0_1px_2px_rgba(31,27,22,0.04)]"
            >
              {faq.items.map((item, idx) => (
                <AccordionItem
                  key={idx}
                  value={`faq-${idx}`}
                  className="border-[#1f1b16]/8"
                >
                  <AccordionTrigger className="py-5 text-left text-lg font-medium text-[#1f1b16] hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-base leading-[1.6] text-[#5e554a]">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        )}
      </main>

      <Template2Footer data={chrome} />
    </div>
  );
}
