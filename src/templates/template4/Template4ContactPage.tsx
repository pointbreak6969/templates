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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { formatBranchHours, getMainBranch } from "@/shared/umarella-helpers";
import type { UmarellaBranch, UmarellaRestaurant } from "@/shared/umarella-types";
import type { Template4ChromeData } from "./data";
import { Template4Footer } from "./Template4Footer";
import { Template4Header } from "./Template4Header";
import { Template4PageBanner } from "./Template4PageBanner";
import { Template4SectionHeading } from "./Template4SectionHeading";

interface Template4ContactPageProps {
  chrome: Template4ChromeData;
  restaurant: UmarellaRestaurant;
  whatsapp: { phone: string; message?: string } | null;
  faq: { title: string; items: { question: string; answer: string }[] } | null;
}

interface ContactFormDraft {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const FALLBACK_LOCATION = { latitude: 38.7103, longitude: -9.1369 };

function getEmbedUrl(branch: UmarellaBranch): string {
  if (branch.mapEmbedUrl) return branch.mapEmbedUrl;
  const { latitude, longitude } = branch.location ?? FALLBACK_LOCATION;
  return `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${latitude},${longitude}!6i15`;
}

export function Template4ContactPage({
  chrome,
  restaurant,
  whatsapp,
  faq,
}: Template4ContactPageProps) {
  const visibleBranches = restaurant.branches.filter(
    (b) => b.onWebsite !== false
  );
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
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(draft);
  };

  const bannerImage =
    restaurant.images[0]?.url ?? restaurant.coverUrl ?? "";

  const cities = Array.from(
    new Set(
      visibleBranches
        .map((branch) => branch.address.city?.trim())
        .filter((city): city is string => Boolean(city))
    )
  );
  const bannerSubtitle =
    cities.length > 0
      ? `Visit our ${cities.join(" or ")} dining rooms, send us a message, or browse common questions.`
      : "Send us a message or browse common questions.";

  return (
    <div id="top" className="min-h-screen w-full bg-white text-[#666666]">
      <Template4Header data={chrome} />

      <Template4PageBanner
        title="Contact Us"
        subtitle={bannerSubtitle}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-6 py-16 sm:py-24">
        {/* Contact Info Strip */}
        <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(mainBranch.address.line1 ||
            mainBranch.address.city ||
            mainBranch.address.postalCode) && (
            <div className="border border-[#e5e5e5] bg-[#fafafa] p-6">
              <span className="flex size-10 items-center justify-center rounded-full bg-[#e52b34] text-white">
                <MapPin className="size-4" />
              </span>
              <h2 className="mt-4 text-sm font-bold tracking-wider text-black uppercase">
                Address
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#666666]">
                {[
                  mainBranch.address.line1,
                  [mainBranch.address.postalCode, mainBranch.address.city]
                    .filter(Boolean)
                    .join(" "),
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>
          )}

          {mainBranch.phone && (
            <div className="border border-[#e5e5e5] bg-[#fafafa] p-6">
              <span className="flex size-10 items-center justify-center rounded-full bg-[#e52b34] text-white">
                <Phone className="size-4" />
              </span>
              <h2 className="mt-4 text-sm font-bold tracking-wider text-black uppercase">
                Phone
              </h2>
              <a
                href={`tel:${mainBranch.phone}`}
                className="mt-1.5 inline-block text-sm font-semibold text-black tabular-nums hover:text-[#e52b34]"
              >
                {mainBranch.phone}
              </a>
            </div>
          )}

          {mainBranch.email && (
            <div className="border border-[#e5e5e5] bg-[#fafafa] p-6">
              <span className="flex size-10 items-center justify-center rounded-full bg-[#e52b34] text-white">
                <Mail className="size-4" />
              </span>
              <h2 className="mt-4 text-sm font-bold tracking-wider text-black uppercase">
                Email
              </h2>
              <a
                href={`mailto:${mainBranch.email}`}
                className="mt-1.5 inline-block text-sm font-semibold text-black hover:text-[#e52b34]"
              >
                {mainBranch.email}
              </a>
            </div>
          )}

          {mainHours.length > 0 && (
            <div className="border border-[#e5e5e5] bg-[#fafafa] p-6">
              <span className="flex size-10 items-center justify-center rounded-full bg-[#e52b34] text-white">
                <Clock className="size-4" />
              </span>
              <h2 className="mt-4 text-sm font-bold tracking-wider text-black uppercase">
                Hours
              </h2>
              <p className="mt-1.5 text-sm text-[#666666] tabular-nums">
                {mainHours[0].label}: {mainHours[0].value}
              </p>
            </div>
          )}
        </section>

        {/* Map + Form Split */}
        <section className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {mappableBranches.length > 0 && (
            <div className="lg:col-span-6">
              <Tabs defaultValue={mappableBranches[0].id} className="w-full">
                <TabsList className="mb-4 flex h-auto w-full flex-wrap justify-start gap-1.5 rounded-[2px] bg-[#fafafa] p-1 group-data-horizontal/tabs:h-auto">
                  {mappableBranches.map((branch) => (
                    <TabsTrigger
                      key={branch.id}
                      value={branch.id}
                      className="h-auto rounded-[2px] px-4 py-2 text-xs font-semibold tracking-wider text-black/65 uppercase data-active:bg-[#e52b34] data-active:text-white data-active:shadow-none"
                    >
                      {branch.name}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {mappableBranches.map((branch) => {
                  const mapsUrl = branch.location
                    ? `https://www.google.com/maps?q=${branch.location.latitude},${branch.location.longitude}`
                    : null;

                  return (
                    <TabsContent key={branch.id} value={branch.id}>
                      <div className="overflow-hidden border border-[#e5e5e5] bg-[#fafafa]">
                        <iframe
                          src={getEmbedUrl(branch)}
                          title={`Google Map for ${branch.name}`}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          className="block h-[380px] w-full border-0"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e5e5] bg-white px-5 py-3.5 text-xs">
                          <span className="font-medium text-black">
                            {branch.address.line1}, {branch.address.city}
                          </span>
                          {mapsUrl && (
                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-[#e52b34] hover:underline"
                            >
                              <span>Open in Maps</span>
                              <ExternalLink className="size-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </TabsContent>
                  );
                })}
              </Tabs>
            </div>
          )}

          <div className="lg:col-span-6">
            <Card className="gap-0 rounded-[2px] border border-[#e5e5e5] bg-[#fafafa] py-0 shadow-none ring-0">
              <CardHeader className="border-b border-[#e5e5e5] bg-white px-6 py-5">
                <CardTitle className="text-2xl font-bold text-black">
                  Send us a message
                </CardTitle>
              </CardHeader>

              <CardContent className="p-6">
                {submitted ? (
                  <div className="flex flex-col gap-4 border border-[#e5e5e5] bg-white p-5">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#e52b34]" />
                      <div>
                        <p className="font-bold text-black">Message received</p>
                        <p className="mt-1 text-sm text-[#666666]">
                          Thank you, {submitted.name}. Our team will reply to{" "}
                          {submitted.email} shortly.
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setSubmitted(null);
                        setDraft({
                          name: "",
                          email: "",
                          subject: "",
                          message: "",
                        });
                      }}
                      className="h-10 w-fit rounded-[2px] border-black/20 text-xs font-semibold tracking-wider uppercase"
                    >
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="t4-contact-name">Your name</Label>
                        <Input
                          id="t4-contact-name"
                          required
                          placeholder="Ana Silva"
                          value={draft.name}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }))
                          }
                          className="h-12 rounded-[2px] border-black/15 bg-white"
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label htmlFor="t4-contact-email">Your email</Label>
                        <Input
                          id="t4-contact-email"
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
                          className="h-12 rounded-[2px] border-black/15 bg-white"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label htmlFor="t4-contact-subject">Subject</Label>
                      <Input
                        id="t4-contact-subject"
                        required
                        placeholder="Table inquiry, private event, or feedback"
                        value={draft.subject}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            subject: e.target.value,
                          }))
                        }
                        className="h-12 rounded-[2px] border-black/15 bg-white"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label htmlFor="t4-contact-message">Message</Label>
                      <Textarea
                        id="t4-contact-message"
                        rows={5}
                        required
                        placeholder="Tell us about your visit or question..."
                        value={draft.message}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            message: e.target.value,
                          }))
                        }
                        className="rounded-[2px] border-black/15 bg-white"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Button
                        type="submit"
                        className="h-12 rounded-[2px] border border-[#e52b34] bg-[#e52b34] px-8 text-sm font-medium text-white shadow-none hover:bg-transparent hover:text-[#e52b34]"
                      >
                        Send Message
                      </Button>

                      {whatsappUrl && (
                        <Button
                          asChild
                          variant="outline"
                          className="h-12 rounded-[2px] border-black/20 bg-white px-6 text-sm font-medium text-black shadow-none hover:border-[#e52b34] hover:text-[#e52b34]"
                        >
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2"
                          >
                            <MessageCircle className="size-4 text-[#e52b34]" />
                            <span>WhatsApp</span>
                          </a>
                        </Button>
                      )}
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* All Branches */}
        {visibleBranches.length > 0 && (
          <section>
            <Template4SectionHeading
              eyebrow="Locations"
              title="Our Dining Rooms"
              className="mb-12"
            />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {visibleBranches.map((branch) => {
              const hours = formatBranchHours(branch);
              return (
                <Card
                  key={branch.id}
                  className="flex flex-col justify-between gap-0 rounded-[2px] border border-[#e5e5e5] bg-[#fafafa] py-0 shadow-none ring-0"
                >
                  <CardHeader className="border-b border-[#e5e5e5] bg-white px-6 py-5">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-xl font-bold text-black">
                        {branch.name}
                      </CardTitle>
                      {branch.isDefault && (
                        <Badge className="rounded-[2px] bg-[#e52b34] text-[10px] font-semibold text-white uppercase">
                          Main
                        </Badge>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="flex flex-1 flex-col justify-between gap-5 p-6 text-sm">
                    <div className="space-y-4">
                      <p className="leading-relaxed text-[#666666]">
                        {branch.address.line1}
                        {branch.address.line2 ? `, ${branch.address.line2}` : ""}
                        <br />
                        {branch.address.postalCode} {branch.address.city}
                      </p>

                      {branch.phone && (
                        <a
                          href={`tel:${branch.phone}`}
                          className="inline-block font-semibold text-black tabular-nums hover:text-[#e52b34]"
                        >
                          {branch.phone}
                        </a>
                      )}

                      <Separator className="bg-[#e5e5e5]" />

                      <dl className="space-y-1.5 text-xs">
                        {hours.map((entry) => (
                          <div
                            key={entry.label}
                            className="flex items-center justify-between gap-3"
                          >
                            <dt className="font-semibold text-black/75">
                              {entry.label}
                            </dt>
                            <dd className="text-[#666666] tabular-nums">
                              {entry.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    {branch.booking.enabled && chrome.reserveHref ? (
                      <Button
                        asChild
                        className="h-10 w-full rounded-[2px] border border-[#e52b34] bg-[#e52b34] text-xs font-semibold tracking-wider text-white uppercase shadow-none hover:bg-transparent hover:text-[#e52b34]"
                      >
                        <Link
                          href={`${chrome.basePath}/reserve?branch=${branch.slug}`}
                          className="inline-flex items-center justify-center gap-2"
                        >
                          <Calendar className="size-3.5" />
                          <span>
                            Book {branch.address.city || branch.name}
                          </span>
                        </Link>
                      </Button>
                    ) : (
                      <p className="border border-dashed border-[#e5e5e5] bg-white py-2 text-center text-xs font-medium text-[#666666]">
                        Walk-in counter service
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
        )}

        {/* FAQ */}
        {faq && faq.items.length > 0 && (
          <section className="mx-auto w-full max-w-3xl">
            <Template4SectionHeading
              eyebrow="Questions"
              title={faq.title}
              className="mb-10"
            />
            <Accordion
              type="single"
              collapsible
              className="w-full border border-[#e5e5e5] bg-[#fafafa] px-6"
            >
              {faq.items.map((item, idx) => (
                <AccordionItem
                  key={idx}
                  value={`t4-contact-faq-${idx}`}
                  className="border-[#e5e5e5]"
                >
                  <AccordionTrigger className="py-5 text-left text-base font-semibold text-black hover:text-[#e52b34] hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-sm leading-relaxed text-[#666666]">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        )}
      </main>

      <Template4Footer data={chrome} />
    </div>
  );
}
