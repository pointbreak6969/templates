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
import {
  TEMPLATE9_DEMO_IMAGES,
  type Template9ChromeData,
} from "./data";
import { Template9Footer } from "./Template9Footer";
import { Template9Header } from "./Template9Header";
import { Template9PageBanner } from "./Template9PageBanner";
import { Template9SectionHeading } from "./Template9SectionHeading";

interface Template9ContactPageProps {
  chrome: Template9ChromeData;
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

export function Template9ContactPage({
  chrome,
  restaurant,
  bannerImage,
  whatsapp,
  faq,
}: Template9ContactPageProps) {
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
    <div id="top" className="t9-root flex min-h-screen w-full flex-col bg-white">
      <Template9Header data={chrome} />

      <Template9PageBanner
        eyebrow="Find Us"
        title="Contact"
        subtitle={`Reach ${restaurant.name} for directions, hours, or private events.`}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="flex-1 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-10 lg:py-24">
          {mappableBranches.length > 0 && (
            <div className="mb-16">
              <Tabs defaultValue={mappableBranches[0]?.id} className="w-full">
                {mappableBranches.length > 1 && (
                  <TabsList className="mb-5 flex h-auto w-full flex-wrap justify-start gap-2 bg-[#f5f5f5] p-1.5 group-data-horizontal/tabs:h-auto sm:w-fit">
                    {mappableBranches.map((branch) => (
                      <TabsTrigger
                        key={branch.id}
                        value={branch.id}
                        className="t9-serif h-auto flex-none rounded px-4 py-2 text-xs font-bold tracking-[1.5px] text-black uppercase data-[state=active]:bg-[#fb6e14] data-[state=active]:text-white"
                      >
                        {branch.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                )}

                {mappableBranches.map((branch) => (
                  <TabsContent key={branch.id} value={branch.id} className="mt-0">
                    <div className="overflow-hidden border border-[#e6e6e6] bg-[#f5f5f5]">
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
              <Template9SectionHeading
                title="Send Us a Message"
                iconUrl={TEMPLATE9_DEMO_IMAGES.icons.contactCoffee}
                tone="light"
                align="left"
                className="mb-8"
              />

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label
                      htmlFor="t9-contact-name"
                      className="text-xs font-bold tracking-[1.5px] text-black uppercase"
                    >
                      Name
                    </Label>
                    <Input
                      id="t9-contact-name"
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your name"
                      className="t9-body h-[54px] rounded border-2 border-black/10 bg-transparent px-4 text-base font-light text-black shadow-none focus-visible:border-[#fb6e14] focus-visible:ring-0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="t9-contact-email"
                      className="text-xs font-bold tracking-[1.5px] text-black uppercase"
                    >
                      Email
                    </Label>
                    <Input
                      id="t9-contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="t9-body h-[54px] rounded border-2 border-black/10 bg-transparent px-4 text-base font-light text-black shadow-none focus-visible:border-[#fb6e14] focus-visible:ring-0"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="t9-contact-phone"
                    className="text-xs font-bold tracking-[1.5px] text-black uppercase"
                  >
                    Phone (optional)
                  </Label>
                  <Input
                    id="t9-contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="+351 000 000 000"
                    className="t9-body h-[54px] rounded border-2 border-black/10 bg-transparent px-4 text-base font-light text-black shadow-none focus-visible:border-[#fb6e14] focus-visible:ring-0"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="t9-contact-message"
                    className="text-xs font-bold tracking-[1.5px] text-black uppercase"
                  >
                    Message
                  </Label>
                  <Textarea
                    id="t9-contact-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Private dining dates, dietary notes, or general questions..."
                    className="t9-body rounded border-2 border-black/10 bg-transparent p-4 text-base font-light text-black shadow-none focus-visible:border-[#fb6e14] focus-visible:ring-0"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Button
                    type="submit"
                    className="t9-btn h-auto px-8 py-4 shadow-none"
                  >
                    Send Message
                  </Button>

                  {whatsappUrl && (
                    <Button
                      asChild
                      variant="outline"
                      className="t9-btn-outline h-auto px-6 py-4 shadow-none"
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
                  <p className="t9-body inline-flex items-center gap-2 text-sm text-black">
                    <CheckCircle2 className="size-4 text-[#fb6e14]" />
                    Thank you, {submittedName}. Our team will reply shortly.
                  </p>
                )}
              </form>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="t9-event-card border border-[#e6e6e6] p-9">
                <div className="relative z-10">
                  <h3 className="t9-serif text-2xl font-normal italic text-black">
                    {mainBranch.name}
                  </h3>

                  <div className="t9-body mt-6 space-y-5 text-sm font-light text-[#5e493a]">
                    {mainBranch.address.line1 && (
                      <div className="flex items-start gap-3">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-[#fb6e14]" />
                        <div>
                          <p className="font-normal text-black">
                            {mainBranch.address.line1}
                          </p>
                          <p className="text-xs text-[#808080]">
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
                        <Phone className="size-4 shrink-0 text-[#fb6e14]" />
                        <a
                          href={`tel:${mainBranch.phone}`}
                          className="tabular-nums hover:text-[#fb6e14]"
                        >
                          {mainBranch.phone}
                        </a>
                      </div>
                    )}

                    {mainBranch.email && (
                      <div className="flex items-center gap-3">
                        <Mail className="size-4 shrink-0 text-[#fb6e14]" />
                        <a
                          href={`mailto:${mainBranch.email}`}
                          className="hover:text-[#fb6e14]"
                        >
                          {mainBranch.email}
                        </a>
                      </div>
                    )}

                    <div className="border-t border-dotted border-[#cccccc] pt-5">
                      <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[1.5px] text-black uppercase">
                        <Clock className="size-4 text-[#fb6e14]" />
                        Opening Hours
                      </p>
                      <div className="space-y-1.5 text-xs">
                        {formatBranchHours(mainBranch).map((row) => (
                          <div
                            key={row.label}
                            className="flex justify-between gap-4"
                          >
                            <span className="font-normal text-black">
                              {row.label}
                            </span>
                            <span className="text-[#808080] tabular-nums">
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
                      className="t9-btn mt-7 h-auto w-full py-3.5 shadow-none"
                    >
                      <Link
                        href={chrome.reserveHref}
                        className="inline-flex items-center justify-center gap-2"
                      >
                        <Calendar className="size-4" />
                        <span>Reserve a Table</span>
                      </Link>
                    </Button>
                  )}
                </div>
              </div>

              {visibleBranches.length > 1 && (
                <div className="space-y-4">
                  {visibleBranches.map((branch) => (
                    <div
                      key={branch.id}
                      className="border border-[#e6e6e6] bg-[#f5f5f5] p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="t9-serif text-lg font-normal italic text-black">
                          {branch.name}
                        </h4>
                        {branch.booking.enabled && chrome.reserveHref && (
                          <Badge className="rounded bg-[#faebcd] text-[10px] text-[#fb6e14]">
                            Reservations
                          </Badge>
                        )}
                      </div>
                      <p className="t9-body mt-1 text-xs font-light text-[#5e493a]">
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
                            className="inline-flex items-center gap-1 text-[#fb6e14] hover:text-black"
                          >
                            <span>Directions</span>
                            <ExternalLink className="size-3" />
                          </a>
                        )}
                        {branch.booking.enabled && chrome.reserveHref && (
                          <Link
                            href={`${chrome.reserveHref}?branch=${branch.slug}`}
                            className="text-black underline-offset-4 hover:text-[#fb6e14] hover:underline"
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
            <div className="mt-20 border-t border-dotted border-[#cccccc] pt-16">
              <Template9SectionHeading
                title={faq.title}
                tone="light"
                className="mb-10"
              />
              <div className="mx-auto max-w-3xl">
                <Accordion type="single" collapsible>
                  {faq.items.map((item, idx) => (
                    <AccordionItem
                      key={idx}
                      value={`contact-faq-${idx}`}
                      className="border-[#e6e6e6]"
                    >
                      <AccordionTrigger className="t9-serif py-5 text-left text-lg font-normal text-black hover:text-[#fb6e14] hover:no-underline">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="t9-body text-sm leading-relaxed font-light text-[#5e493a]">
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

      <Template9Footer data={chrome} />
    </div>
  );
}
