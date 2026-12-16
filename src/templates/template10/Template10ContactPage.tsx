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
import type { Template10ChromeData } from "./data";
import { Template10Footer } from "./Template10Footer";
import { Template10Header } from "./Template10Header";
import { Template10PageBanner } from "./Template10PageBanner";

interface Template10ContactPageProps {
  chrome: Template10ChromeData;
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

export function Template10ContactPage({
  chrome,
  restaurant,
  bannerImage,
  whatsapp,
  faq,
}: Template10ContactPageProps) {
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
    <div
      id="top"
      className="t10-root flex min-h-screen w-full flex-col bg-[#f2efe7]"
    >
      <Template10Header data={chrome} transparent />

      <Template10PageBanner
        eyebrow="Find Us"
        title="Contact"
        subtitle={`Reach ${restaurant.name} for directions, hours, or private inquiries.`}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-6 py-20 sm:px-8 lg:py-24">
          {mappableBranches.length > 0 && (
            <div className="mb-16">
              <Tabs defaultValue={mappableBranches[0]?.id} className="w-full">
                {mappableBranches.length > 1 && (
                  <TabsList className="mb-5 flex h-auto w-full flex-wrap justify-start gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto sm:w-fit">
                    {mappableBranches.map((branch) => (
                      <TabsTrigger
                        key={branch.id}
                        value={branch.id}
                        className="h-auto flex-none rounded-[2px] border border-[#ddd6c8] bg-transparent px-4 py-2 text-[13px] font-medium tracking-[0.16em] text-[#4a433b] uppercase shadow-none data-[state=active]:border-[#3b332c] data-[state=active]:bg-[#3b332c] data-[state=active]:text-[#f9f7f2]"
                      >
                        {branch.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                )}

                {mappableBranches.map((branch) => (
                  <TabsContent key={branch.id} value={branch.id} className="mt-0">
                    <div className="overflow-hidden border border-[#ddd6c8] bg-[#e5dfd2]">
                      <iframe
                        src={getEmbedUrl(branch)}
                        title={`${branch.name} map`}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="h-[340px] w-full border-0"
                      />
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          )}

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Branch Details */}
            <div className="space-y-8 lg:col-span-5">
              <div>
                <p className="t10-eyebrow">Dining Room</p>
                <h2 className="t10-serif mt-2 text-3xl font-normal text-[#1e1b18]">
                  {mainBranch.name}
                </h2>
              </div>

              <div className="space-y-4 text-[15px] leading-relaxed text-[#4a433b]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-[#7a7065]" />
                  <div>
                    <p className="text-[#1e1b18]">{mainBranch.address.line1}</p>
                    {mainBranch.address.line2 && (
                      <p>{mainBranch.address.line2}</p>
                    )}
                    <p>
                      {[
                        mainBranch.address.postalCode,
                        mainBranch.address.city,
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    </p>
                  </div>
                </div>

                {mainBranch.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="size-4 shrink-0 text-[#7a7065]" />
                    <a
                      href={`tel:${mainBranch.phone.replace(/\s+/g, "")}`}
                      className="text-[#1e1b18] hover:underline"
                    >
                      {mainBranch.phone}
                    </a>
                  </div>
                )}

                {mainBranch.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="size-4 shrink-0 text-[#7a7065]" />
                    <a
                      href={`mailto:${mainBranch.email}`}
                      className="text-[#1e1b18] hover:underline"
                    >
                      {mainBranch.email}
                    </a>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-[#7a7065]" />
                  <dl className="space-y-1">
                    {formatBranchHours(mainBranch).map((row) => (
                      <div key={row.label} className="flex gap-3">
                        <dt className="w-24 font-medium text-[#1e1b18]">
                          {row.label}
                        </dt>
                        <dd className="tabular-nums">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {chrome.reserveHref && (
                  <Button
                    asChild
                    className="t10-btn-espresso h-10 px-6 shadow-none"
                  >
                    <Link
                      href={chrome.reserveHref}
                      className="inline-flex items-center gap-2"
                    >
                      <Calendar className="size-4" />
                      <span>Book a Table</span>
                    </Link>
                  </Button>
                )}

                {whatsappUrl && (
                  <Button
                    asChild
                    className="t10-btn-slate h-10 px-6 shadow-none"
                  >
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2"
                    >
                      <MessageCircle className="size-4" />
                      <span>WhatsApp</span>
                      <ExternalLink className="size-3.5" />
                    </a>
                  </Button>
                )}
              </div>
            </div>

            {/* Inquiry Form */}
            <div className="border border-[#ddd6c8] bg-[#eae4d7]/40 p-7 sm:p-9 lg:col-span-7">
              <p className="t10-eyebrow">Write to Us</p>
              <h2 className="t10-serif mt-2 text-3xl font-normal text-[#1e1b18]">
                Send an Inquiry
              </h2>

              {submittedName ? (
                <div className="mt-6 border border-[#ddd6c8] bg-[#f2efe7] p-8 text-center">
                  <CheckCircle2 className="mx-auto size-9 text-[#5c7382]" />
                  <p className="t10-serif mt-3 text-2xl text-[#1e1b18]">
                    Thank you, {submittedName}.
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#4a433b]">
                    Your note has been received by our hospitality team.
                  </p>
                  <Button
                    type="button"
                    onClick={() => setSubmittedName(null)}
                    className="t10-btn-espresso mt-6 h-9 px-5 shadow-none"
                  >
                    Send Another Note
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="t10-c-name"
                        className="t10-eyebrow text-[#1e1b18]"
                      >
                        Name
                      </Label>
                      <Input
                        id="t10-c-name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-12 rounded-[2px] border-[#ddd6c8] bg-[#f2efe7] text-[17px] focus-visible:border-[#3b332c] focus-visible:ring-0"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="t10-c-email"
                        className="t10-eyebrow text-[#1e1b18]"
                      >
                        Email
                      </Label>
                      <Input
                        id="t10-c-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-12 rounded-[2px] border-[#ddd6c8] bg-[#f2efe7] text-[17px] focus-visible:border-[#3b332c] focus-visible:ring-0"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="t10-c-phone"
                      className="t10-eyebrow text-[#1e1b18]"
                    >
                      Phone (optional)
                    </Label>
                    <Input
                      id="t10-c-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="h-11 rounded-[2px] border-[#ddd6c8] bg-[#f2efe7] text-[15px] focus-visible:border-[#3b332c] focus-visible:ring-0"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="t10-c-msg"
                      className="t10-eyebrow text-[#1e1b18]"
                    >
                      Message
                    </Label>
                    <Textarea
                      id="t10-c-msg"
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="rounded-[2px] border-[#ddd6c8] bg-[#f2efe7] text-[17px] focus-visible:border-[#3b332c] focus-visible:ring-0"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="t10-btn-espresso h-10 px-6 shadow-none"
                  >
                    Send Message
                  </Button>
                </form>
              )}
            </div>
          </div>

          {faq && faq.items.length > 0 && (
            <div className="mx-auto mt-20 max-w-3xl border-t border-[#ddd6c8] pt-16">
              <div className="text-center">
                <p className="t10-eyebrow">Information</p>
                <h2 className="t10-serif mt-2.5 text-3xl font-normal text-[#1e1b18] sm:text-4xl">
                  {faq.title}
                </h2>
              </div>

              <Accordion type="single" collapsible className="mt-8 w-full">
                {faq.items.map((item, idx) => (
                  <AccordionItem
                    key={item.question}
                    value={`contact-faq-${idx}`}
                    className="border-[#ddd6c8]"
                  >
                    <AccordionTrigger className="t10-serif text-left text-2xl font-normal text-[#1e1b18] hover:no-underline">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-[15px] leading-relaxed text-[#4a433b]">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          )}
        </div>
      </main>

      <Template10Footer data={chrome} />
    </div>
  );
}
