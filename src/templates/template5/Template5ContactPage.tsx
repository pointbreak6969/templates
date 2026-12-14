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
import type { Template5ChromeData } from "./data";
import { Template5Footer } from "./Template5Footer";
import { Template5Header } from "./Template5Header";
import { Template5PageBanner } from "./Template5PageBanner";
import { Template5SectionHeading } from "./Template5SectionHeading";

interface Template5ContactPageProps {
  chrome: Template5ChromeData;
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

export function Template5ContactPage({
  chrome,
  restaurant,
  bannerImage,
  whatsapp,
  faq,
}: Template5ContactPageProps) {
  const visibleBranches = restaurant.branches.filter((b) => b.onWebsite);
  const mappableBranches = visibleBranches.filter(
    (b) => b.mapEmbedUrl || b.location
  );
  const mainBranch = getMainBranch(restaurant);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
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
    setSubject("");
    setMessage("");
  };

  return (
    <div id="top" className="t5-root flex min-h-screen w-full flex-col bg-white">
      <Template5Header data={chrome} />

      <Template5PageBanner
        eyebrow="Get in Touch"
        title="Contact Us"
        subtitle={`Visit ${restaurant.name} or send us a message below.`}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-16 sm:px-10 sm:py-20 lg:px-12">
        {/* Map Tabs (matches allfood-master contact.html map-first band) */}
        {mappableBranches.length > 0 && (
          <div className="mb-16">
            <Tabs defaultValue={mappableBranches[0]?.id} className="w-full">
              {mappableBranches.length > 1 && (
                <TabsList className="mb-5 h-auto flex-wrap gap-2 bg-[#f7f7fd] p-1.5">
                  {mappableBranches.map((branch) => (
                    <TabsTrigger
                      key={branch.id}
                      value={branch.id}
                      className="rounded-[5px] px-4 py-2 text-xs font-medium data-[state=active]:bg-[#ff5600] data-[state=active]:text-white"
                    >
                      {branch.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              )}

              {mappableBranches.map((branch) => (
                <TabsContent key={branch.id} value={branch.id} className="mt-0">
                  <div className="overflow-hidden rounded-[8px] border border-neutral-200 bg-[#f7f7fd]">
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
          </div>
        )}

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left: Message Form */}
          <div className="lg:col-span-7">
            <Template5SectionHeading
              eyebrow="Send a Message"
              title="Get in Touch"
              align="left"
              className="mb-8"
            />

            {submittedName ? (
              <Card className="rounded-[8px] border border-[#ff5600]/30 bg-[#f7f7fd] shadow-none ring-0">
                <CardContent className="flex flex-col items-start gap-4 p-8">
                  <CheckCircle2 className="size-8 text-[#ff5600]" />
                  <h3 className="t5-heading text-2xl font-bold text-[#212025]">
                    Thank you, {submittedName}!
                  </h3>
                  <p className="text-sm text-[#5c5c5c]">
                    Your note for {restaurant.name} has been recorded.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSubmittedName(null)}
                    className="rounded-[5px] border-[#ff5600] text-[#212025] hover:bg-[#ff5600] hover:text-white"
                  >
                    Send Another Message
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="t5-contact-message">Message</Label>
                  <Textarea
                    id="t5-contact-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Enter your message"
                    className="rounded-[6px] border-neutral-200 bg-[#f9f9f9]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="t5-contact-name">Your Name</Label>
                    <Input
                      id="t5-contact-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="h-12 rounded-[6px] border-neutral-200 bg-[#f9f9f9]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="t5-contact-email">Email</Label>
                    <Input
                      id="t5-contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter email address"
                      className="h-12 rounded-[6px] border-neutral-200 bg-[#f9f9f9]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="t5-contact-subject">Subject</Label>
                  <Input
                    id="t5-contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Enter subject"
                    className="h-12 rounded-[6px] border-neutral-200 bg-[#f9f9f9]"
                  />
                </div>

                <Button
                  type="submit"
                  variant="outline"
                  className="h-12 rounded-[5px] border-[#ff5600] bg-transparent px-10 text-sm font-medium tracking-wider text-[#ff5600] uppercase shadow-none hover:bg-[#ff5600] hover:text-white"
                >
                  Send Message
                </Button>
              </form>
            )}
          </div>

          {/* Right: Branch Details & Hours */}
          <div className="space-y-6 lg:col-span-5">
            {(visibleBranches.length > 0 ? visibleBranches : [mainBranch]).map(
              (branch) => {
                const hours = formatBranchHours(branch);
                return (
                  <Card
                    key={branch.id}
                    className="rounded-[8px] border border-neutral-200 bg-[#f7f7fd] shadow-none ring-0"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="t5-heading text-xl font-bold text-[#212025]">
                          {branch.name}
                        </CardTitle>
                        {branch.isDefault && (
                          <Badge className="bg-[#ff5600] text-white">
                            Main
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="text-xs text-[#7e7e7e]">
                        {branch.address.city}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm text-[#5c5c5c]">
                      <div className="flex items-start gap-3">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-[#ff5600]" />
                        <div>
                          <p className="font-medium text-[#212025]">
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
                          <Phone className="size-4 shrink-0 text-[#ff5600]" />
                          <a
                            href={`tel:${branch.phone}`}
                            className="tabular-nums font-medium text-[#212025] hover:text-[#ff5600]"
                          >
                            {branch.phone}
                          </a>
                        </div>
                      )}

                      {branch.email && (
                        <div className="flex items-center gap-3">
                          <Mail className="size-4 shrink-0 text-[#ff5600]" />
                          <a
                            href={`mailto:${branch.email}`}
                            className="font-medium text-[#212025] hover:text-[#ff5600]"
                          >
                            {branch.email}
                          </a>
                        </div>
                      )}

                      {hours.length > 0 && (
                        <div className="flex items-start gap-3 pt-1">
                          <Clock className="mt-0.5 size-4 shrink-0 text-[#ff5600]" />
                          <div className="space-y-1 text-xs">
                            {hours.map((row) => (
                              <p key={row.label}>
                                <strong className="text-[#212025]">
                                  {row.label}:
                                </strong>{" "}
                                <span className="tabular-nums">{row.value}</span>
                              </p>
                            ))}
                          </div>
                        </div>
                      )}

                      {branch.booking.enabled && chrome.reserveHref && (
                        <div className="pt-2">
                          <Button
                            asChild
                            size="sm"
                            className="rounded-[5px] bg-[#ff5600] text-white hover:bg-[#e74d00]"
                          >
                            <Link
                              href={`${chrome.reserveHref}?branch=${branch.slug}`}
                              className="inline-flex items-center gap-2"
                            >
                              <Calendar className="size-3.5" />
                              <span>Reserve at {branch.name}</span>
                            </Link>
                          </Button>
                        </div>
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
                className="h-12 w-full rounded-[6px] border-[#ff5600] text-[#212025] hover:bg-[#ff5600] hover:text-white"
              >
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="size-4" />
                  <span>Message on WhatsApp</span>
                  <ExternalLink className="size-3.5" />
                </a>
              </Button>
            )}
          </div>
        </div>

        {/* Optional FAQ */}
        {faq && faq.items.length > 0 && (
          <section className="mt-20 border-t border-neutral-200 pt-16">
            <Template5SectionHeading
              eyebrow="Answers"
              title={faq.title}
              align="center"
              className="mb-10"
            />
            <Accordion
              type="single"
              collapsible
              className="mx-auto max-w-3xl rounded-[8px] border border-neutral-200 bg-white px-6"
            >
              {faq.items.map((item, idx) => (
                <AccordionItem key={idx} value={`faq-${idx}`}>
                  <AccordionTrigger className="t5-heading text-left text-base font-semibold text-[#212025] hover:text-[#ff5600]">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-[#5c5c5c]">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        )}
      </main>

      <Template5Footer data={chrome} />
    </div>
  );
}
