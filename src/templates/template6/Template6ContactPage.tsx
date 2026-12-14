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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { formatBranchHours, getMainBranch } from "@/shared/umarella-helpers";
import type { UmarellaBranch, UmarellaRestaurant } from "@/shared/umarella-types";
import type { Template6ChromeData } from "./data";
import { Template6Footer } from "./Template6Footer";
import { Template6Header } from "./Template6Header";
import { Template6PageBanner } from "./Template6PageBanner";
import { Template6SectionHeading } from "./Template6SectionHeading";

interface Template6ContactPageProps {
  chrome: Template6ChromeData;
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

export function Template6ContactPage({
  chrome,
  restaurant,
  bannerImage,
  whatsapp,
  faq,
}: Template6ContactPageProps) {
  const visibleBranches = restaurant.branches.filter((b) => b.onWebsite);
  const mappableBranches = visibleBranches.filter(
    (b) => b.mapEmbedUrl || b.location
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
    <div id="top" className="t6-root flex min-h-screen w-full flex-col bg-white">
      <Template6Header data={chrome} />

      <Template6PageBanner
        scriptEyebrow="Find Us"
        title="Contact"
        subtitle={`Reach ${restaurant.name} for directions, hours, or private inquiries.`}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="t6-pattern-light flex-1 px-6 py-20 sm:px-10 lg:px-12">
        <div className="mx-auto max-w-7xl">
          {mappableBranches.length > 0 && (
            <div className="mb-16">
              <Tabs defaultValue={mappableBranches[0]?.id} className="w-full">
                {mappableBranches.length > 1 && (
                  <TabsList className="mb-5 h-auto flex-wrap gap-2 bg-white p-1.5">
                    {mappableBranches.map((branch) => (
                      <TabsTrigger
                        key={branch.id}
                        value={branch.id}
                        className="rounded-[8px] px-4 py-2 text-xs tracking-wider uppercase data-[state=active]:bg-[#111111] data-[state=active]:text-white"
                      >
                        {branch.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                )}

                {mappableBranches.map((branch) => (
                  <TabsContent key={branch.id} value={branch.id} className="mt-0">
                    <div className="overflow-hidden rounded-[10px] border-2 border-[#d9d9d9] bg-white">
                      <iframe
                        src={getEmbedUrl(branch)}
                        title={`Map for ${branch.name}`}
                        className="h-[400px] w-full border-0"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          )}

          <div className="mb-16 text-center">
            <Template6SectionHeading
              scriptEyebrow="Send Us"
              title="A Message"
              align="center"
            />
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {submittedName ? (
                <Card className="rounded-[10px] border-2 border-[#d9d9d9] bg-white shadow-none ring-0">
                  <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
                    <CheckCircle2 className="size-10 text-[#ec1d25]" />
                    <h3 className="t6-display text-2xl font-bold tracking-wider text-[#222222] uppercase">
                      Thank You, {submittedName}
                    </h3>
                    <p className="text-sm text-[#666666]">
                      Your message for {restaurant.name} has been recorded.
                    </p>
                    <Button
                      type="button"
                      onClick={() => setSubmittedName(null)}
                      className="rounded-[10px] bg-[#111111] px-8 text-xs tracking-widest text-white uppercase hover:bg-[#ec1d25]"
                    >
                      Send Another
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="rounded-[10px] bg-white p-6 shadow-sm sm:p-10"
                >
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="t6-c-name" className="text-xs uppercase">
                        Name
                      </Label>
                      <Input
                        id="t6-c-name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Name"
                        className="h-12 rounded-[10px] border-2 border-[#d9d9d9] bg-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="t6-c-email" className="text-xs uppercase">
                        Email
                      </Label>
                      <Input
                        id="t6-c-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email"
                        className="h-12 rounded-[10px] border-2 border-[#d9d9d9] bg-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="t6-c-phone" className="text-xs uppercase">
                        Phone
                      </Label>
                      <Input
                        id="t6-c-phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Phone"
                        className="h-12 rounded-[10px] border-2 border-[#d9d9d9] bg-white"
                      />
                    </div>
                  </div>

                  <div className="mt-5 space-y-1.5">
                    <Label htmlFor="t6-c-msg" className="text-xs uppercase">
                      Message
                    </Label>
                    <Textarea
                      id="t6-c-msg"
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Message"
                      className="rounded-[10px] border-2 border-[#d9d9d9] bg-white"
                    />
                  </div>

                  <div className="mt-6 flex justify-center">
                    <Button
                      type="submit"
                      className="h-11 rounded-[10px] bg-[#111111] px-10 text-xs font-normal tracking-widest text-white uppercase shadow-none hover:bg-[#ec1d25]"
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
                    <Card
                      key={branch.id}
                      className="rounded-[10px] border border-[#e6e6e6] bg-white shadow-none ring-0"
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between gap-2">
                          <CardTitle className="t6-display text-lg font-medium tracking-wider text-[#222222] uppercase">
                            {branch.name}
                          </CardTitle>
                          {branch.isDefault && (
                            <Badge className="bg-[#ec1d25] text-white">
                              Main
                            </Badge>
                          )}
                        </div>
                        <CardDescription className="text-xs">
                          {branch.address.city}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4 text-sm text-[#666666]">
                        <div className="flex items-start gap-3">
                          <MapPin className="mt-0.5 size-4 shrink-0 text-[#ec1d25]" />
                          <div>
                            <p className="font-medium text-[#222222]">
                              {branch.address.line1}
                            </p>
                            {branch.address.line2 && <p>{branch.address.line2}</p>}
                            <p>
                              {[branch.address.city, branch.address.postalCode]
                                .filter(Boolean)
                                .join(" ")}
                            </p>
                          </div>
                        </div>

                        {branch.phone && (
                          <div className="flex items-center gap-3">
                            <Phone className="size-4 shrink-0 text-[#ec1d25]" />
                            <a
                              href={`tel:${branch.phone}`}
                              className="tabular-nums font-medium text-[#222222] hover:text-[#ec1d25]"
                            >
                              {branch.phone}
                            </a>
                          </div>
                        )}

                        {branch.email && (
                          <div className="flex items-center gap-3">
                            <Mail className="size-4 shrink-0 text-[#ec1d25]" />
                            <a
                              href={`mailto:${branch.email}`}
                              className="font-medium text-[#222222] hover:text-[#ec1d25]"
                            >
                              {branch.email}
                            </a>
                          </div>
                        )}

                        {hours.length > 0 && (
                          <div className="flex items-start gap-3">
                            <Clock className="mt-0.5 size-4 shrink-0 text-[#ec1d25]" />
                            <div className="space-y-1 text-xs">
                              {hours.map((row) => (
                                <p key={row.label}>
                                  <strong className="text-[#222222]">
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
                            className="rounded-[10px] bg-[#111111] text-xs tracking-wider text-white uppercase hover:bg-[#ec1d25]"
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
                      </CardContent>
                    </Card>
                  );
                }
              )}

              {whatsappUrl && (
                <Button
                  asChild
                  variant="outline"
                  className="h-12 w-full rounded-[10px] border-2 border-[#d9d9d9] bg-white text-xs tracking-widest text-[#222222] uppercase hover:border-[#ec1d25] hover:text-[#ec1d25]"
                >
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="size-4 text-[#ec1d25]" />
                    <span>WhatsApp Concierge</span>
                    <ExternalLink className="size-3.5" />
                  </a>
                </Button>
              )}
            </div>
          </div>

          {faq && faq.items.length > 0 && (
            <section className="mt-20">
              <Template6SectionHeading
                scriptEyebrow="Answers"
                title={faq.title}
                align="center"
                className="mb-10"
              />
              <Accordion
                type="single"
                collapsible
                className="mx-auto max-w-3xl rounded-[10px] border border-[#e6e6e6] bg-white px-6"
              >
                {faq.items.map((item, idx) => (
                  <AccordionItem key={idx} value={`t6-faq-${idx}`}>
                    <AccordionTrigger className="t6-display text-left text-sm font-medium tracking-wider text-[#222222] uppercase hover:text-[#ec1d25]">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-relaxed text-[#666666]">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          )}
        </div>
      </main>

      <Template6Footer data={chrome} />
    </div>
  );
}
