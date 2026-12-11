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
    <div className="flex min-h-screen w-full flex-col bg-white text-[#231E41]">
      <Template2Header data={chrome} />

      <Template2PageBanner
        title="Contact"
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-10 sm:py-16 lg:px-12">
        {/* Top split: Message form + Direct Contact */}
        <section
          aria-label="Send a message"
          className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <Card className="rounded-none border border-[#ECEEF4] bg-white p-0 shadow-[0_12px_32px_rgba(35,30,65,0.05)] ring-0">
              <CardHeader className="border-b border-[#ECEEF4] bg-[#F3F4F8] px-6 py-5">
                <CardTitle className="text-xl font-extrabold text-[#231E41]">
                  Send Us a Message
                </CardTitle>
                <CardDescription className="mt-1 text-sm text-[#6F6F87]">
                  Questions about tables, private dining, or allergies? Write to
                  our team directly.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6 sm:p-8">
                {sentMessage ? (
                  <div className="flex flex-col gap-4 border border-[#ECEEF4] bg-[#F3F4F8] p-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-[#78B833]" />
                      <div>
                        <h2 className="text-lg font-extrabold text-[#231E41]">
                          Message Sent
                        </h2>
                        <p className="mt-1 text-sm text-[#6F6F87]">
                          Thank you, {name}. Our team will reply to{" "}
                          <span className="font-semibold text-[#231E41]">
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
                      className="h-10 w-fit rounded-none border-[#E2E5EE] bg-white px-5 text-xs font-semibold text-[#231E41]"
                    >
                      Send Another Message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <Label
                        htmlFor="contact-branch"
                        className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                      >
                        Location
                      </Label>
                      <Select
                        value={selectedBranchId}
                        onValueChange={setSelectedBranchId}
                      >
                        <SelectTrigger
                          id="contact-branch"
                          className="h-11 w-full rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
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
                          className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                        >
                          Your Name
                        </Label>
                        <Input
                          id="contact-name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Full name"
                          required
                          className="h-11 rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label
                          htmlFor="contact-email"
                          className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                        >
                          Email
                        </Label>
                        <Input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          required
                          className="h-11 rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label
                        htmlFor="contact-message"
                        className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                      >
                        Message
                      </Label>
                      <Textarea
                        id="contact-message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="How can we help?"
                        rows={4}
                        required
                        className="rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                      />
                    </div>

                    <Button
                      type="submit"
                      className="h-12 w-full rounded-none bg-[#F5C332] px-7 text-sm font-semibold text-[#231E41] shadow-none transition-colors hover:bg-[#e7b524] sm:w-fit"
                    >
                      <Send className="mr-2 size-4 stroke-[2]" />
                      <span>Send Message</span>
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Direct channels */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <Card className="rounded-none border border-[#ECEEF4] bg-white p-0 shadow-[0_12px_32px_rgba(35,30,65,0.04)] ring-0">
              <CardHeader className="border-b border-[#ECEEF4] bg-[#F3F4F8] px-6 py-5">
                <CardTitle className="text-lg font-extrabold text-[#231E41]">
                  Get in Touch Directly
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-5 p-6 text-sm">
                <div className="flex flex-col gap-3">
                  {mainBranch.phone && (
                    <a
                      href={`tel:${mainBranch.phone}`}
                      className="inline-flex items-center gap-3 font-semibold text-[#231E41] tabular-nums hover:text-[#D49B00]"
                    >
                      <span className="flex size-10 items-center justify-center bg-[#F3F4F8]">
                        <Phone className="size-4 text-[#231E41]" />
                      </span>
                      <span>{mainBranch.phone}</span>
                    </a>
                  )}
                  {mainBranch.email && (
                    <a
                      href={`mailto:${mainBranch.email}`}
                      className="inline-flex items-center gap-3 font-semibold text-[#231E41] hover:text-[#D49B00]"
                    >
                      <span className="flex size-10 items-center justify-center bg-[#F3F4F8]">
                        <Mail className="size-4 text-[#231E41]" />
                      </span>
                      <span>{mainBranch.email}</span>
                    </a>
                  )}
                </div>

                <Separator className="bg-[#ECEEF4]" />

                <div className="flex flex-wrap gap-3">
                  {chrome.reserveHref && (
                    <Button
                      asChild
                      className="h-11 rounded-none bg-[#F5C332] px-5 text-sm font-semibold text-[#231E41] shadow-none hover:bg-[#e7b524]"
                    >
                      <Link
                        href={chrome.reserveHref}
                        className="inline-flex items-center gap-2"
                      >
                        <Calendar className="size-4 stroke-[2]" />
                        <span>{chrome.reserveLabel}</span>
                      </Link>
                    </Button>
                  )}
                  {whatsappUrl && (
                    <Button
                      asChild
                      variant="outline"
                      className="h-11 rounded-none border-[#E2E5EE] bg-white px-5 text-sm font-semibold text-[#231E41] shadow-none hover:border-[#231E41] hover:bg-[#F3F4F8]"
                    >
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2"
                      >
                        <MessageCircle className="size-4 stroke-[2]" />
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
          className="mt-20 flex flex-col gap-8"
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-6 w-1.5 bg-[#F5C332]" />
                <h2
                  id="contact-locations-heading"
                  className="text-2xl font-extrabold tracking-tight text-[#231E41] sm:text-3xl"
                >
                  Locations & Opening Hours
                </h2>
              </div>
              <Badge
                variant="secondary"
                className="rounded-none bg-[#F3F4F8] px-3 py-1 text-xs font-semibold text-[#231E41] tabular-nums"
              >
                {visibleBranches.length}{" "}
                {visibleBranches.length === 1 ? "location" : "locations"}
              </Badge>
            </div>
            <Separator className="mt-2 bg-[#ECEEF4]" />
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
                  className="group flex flex-col gap-0 rounded-none border border-[#ECEEF4] bg-white p-0 shadow-[0_12px_32px_rgba(35,30,65,0.04)] ring-0 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:border-[#F5C332] hover:shadow-[0_18px_40px_rgba(35,30,65,0.1)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <CardHeader className="border-b border-[#ECEEF4] bg-[#F3F4F8] px-6 py-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="text-lg font-extrabold text-[#231E41]">
                        {branch.name}
                      </CardTitle>
                      {branch.isDefault && (
                        <Badge className="rounded-none bg-[#F5C332] px-2.5 py-0.5 text-xs font-bold text-[#231E41]">
                          Main branch
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="mt-2 flex items-start gap-2 text-sm text-[#6F6F87]">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-[#D49B00]" />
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

                  <CardContent className="flex flex-1 flex-col gap-5 p-6 text-sm">
                    {(branch.phone || branch.email) && (
                      <div className="flex flex-col gap-2 text-xs text-[#6F6F87]">
                        {branch.phone && (
                          <a
                            href={`tel:${branch.phone}`}
                            className="inline-flex w-fit items-center gap-2 font-semibold text-[#231E41] tabular-nums hover:text-[#D49B00]"
                          >
                            <Phone className="size-3.5 text-[#D49B00]" />
                            <span>{branch.phone}</span>
                          </a>
                        )}
                        {branch.email && (
                          <a
                            href={`mailto:${branch.email}`}
                            className="inline-flex w-fit items-center gap-2 hover:text-[#231E41] hover:underline"
                          >
                            <Mail className="size-3.5 text-[#D49B00]" />
                            <span>{branch.email}</span>
                          </a>
                        )}
                      </div>
                    )}

                    <div className="flex flex-col gap-2">
                      <h3 className="text-xs font-bold tracking-wide text-[#231E41] uppercase">
                        Opening Hours
                      </h3>
                      <dl className="flex flex-col gap-2 text-xs">
                        {hours.map((entry) => (
                          <div
                            key={entry.label}
                            className="flex items-center justify-between gap-2 bg-[#F3F4F8] px-3 py-2"
                          >
                            <dt className="font-semibold text-[#231E41]">
                              {entry.label}
                            </dt>
                            <dd className="text-[#6F6F87] tabular-nums">
                              {entry.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    {branch.hours.special.length > 0 && (
                      <div className="flex flex-col gap-1.5 border border-[#ECEEF4] bg-[#F3F4F8]/50 p-3 text-xs text-[#6F6F87]">
                        <span className="font-bold text-[#231E41]">
                          Special hours
                        </span>
                        {branch.hours.special.map((special) => (
                          <p
                            key={`${special.startDate}-${special.endDate}`}
                            className="tabular-nums"
                          >
                            <span className="font-semibold text-[#231E41]">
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

                    <div className="flex flex-wrap items-center gap-2 border-t border-[#ECEEF4] pt-3 text-xs text-[#6F6F87]">
                      {branch.booking.enabled ? (
                        <>
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#231E41] tabular-nums">
                            <Users className="size-3.5 text-[#D49B00]" />
                            {branch.booking.minPartySize ?? 1}–
                            {branch.booking.maxPartySize ?? 10} guests
                          </span>
                          {branch.booking.waitlist && (
                            <Badge
                              variant="outline"
                              className="rounded-none border-[#E2E5EE] text-xs"
                            >
                              Waitlist available
                            </Badge>
                          )}
                        </>
                      ) : (
                        <Badge
                          variant="outline"
                          className="rounded-none border-[#E2E5EE] text-xs"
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
                          className="h-9 rounded-none border-[#E2E5EE] bg-white px-4 text-xs font-semibold text-[#231E41] shadow-none hover:border-[#231E41] hover:bg-[#F3F4F8]"
                        >
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>Open in Maps</span>
                            <ExternalLink className="ml-2 size-3.5" />
                          </a>
                        </Button>
                      )}
                      {branch.booking.enabled && (
                        <Button
                          asChild
                          size="sm"
                          className="h-9 rounded-none bg-[#F5C332] px-4 text-xs font-semibold text-[#231E41] shadow-none hover:bg-[#e7b524]"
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
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-6 w-1.5 bg-[#F5C332]" />
              <h2
                id="contact-map-heading"
                className="text-2xl font-extrabold tracking-tight text-[#231E41] sm:text-3xl"
              >
                Find Us
              </h2>
            </div>

            <Tabs defaultValue={mappable[0].id} className="w-full">
              <TabsList className="h-auto flex-wrap gap-2 rounded-none bg-[#F3F4F8] p-1.5">
                {mappable.map((branch) => (
                  <TabsTrigger
                    key={branch.id}
                    value={branch.id}
                    className="rounded-none px-4 py-2 text-sm font-semibold text-[#6F6F87] data-active:bg-[#F5C332] data-active:text-[#231E41] data-active:shadow-none"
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
                    <div className="overflow-hidden border border-[#ECEEF4] bg-[#F3F4F8]">
                      <iframe
                        src={embedUrl}
                        title={`Google Map for ${branch.name}`}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                        className="block aspect-[16/9] min-h-[320px] w-full border-0"
                      />
                    </div>

                    <div className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                      <p className="inline-flex items-center gap-2 text-sm text-[#6F6F87]">
                        <MapPin className="size-4 shrink-0 text-[#D49B00]" />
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
                          className="h-9 rounded-none border-[#E2E5EE] bg-white px-4 text-xs font-semibold text-[#231E41] shadow-none hover:border-[#231E41] hover:bg-[#F3F4F8]"
                        >
                          <a
                            href={googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>Open in Google Maps</span>
                            <ExternalLink className="ml-2 size-3.5" />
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
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-6 w-1.5 bg-[#F5C332]" />
              <h2
                id="contact-faq-heading"
                className="text-2xl font-extrabold tracking-tight text-[#231E41] sm:text-3xl"
              >
                {faq.title}
              </h2>
            </div>

            <Accordion
              type="single"
              collapsible
              className="w-full border border-[#ECEEF4] bg-white px-6"
            >
              {faq.items.map((item, idx) => (
                <AccordionItem
                  key={idx}
                  value={`faq-${idx}`}
                  className="border-[#ECEEF4]"
                >
                  <AccordionTrigger className="py-5 text-left text-base font-bold text-[#231E41] hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-sm leading-relaxed text-[#6F6F87]">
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
