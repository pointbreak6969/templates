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

function getEmbedUrl(branch: UmarellaBranch): string | null {
  if (branch.mapEmbedUrl) return branch.mapEmbedUrl;
  if (!branch.location) return null;
  const { latitude, longitude } = branch.location;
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

  const whatsappUrl = whatsapp?.phone
    ? `https://wa.me/${whatsapp.phone.replace(/[^\d]/g, "")}${
        whatsapp.message
          ? `?text=${encodeURIComponent(whatsapp.message)}`
          : ""
      }`
    : null;

  const hasDirectChannels = Boolean(
    mainBranch.phone || mainBranch.email || chrome.reserveHref || whatsappUrl
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSentMessage(true);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F0ED] text-[#30262D]">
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
          <div
            className={
              hasDirectChannels
                ? "lg:col-span-7"
                : "lg:col-span-8 lg:col-start-3"
            }
          >
            <Card className="gap-0 rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-0 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0">
              <CardHeader className="border-b border-[#30262D]/8 bg-[#EFE4DF]/45 px-6 py-5">
                <CardTitle className="text-xl font-medium text-[#30262D]">
                  Send us a message
                </CardTitle>
                <CardDescription className="mt-1 text-base text-[#79576D]">
                  Questions about tables, private dining, or allergies? Write to
                  our team directly.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6">
                {sentMessage ? (
                  <div className="flex flex-col gap-4 rounded-[12px] border border-[#30262D]/8 bg-[#F7F0ED] p-5">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 stroke-[1.5] text-[#236b43]" />
                      <div>
                        <h2 className="text-lg font-medium text-[#30262D]">
                          Message sent
                        </h2>
                        <p className="mt-1 text-base text-[#79576D]">
                          Thank you, {name}. Our team will reply to{" "}
                          <span className="font-medium text-[#30262D]">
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
                      className="h-10 w-fit rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] px-4 text-sm font-medium text-[#30262D] shadow-none hover:bg-[#EFE4DF]"
                    >
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    {visibleBranches.length > 1 && (
                      <div className="flex flex-col gap-2">
                        <Label
                          htmlFor="contact-branch"
                          className="text-sm font-medium text-[#79576D]"
                        >
                          Location
                        </Label>
                        <Select
                          value={selectedBranchId}
                          onValueChange={setSelectedBranchId}
                        >
                          <SelectTrigger
                            id="contact-branch"
                            className="h-10 w-full rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-[12px] border border-[#30262D]/10 bg-[#FCF9F7] text-[#30262D] shadow-[0_8px_24px_rgba(48,38,45,0.08)]">
                            {visibleBranches.map((branch) => (
                              <SelectItem key={branch.id} value={branch.id}>
                                {branch.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label
                          htmlFor="contact-name"
                          className="text-sm font-medium text-[#79576D]"
                        >
                          Your name
                        </Label>
                        <Input
                          id="contact-name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Full name"
                          required
                          className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none md:text-base"
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label
                          htmlFor="contact-email"
                          className="text-sm font-medium text-[#79576D]"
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
                          className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none md:text-base"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label
                        htmlFor="contact-message"
                        className="text-sm font-medium text-[#79576D]"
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
                        className="rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none md:text-base"
                      />
                    </div>

                    <Button
                      type="submit"
                      className="h-11 w-full rounded-[8px] bg-[#513449] px-5 text-base font-medium text-[#FCF9F7] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#79576D] sm:w-fit"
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
          {hasDirectChannels && (
            <div className="flex flex-col gap-6 lg:col-span-5">
              <Card className="gap-0 rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-0 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0">
                <CardHeader className="border-b border-[#30262D]/8 bg-[#EFE4DF]/45 px-6 py-5">
                  <CardTitle className="text-xl font-medium text-[#30262D]">
                    Get in touch directly
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-5 p-6 text-base">
                  {(mainBranch.phone || mainBranch.email) && (
                    <div className="flex flex-col gap-3">
                      {mainBranch.phone && (
                        <a
                          href={`tel:${mainBranch.phone}`}
                          className="inline-flex items-center gap-3 font-medium text-[#30262D] tabular-nums transition-colors duration-150 ease-[var(--t2-ease)] hover:text-[#513449]"
                        >
                          <span className="flex size-9 items-center justify-center rounded-[8px] bg-[#EFE4DF]">
                            <Phone className="size-4 stroke-[1.5] text-[#79576D]" />
                          </span>
                          <span>{mainBranch.phone}</span>
                        </a>
                      )}
                      {mainBranch.email && (
                        <a
                          href={`mailto:${mainBranch.email}`}
                          className="inline-flex items-center gap-3 font-medium text-[#30262D] transition-colors duration-150 ease-[var(--t2-ease)] hover:text-[#513449]"
                        >
                          <span className="flex size-9 items-center justify-center rounded-[8px] bg-[#EFE4DF]">
                            <Mail className="size-4 stroke-[1.5] text-[#79576D]" />
                          </span>
                          <span>{mainBranch.email}</span>
                        </a>
                      )}
                    </div>
                  )}

                  {(mainBranch.phone || mainBranch.email) &&
                    (chrome.reserveHref || whatsappUrl) && (
                      <Separator className="bg-[#513449]/8" />
                    )}

                  {(chrome.reserveHref || whatsappUrl) && (
                    <div className="flex flex-wrap gap-3">
                      {chrome.reserveHref && (
                        <Button
                          asChild
                          className="h-10 rounded-[8px] bg-[#513449] px-4 text-base font-medium text-[#FCF9F7] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#79576D]"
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
                          className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] px-4 text-base font-medium text-[#30262D] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#EFE4DF]"
                        >
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2"
                          >
                            <MessageCircle className="size-4 stroke-[1.5] text-[#79576D]" />
                            <span>WhatsApp</span>
                          </a>
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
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
                className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#30262D]"
              >
                Locations & opening hours
              </h2>
              <span className="text-sm text-[#79576D] tabular-nums">
                {visibleBranches.length}{" "}
                {visibleBranches.length === 1 ? "location" : "locations"}
              </span>
            </div>
            <Separator className="mt-2 bg-[#513449]/8" />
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
                  className="flex flex-col gap-0 rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-0 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0 transition-colors duration-150 ease-[var(--t2-ease)] hover:border-[#30262D]/16"
                >
                  <CardHeader className="border-b border-[#30262D]/8 bg-[#EFE4DF]/45 px-6 py-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="text-lg font-medium text-[#30262D]">
                        {branch.name}
                      </CardTitle>
                      {branch.isDefault && (
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#513449]">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-[#C9A6A8]"
                          />
                          <span>Main branch</span>
                        </span>
                      )}
                    </div>
                    <CardDescription className="mt-2 flex items-start gap-2 text-base text-[#79576D]">
                      <MapPin className="mt-1 size-4 shrink-0 stroke-[1.5] text-[#79576D]" />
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
                      <div className="flex flex-col gap-2 text-sm text-[#79576D]">
                        {branch.phone && (
                          <a
                            href={`tel:${branch.phone}`}
                            className="inline-flex w-fit items-center gap-2 font-medium text-[#30262D] tabular-nums hover:text-[#513449]"
                          >
                            <Phone className="size-4 stroke-[1.5] text-[#79576D]" />
                            <span>{branch.phone}</span>
                          </a>
                        )}
                        {branch.email && (
                          <a
                            href={`mailto:${branch.email}`}
                            className="inline-flex w-fit items-center gap-2 hover:text-[#30262D] hover:underline"
                          >
                            <Mail className="size-4 stroke-[1.5] text-[#79576D]" />
                            <span>{branch.email}</span>
                          </a>
                        )}
                      </div>
                    )}

                    <div className="flex flex-col gap-2">
                      <h3 className="text-sm font-medium text-[#79576D]">
                        Opening hours
                      </h3>
                      <dl className="flex flex-col gap-1.5 text-sm">
                        {hours.map((entry) => (
                          <div
                            key={entry.label}
                            className="flex items-center justify-between gap-2 rounded-[6px] bg-[#F7F0ED] px-3 py-2"
                          >
                            <dt className="font-medium text-[#30262D]">
                              {entry.label}
                            </dt>
                            <dd className="text-[#79576D] tabular-nums">
                              {entry.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    {branch.hours.special.length > 0 && (
                      <div className="flex flex-col gap-1.5 rounded-[8px] border border-[#30262D]/8 bg-[#F7F0ED] p-3 text-sm text-[#79576D]">
                        <span className="font-medium text-[#30262D]">
                          Special hours
                        </span>
                        {branch.hours.special.map((special) => (
                          <p
                            key={`${special.startDate}-${special.endDate}`}
                            className="tabular-nums"
                          >
                            <span className="font-medium text-[#30262D]">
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

                    {chrome.reserveHref && (
                      <div className="flex flex-wrap items-center gap-2 border-t border-[#30262D]/8 pt-3 text-sm text-[#79576D]">
                        {branch.booking.enabled ? (
                          <>
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#30262D] tabular-nums">
                              <Users className="size-4 stroke-[1.5] text-[#79576D]" />
                              {branch.booking.minPartySize ?? 1}–
                              {branch.booking.maxPartySize ?? 10} guests
                            </span>
                            {branch.booking.waitlist && (
                              <span className="rounded-[4px] border border-[#30262D]/10 bg-[#F7F0ED] px-2 py-0.5 text-sm text-[#79576D]">
                                Waitlist available
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="rounded-[4px] border border-[#30262D]/10 bg-[#F7F0ED] px-2 py-0.5 text-sm text-[#79576D]">
                            Walk-in only
                          </span>
                        )}
                      </div>
                    )}

                    {(mapsUrl || (chrome.reserveHref && branch.booking.enabled)) && (
                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                        {mapsUrl && (
                          <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-9 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] px-3.5 text-sm font-medium text-[#30262D] shadow-none hover:bg-[#EFE4DF]"
                          >
                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5"
                            >
                              <span>Open in Maps</span>
                              <ExternalLink className="size-3.5 stroke-[1.5] text-[#79576D]" />
                            </a>
                          </Button>
                        )}
                        {chrome.reserveHref && branch.booking.enabled && (
                          <Button
                            asChild
                            size="sm"
                            className="h-9 rounded-[8px] bg-[#513449] px-4 text-sm font-medium text-[#FCF9F7] shadow-none hover:bg-[#79576D]"
                          >
                            <Link
                              href={`${chrome.reserveHref}?branch=${branch.slug}`}
                            >
                              Book table
                            </Link>
                          </Button>
                        )}
                      </div>
                    )}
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
              className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#30262D]"
            >
              Find us
            </h2>

            <Tabs defaultValue={mappable[0].id} className="w-full">
              <TabsList className="h-auto flex-wrap gap-1 rounded-[8px] border border-[#30262D]/8 bg-[#EFE4DF] p-1 group-data-horizontal/tabs:h-auto">
                {mappable.map((branch) => (
                  <TabsTrigger
                    key={branch.id}
                    value={branch.id}
                    className="h-10 rounded-[6px] px-4 text-base font-medium text-[#79576D] transition-colors duration-150 ease-[var(--t2-ease)] data-active:bg-[#FCF9F7] data-active:text-[#30262D] data-active:shadow-[0_1px_2px_rgba(48,38,45,0.06)]"
                  >
                    {branch.name}
                  </TabsTrigger>
                ))}
              </TabsList>

              {mappable.map((branch) => {
                const embedUrl = getEmbedUrl(branch);
                if (!embedUrl) return null;
                const googleMapsUrl = branch.location
                  ? `https://www.google.com/maps?q=${branch.location.latitude},${branch.location.longitude}`
                  : null;

                return (
                  <TabsContent key={branch.id} value={branch.id} className="mt-6">
                    <div className="rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-2 shadow-[0_1px_2px_rgba(48,38,45,0.04)]">
                      <div className="overflow-hidden rounded-[8px] bg-[#EFE4DF]">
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
                      <p className="inline-flex items-center gap-2 text-base text-[#79576D]">
                        <MapPin className="size-4 shrink-0 stroke-[1.5] text-[#79576D]" />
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
                          className="h-9 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] px-3.5 text-sm font-medium text-[#30262D] shadow-none hover:bg-[#EFE4DF]"
                        >
                          <a
                            href={googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5"
                          >
                            <span>Open in Google Maps</span>
                            <ExternalLink className="size-3.5 stroke-[1.5] text-[#79576D]" />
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
              className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#30262D]"
            >
              {faq.title}
            </h2>

            <Accordion
              type="single"
              collapsible
              className="w-full rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] px-6 shadow-[0_1px_2px_rgba(48,38,45,0.04)]"
            >
              {faq.items.map((item, idx) => (
                <AccordionItem
                  key={idx}
                  value={`faq-${idx}`}
                  className="border-[#30262D]/8"
                >
                  <AccordionTrigger className="py-5 text-left text-lg font-medium text-[#30262D] hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-base leading-[1.6] text-[#79576D]">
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
