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
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { formatBranchHours, getMainBranch } from "@/shared/umarella-helpers";
import type {
  UmarellaBranch,
  UmarellaRestaurant,
} from "@/shared/umarella-types";
import type { Template8ChromeData } from "./data";
import { Template8Footer } from "./Template8Footer";
import { Template8Header } from "./Template8Header";
import { Template8PageBanner } from "./Template8PageBanner";
import { Template8SectionHeading } from "./Template8SectionHeading";

interface Template8ContactPageProps {
  chrome: Template8ChromeData;
  restaurant: UmarellaRestaurant;
  bannerImage: string;
  whatsapp: { phone: string; message?: string } | null;
  faq: { title: string; items: { question: string; answer: string }[] } | null;
}

const FALLBACK_LOCATION = { latitude: 38.7103, longitude: -9.1369 };

function getEmbedUrl(branch: UmarellaBranch): string {
  if (branch.mapEmbedUrl) return branch.mapEmbedUrl;
  const { latitude, longitude } = branch.location ?? FALLBACK_LOCATION;
  return `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${latitude},${longitude}!6i15`;
}

export function Template8ContactPage({
  chrome,
  restaurant,
  bannerImage,
  whatsapp,
  faq,
}: Template8ContactPageProps) {
  const visibleBranches = restaurant.branches.filter(
    (branch) => branch.onWebsite
  );
  const mappableBranches = visibleBranches.filter(
    (branch) => branch.mapEmbedUrl || branch.location
  );
  const mainBranch = getMainBranch(restaurant);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const whatsappUrl = whatsapp
    ? `https://wa.me/${whatsapp.phone.replace(/[^\d]/g, "")}${
        whatsapp.message
          ? `?text=${encodeURIComponent(whatsapp.message)}`
          : ""
      }`
    : null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittedName(name.trim() || "Guest");
    setName("");
    setEmail("");
    setPhone("");
    setMessage("");
  };

  return (
    <div id="top" className="t8-root flex min-h-screen w-full flex-col bg-white">
      <Template8Header data={chrome} transparent />

      <Template8PageBanner
        eyebrow="Find Us"
        title="Contact"
        subtitle={`Reach ${restaurant.name} for directions, hours, or private events.`}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="flex-1 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-12 lg:py-24">
          {mappableBranches.length > 0 && (
            <div className="mb-16">
              <Tabs defaultValue={mappableBranches[0]?.id} className="w-full">
                {mappableBranches.length > 1 && (
                  <TabsList className="mb-5 flex h-auto w-full flex-wrap justify-start gap-2 bg-[#f6f5f1] p-1.5 group-data-horizontal/tabs:h-auto sm:w-fit">
                    {mappableBranches.map((branch) => (
                      <TabsTrigger
                        key={branch.id}
                        value={branch.id}
                        className="h-auto flex-none rounded-none px-4 py-2 text-xs tracking-wider text-[#2c3033] uppercase data-[state=active]:bg-[#d6ad86] data-[state=active]:text-white"
                      >
                        {branch.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                )}

                {mappableBranches.map((branch) => (
                  <TabsContent key={branch.id} value={branch.id} className="mt-0">
                    <div className="overflow-hidden border border-[#f3e6da] bg-[#f6f5f1]">
                      <iframe
                        src={getEmbedUrl(branch)}
                        title={`${branch.name} map`}
                        loading="lazy"
                        className="h-[360px] w-full border-0 sm:h-[420px]"
                      />
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          )}

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Template8SectionHeading
                eyebrow="Get in Touch"
                title="Send Us a Message"
                align="left"
                className="mb-8"
              />

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label
                      htmlFor="t8-contact-name"
                      className="text-xs font-medium tracking-wider text-[#2c3033] uppercase"
                    >
                      Name
                    </Label>
                    <Input
                      id="t8-contact-name"
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your name"
                      className="h-12 rounded-none border-[#e5e6e9] bg-white px-4 text-sm text-[#2c3033] focus-visible:ring-[#d6ad86]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="t8-contact-email"
                      className="text-xs font-medium tracking-wider text-[#2c3033] uppercase"
                    >
                      Email
                    </Label>
                    <Input
                      id="t8-contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="h-12 rounded-none border-[#e5e6e9] bg-white px-4 text-sm text-[#2c3033] focus-visible:ring-[#d6ad86]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="t8-contact-phone"
                    className="text-xs font-medium tracking-wider text-[#2c3033] uppercase"
                  >
                    Phone (optional)
                  </Label>
                  <Input
                    id="t8-contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="+351 000 000 000"
                    className="h-12 rounded-none border-[#e5e6e9] bg-white px-4 text-sm text-[#2c3033] focus-visible:ring-[#d6ad86]"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="t8-contact-message"
                    className="text-xs font-medium tracking-wider text-[#2c3033] uppercase"
                  >
                    Message
                  </Label>
                  <Textarea
                    id="t8-contact-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Private dining dates, dietary notes, or general questions..."
                    className="rounded-none border-[#e5e6e9] bg-white p-4 text-sm text-[#2c3033] focus-visible:ring-[#d6ad86]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Button
                    type="submit"
                    className="t8-btn h-12 rounded-none bg-[#d6ad86] px-10 text-xs font-medium tracking-[0.08em] text-white uppercase shadow-none hover:bg-[#ffb830]"
                  >
                    Send Message
                  </Button>

                  {whatsappUrl && (
                    <Button
                      asChild
                      variant="outline"
                      className="h-12 rounded-none border-[#d6ad86] px-6 text-xs font-medium tracking-[0.08em] text-[#2c3033] uppercase hover:bg-[#d6ad86] hover:text-white"
                    >
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2"
                      >
                        <MessageCircle className="size-4" />
                        <span>WhatsApp</span>
                      </a>
                    </Button>
                  )}
                </div>

                {submittedName && (
                  <p className="inline-flex items-center gap-2 text-sm text-[#2c3033]">
                    <CheckCircle2 className="size-4 text-[#d6ad86]" />
                    Thank you, {submittedName}. Our team will reply shortly.
                  </p>
                )}
              </form>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="border border-[#f3e6da] bg-[#f6f5f1] p-8">
                <h3 className="t8-serif text-2xl font-semibold text-[#2c3033]">
                  {mainBranch.name}
                </h3>

                <div className="mt-6 space-y-5 text-sm text-[#555555]">
                  {mainBranch.address.line1 && (
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-[#d6ad86]" />
                      <div>
                        <p className="font-medium text-[#2c3033]">
                          {mainBranch.address.line1}
                        </p>
                        <p className="text-xs text-[#7f7f7f]">
                          {[
                            mainBranch.address.line2,
                            mainBranch.address.postalCode,
                            mainBranch.address.city,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      </div>
                    </div>
                  )}

                  {mainBranch.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="size-4 shrink-0 text-[#d6ad86]" />
                      <a
                        href={`tel:${mainBranch.phone}`}
                        className="tabular-nums hover:text-[#d6ad86]"
                      >
                        {mainBranch.phone}
                      </a>
                    </div>
                  )}

                  {mainBranch.email && (
                    <div className="flex items-center gap-3">
                      <Mail className="size-4 shrink-0 text-[#d6ad86]" />
                      <a
                        href={`mailto:${mainBranch.email}`}
                        className="hover:text-[#d6ad86]"
                      >
                        {mainBranch.email}
                      </a>
                    </div>
                  )}

                  <div className="border-t border-[#f3e6da] pt-5">
                    <p className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wider text-[#2c3033] uppercase">
                      <Clock className="size-4 text-[#d6ad86]" />
                      Opening Hours
                    </p>
                    <div className="space-y-1.5 text-xs">
                      {formatBranchHours(mainBranch).map((row) => (
                        <div
                          key={row.label}
                          className="flex justify-between gap-4"
                        >
                          <span className="font-medium text-[#2c3033]">
                            {row.label}
                          </span>
                          <span className="text-[#7f7f7f] tabular-nums">
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {chrome.reserveHref && (
                  <Button
                    asChild
                    className="t8-btn mt-7 h-11 w-full rounded-none bg-[#d6ad86] text-xs font-medium tracking-[0.08em] text-white uppercase shadow-none hover:bg-[#ffb830]"
                  >
                    <Link
                      href={chrome.reserveHref}
                      className="inline-flex items-center justify-center gap-2"
                    >
                      <Calendar className="size-4" />
                      <span>Book a Table</span>
                    </Link>
                  </Button>
                )}
              </div>

              {visibleBranches.length > 1 && (
                <div className="space-y-4">
                  {visibleBranches.map((branch) => (
                    <div
                      key={branch.id}
                      className="border border-[#f3e6da] bg-white p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="t8-serif text-lg font-semibold text-[#2c3033]">
                          {branch.name}
                        </h4>
                        {branch.booking.enabled && chrome.reserveHref && (
                          <Badge className="rounded-none bg-[#f6f5f1] text-[10px] text-[#2c3033]">
                            Reservations
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#7f7f7f]">
                        {[branch.address.line1, branch.address.city]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-4 text-xs">
                        {branch.location && (
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${branch.location.latitude},${branch.location.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#d6ad86] hover:text-[#2c3033]"
                          >
                            <span>Directions</span>
                            <ExternalLink className="size-3" />
                          </a>
                        )}
                        {branch.booking.enabled && chrome.reserveHref && (
                          <Link
                            href={`${chrome.reserveHref}?branch=${branch.slug}`}
                            className="text-[#2c3033] underline-offset-4 hover:text-[#d6ad86] hover:underline"
                          >
                            Book this branch
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {faq && faq.items.length > 0 && (
            <div className="mt-20 border-t border-[#f3e6da] pt-16">
              <Template8SectionHeading
                eyebrow="FAQ"
                title={faq.title}
                className="mb-10"
              />
              <div className="mx-auto max-w-3xl">
                <Accordion type="single" collapsible>
                  {faq.items.map((item, idx) => (
                    <AccordionItem
                      key={idx}
                      value={`contact-faq-${idx}`}
                      className="border-[#f3e6da]"
                    >
                      <AccordionTrigger className="t8-serif py-5 text-left text-lg font-medium text-[#2c3033] hover:text-[#d6ad86] hover:no-underline">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-sm leading-relaxed text-[#555555]">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </div>
          )}
        </div>
      </main>

      <Template8Footer data={chrome} />
    </div>
  );
}
