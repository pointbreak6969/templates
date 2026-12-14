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
import type { Template7ChromeData } from "./data";
import { Template7Footer } from "./Template7Footer";
import { Template7Header } from "./Template7Header";
import { Template7PageBanner } from "./Template7PageBanner";
import { Template7Reveal } from "./Template7Reveal";
import { Template7SectionHeading } from "./Template7SectionHeading";

interface Template7ContactPageProps {
  chrome: Template7ChromeData;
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

export function Template7ContactPage({
  chrome,
  restaurant,
  bannerImage,
  whatsapp,
  faq,
}: Template7ContactPageProps) {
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
    <div id="top" className="t7-root flex min-h-screen w-full flex-col bg-white">
      <Template7Header data={chrome} />

      <Template7PageBanner
        eyebrow="Find Us"
        title="Contact"
        subtitle={`Reach ${restaurant.name} for directions, hours, or private events.`}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="flex-1 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-12">
          {mappableBranches.length > 0 && (
            <Template7Reveal variant="up" className="mb-16">
              <Tabs defaultValue={mappableBranches[0]?.id} className="w-full">
                {mappableBranches.length > 1 && (
                  <TabsList className="mb-5 h-auto w-full flex-wrap justify-start gap-2 bg-[#FFFCF8] p-1.5 group-data-horizontal/tabs:h-auto sm:w-fit">
                    {mappableBranches.map((branch) => (
                      <TabsTrigger
                        key={branch.id}
                        value={branch.id}
                        className="h-auto flex-none rounded-full px-4 py-2 text-xs tracking-wider uppercase data-[state=active]:bg-[#d4a762] data-[state=active]:text-white"
                      >
                        {branch.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                )}

                {mappableBranches.map((branch) => (
                  <TabsContent key={branch.id} value={branch.id} className="mt-0">
                    <div className="overflow-hidden rounded-lg border border-[#e9e2d6]">
                      <iframe
                        src={getEmbedUrl(branch)}
                        title={`Map for ${branch.name}`}
                        className="h-[380px] w-full border-0"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </Template7Reveal>
          )}

          <Template7Reveal variant="up">
            <Template7SectionHeading
              eyebrow="Send Us"
              title="A Message"
              className="mb-12"
            />
          </Template7Reveal>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {submittedName ? (
                <div className="flex flex-col items-center rounded-lg border border-[#e9e2d6] bg-[#FFFCF8] p-10 text-center">
                  <CheckCircle2 className="size-12 text-[#d4a762]" />
                  <h3 className="t7-script mt-3 text-3xl text-[#050709]">
                    Thank You, {submittedName}
                  </h3>
                  <p className="mt-2 text-sm text-[#7d7468]">
                    Your message for {restaurant.name} has been recorded.
                  </p>
                  <Button
                    type="button"
                    onClick={() => setSubmittedName(null)}
                    className="t7-btn mt-6 h-11 px-7 text-xs tracking-wider uppercase shadow-none"
                  >
                    Send Another
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="rounded-lg bg-[#FFFCF8] p-6 shadow-[0_0_30px_rgba(0,0,0,0.05)] sm:p-10"
                >
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="t7-c-name" className="text-xs font-semibold uppercase">
                        Name
                      </Label>
                      <Input
                        id="t7-c-name"
                        required
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Name"
                        className="h-12 rounded-md border-[#d4a762] bg-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="t7-c-email" className="text-xs font-semibold uppercase">
                        Email
                      </Label>
                      <Input
                        id="t7-c-email"
                        type="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="Email"
                        className="h-12 rounded-md border-[#d4a762] bg-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="t7-c-phone" className="text-xs font-semibold uppercase">
                        Phone
                      </Label>
                      <Input
                        id="t7-c-phone"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="Phone"
                        className="h-12 rounded-md border-[#d4a762] bg-white"
                      />
                    </div>
                  </div>

                  <div className="mt-5 space-y-1.5">
                    <Label htmlFor="t7-c-msg" className="text-xs font-semibold uppercase">
                      Message
                    </Label>
                    <Textarea
                      id="t7-c-msg"
                      required
                      rows={5}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Message"
                      className="rounded-md border-[#d4a762] bg-white"
                    />
                  </div>

                  <div className="mt-6 flex justify-center">
                    <Button
                      type="submit"
                      className="t7-btn h-12 px-10 text-sm shadow-none"
                    >
                      Submit
                    </Button>
                  </div>
                </form>
              )}
            </div>

            <div className="space-y-6 lg:col-span-5">
              {(visibleBranches.length > 0 ? visibleBranches : [mainBranch]).map(
                (branch) => {
                  const hours = formatBranchHours(branch);
                  return (
                    <Template7Reveal key={branch.id} variant="right">
                      <div className="rounded-lg border border-[#e9e2d6] bg-white p-6">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-lg font-bold text-[#050709]">
                            {branch.name}
                          </h3>
                          {branch.isDefault && (
                            <Badge className="bg-[#d4a762] text-white">
                              Main
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#a2988a]">
                          {branch.address.city}
                        </p>

                        <div className="mt-4 space-y-4 text-sm text-[#7d7468]">
                          <div className="flex items-start gap-3">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-[#d4a762]" />
                            <div>
                              <p className="font-semibold text-[#050709]">
                                {branch.address.line1}
                              </p>
                              {branch.address.line2 && (
                                <p>{branch.address.line2}</p>
                              )}
                              <p>
                                {[branch.address.city, branch.address.postalCode]
                                  .filter(Boolean)
                                  .join(" ")}
                              </p>
                            </div>
                          </div>

                          {branch.phone && (
                            <div className="flex items-center gap-3">
                              <Phone className="size-4 shrink-0 text-[#d4a762]" />
                              <a
                                href={`tel:${branch.phone}`}
                                className="font-semibold text-[#050709] hover:text-[#d4a762]"
                              >
                                {branch.phone}
                              </a>
                            </div>
                          )}

                          {branch.email && (
                            <div className="flex items-center gap-3">
                              <Mail className="size-4 shrink-0 text-[#d4a762]" />
                              <a
                                href={`mailto:${branch.email}`}
                                className="font-semibold text-[#050709] hover:text-[#d4a762]"
                              >
                                {branch.email}
                              </a>
                            </div>
                          )}

                          {hours.length > 0 && (
                            <div className="flex items-start gap-3">
                              <Clock className="mt-0.5 size-4 shrink-0 text-[#d4a762]" />
                              <div className="space-y-1 text-xs">
                                {hours.map((row) => (
                                  <p key={row.label}>
                                    <strong className="text-[#050709]">
                                      {row.label}:
                                    </strong>{" "}
                                    <span className="tabular-nums">
                                      {row.value}
                                    </span>
                                  </p>
                                ))}
                              </div>
                            </div>
                          )}

                          {branch.booking.enabled && chrome.reserveHref && (
                            <Button
                              asChild
                              size="sm"
                              className="t7-btn text-xs tracking-wider uppercase shadow-none"
                            >
                              <Link
                                href={`${chrome.reserveHref}?branch=${branch.slug}`}
                                className="inline-flex items-center gap-2"
                              >
                                <Calendar className="size-3.5" />
                                <span>Book {branch.name}</span>
                              </Link>
                            </Button>
                          )}
                        </div>
                      </div>
                    </Template7Reveal>
                  );
                }
              )}

              {whatsappUrl && (
                <Button
                  asChild
                  variant="outline"
                  className="t7-btn-outline h-12 w-full rounded-full text-xs font-semibold tracking-wider uppercase shadow-none"
                >
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="size-4" />
                    <span>WhatsApp Concierge</span>
                    <ExternalLink className="size-3.5" />
                  </a>
                </Button>
              )}
            </div>
          </div>

          {faq && faq.items.length > 0 && (
            <section className="mt-20">
              <Template7Reveal variant="up">
                <Template7SectionHeading
                  eyebrow="Answers"
                  title={faq.title}
                  className="mb-10"
                />
              </Template7Reveal>
              <Accordion
                type="single"
                collapsible
                className="mx-auto max-w-3xl rounded-lg border border-[#e9e2d6] bg-white px-6"
              >
                {faq.items.map((item, idx) => (
                  <AccordionItem key={idx} value={`t7-faq-${idx}`}>
                    <AccordionTrigger className="t7-faq-trigger text-left text-sm font-semibold text-[#050709] hover:text-[#d4a762]">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-relaxed text-[#7d7468]">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          )}
        </div>
      </main>

      <Template7Footer data={chrome} />
    </div>
  );
}
