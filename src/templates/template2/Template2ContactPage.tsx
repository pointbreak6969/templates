"use client";

import { useMemo, useState, type FormEvent } from "react";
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
import { Template2Motion, Template2TabIndicator } from "./Template2Motion";
import { Template2PageBanner } from "./Template2PageBanner";
import { validateEmail, validateMessage, validateName } from "./validation";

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
  const [loadedMaps, setLoadedMaps] = useState<Record<string, boolean>>({});
  const [touched, setTouched] = useState<{
    name?: boolean;
    email?: boolean;
    message?: boolean;
  }>({});

  const fieldErrors = useMemo(
    () => ({
      name: validateName(name),
      email: validateEmail(email),
      message: validateMessage(message),
    }),
    [name, email, message]
  );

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
    setTouched({ name: true, email: true, message: true });
    if (fieldErrors.name || fieldErrors.email || fieldErrors.message) {
      return;
    }
    setSentMessage(true);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--t2-bg)] text-[var(--t2-ink)]">
      <Template2Header data={chrome} />

      <Template2PageBanner
        title="Contact"
        homeHref={chrome.homeHref}
      />

      <Template2Motion>
        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-8 sm:py-16 lg:px-12"
        >
          {/* Top split: Message form + Direct Contact */}
          <section
            aria-label="Send a message"
            data-t2-reveal
            className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
          >
            <div
              className={
                hasDirectChannels
                  ? "lg:col-span-7"
                  : "lg:col-span-8 lg:col-start-3"
              }
            >
              <Card className="t2-card gap-0 rounded-[16px] p-0 ring-0">
                <CardHeader className="border-b border-[var(--t2-border-subtle)] bg-[var(--t2-surface-soft)] px-6 py-5">
                  <CardTitle className="template2-display text-2xl font-normal tracking-[-0.015em] text-[var(--t2-ink)]">
                    Send us a message
                  </CardTitle>
                  <CardDescription className="mt-1 text-base text-[var(--t2-ink-secondary)]">
                    Questions about tables, private dining, or allergies? Write to
                    our team directly.
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-6">
                  {sentMessage ? (
                    <div className="t2-enter flex flex-col gap-4 rounded-[12px] border border-[var(--t2-border-subtle)] bg-[var(--t2-bg)] p-5">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 stroke-[1.5] text-[var(--t2-positive)]" />
                        <div>
                          <h2 className="text-lg font-medium text-[var(--t2-ink)]">
                            Message sent
                          </h2>
                          <p className="mt-1 text-base text-[var(--t2-ink-secondary)]">
                            Thank you, {name}. Our team will reply to{" "}
                            <span className="font-medium text-[var(--t2-ink)]">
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
                          setTouched({});
                        }}
                        className="t2-btn-outline min-h-10 w-fit rounded-[8px] px-4 py-2 text-sm font-medium shadow-none"
                      >
                        Send another message
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                      {visibleBranches.length > 1 && (
                        <div className="flex flex-col gap-2">
                          <Label
                            htmlFor="contact-branch"
                            className="text-sm font-medium text-[var(--t2-ink-secondary)]"
                          >
                            Location
                          </Label>
                          <Select
                            value={selectedBranchId}
                            onValueChange={setSelectedBranchId}
                          >
                            <SelectTrigger
                              id="contact-branch"
                              className="min-h-10 w-full rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-surface)] text-base text-[var(--t2-ink)] shadow-none"
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="template2-portal rounded-[12px] border border-[var(--t2-border)] bg-[var(--t2-surface)] text-[var(--t2-ink)] shadow-[var(--t2-shadow-floating)]">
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
                            className="text-sm font-medium text-[var(--t2-ink-secondary)]"
                          >
                            Your name
                          </Label>
                          <Input
                            id="contact-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onBlur={() =>
                              setTouched((prev) => ({ ...prev, name: true }))
                            }
                            placeholder="Full name"
                            aria-invalid={Boolean(
                              touched.name && fieldErrors.name
                            )}
                            aria-describedby={
                              touched.name && fieldErrors.name
                                ? "contact-name-error"
                                : undefined
                            }
                            required
                            className="min-h-10 rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-surface)] text-base text-[var(--t2-ink)] shadow-none md:text-base"
                          />
                          {touched.name && fieldErrors.name && (
                            <p
                              id="contact-name-error"
                              role="alert"
                              className="t2-field-error text-xs text-[var(--t2-negative)]"
                            >
                              {fieldErrors.name}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          <Label
                            htmlFor="contact-email"
                            className="text-sm font-medium text-[var(--t2-ink-secondary)]"
                          >
                            Email
                          </Label>
                          <Input
                            id="contact-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onBlur={() =>
                              setTouched((prev) => ({ ...prev, email: true }))
                            }
                            placeholder="name@domain.com"
                            aria-invalid={Boolean(
                              touched.email && fieldErrors.email
                            )}
                            aria-describedby={
                              touched.email && fieldErrors.email
                                ? "contact-email-error"
                                : undefined
                            }
                            required
                            className="min-h-10 rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-surface)] text-base text-[var(--t2-ink)] shadow-none md:text-base"
                          />
                          {touched.email && fieldErrors.email && (
                            <p
                              id="contact-email-error"
                              role="alert"
                              className="t2-field-error text-xs text-[var(--t2-negative)]"
                            >
                              {fieldErrors.email}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label
                          htmlFor="contact-message"
                          className="text-sm font-medium text-[var(--t2-ink-secondary)]"
                        >
                          Message
                        </Label>
                        <Textarea
                          id="contact-message"
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          onBlur={() =>
                            setTouched((prev) => ({ ...prev, message: true }))
                          }
                          placeholder="How can we help"
                          rows={4}
                          aria-invalid={Boolean(
                            touched.message && fieldErrors.message
                          )}
                          aria-describedby={
                            touched.message && fieldErrors.message
                              ? "contact-message-error"
                              : undefined
                          }
                          required
                          className="rounded-[8px] border-[var(--t2-border)] bg-[var(--t2-surface)] text-base text-[var(--t2-ink)] shadow-none md:text-base"
                        />
                        {touched.message && fieldErrors.message && (
                          <p
                            id="contact-message-error"
                            role="alert"
                            className="t2-field-error text-xs text-[var(--t2-negative)]"
                          >
                            {fieldErrors.message}
                          </p>
                        )}
                      </div>

                      <Button
                        type="submit"
                        className="t2-btn-primary min-h-11 w-full rounded-[8px] border-0 px-5 py-2.5 text-[15px] font-medium shadow-none sm:w-fit"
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
                <Card className="t2-card gap-0 rounded-[16px] p-0 ring-0">
                  <CardHeader className="border-b border-[var(--t2-border-subtle)] bg-[var(--t2-surface-soft)] px-6 py-5">
                    <CardTitle className="template2-display text-2xl font-normal tracking-[-0.015em] text-[var(--t2-ink)]">
                      Get in touch directly
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-5 p-6 text-base">
                    {(mainBranch.phone || mainBranch.email) && (
                      <div className="flex flex-col gap-3">
                        {mainBranch.phone && (
                          <a
                            href={`tel:${mainBranch.phone}`}
                            className="t2-press inline-flex items-center gap-3 font-medium text-[var(--t2-ink)] tabular-nums hover:text-[var(--t2-primary)]"
                          >
                            <span className="flex size-9 items-center justify-center rounded-[8px] bg-[var(--t2-raised)]">
                              <Phone className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
                            </span>
                            <span>{mainBranch.phone}</span>
                          </a>
                        )}
                        {mainBranch.email && (
                          <a
                            href={`mailto:${mainBranch.email}`}
                            className="t2-press inline-flex items-center gap-3 font-medium text-[var(--t2-ink)] hover:text-[var(--t2-primary)]"
                          >
                            <span className="flex size-9 items-center justify-center rounded-[8px] bg-[var(--t2-raised)]">
                              <Mail className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
                            </span>
                            <span>{mainBranch.email}</span>
                          </a>
                        )}
                      </div>
                    )}

                    {(mainBranch.phone || mainBranch.email) &&
                      (chrome.reserveHref || whatsappUrl) && (
                        <Separator className="bg-[var(--t2-border-subtle)]" />
                      )}

                    {(chrome.reserveHref || whatsappUrl) && (
                      <div className="flex flex-wrap gap-3">
                        {chrome.reserveHref && (
                          <Button
                            asChild
                            className="t2-btn-primary min-h-10 rounded-[8px] border-0 px-4 py-2 text-[15px] font-medium shadow-none"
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
                            className="t2-btn-outline min-h-10 rounded-[8px] px-4 py-2 text-[15px] font-medium shadow-none"
                          >
                            <a
                              href={whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2"
                            >
                              <MessageCircle className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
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
            data-t2-reveal
            className="mt-20 flex flex-col gap-6"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-4">
                <h2
                  id="contact-locations-heading"
                  className="template2-display text-[clamp(1.875rem,3vw,2.375rem)] leading-[1.12] font-normal tracking-[-0.02em] text-[var(--t2-ink)]"
                >
                  Locations & opening hours
                </h2>
                <span className="text-sm text-[var(--t2-ink-secondary)] tabular-nums">
                  {visibleBranches.length}{" "}
                  {visibleBranches.length === 1 ? "location" : "locations"}
                </span>
              </div>
              <Separator className="mt-2 bg-[var(--t2-border-subtle)]" />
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
                    className="t2-card t2-card-interactive flex flex-col gap-0 rounded-[16px] p-0 ring-0"
                  >
                    <CardHeader className="border-b border-[var(--t2-border-subtle)] bg-[var(--t2-surface-soft)] px-6 py-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <CardTitle className="text-lg font-medium text-[var(--t2-ink)]">
                          {branch.name}
                        </CardTitle>
                        {branch.isDefault && (
                          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--t2-primary)]">
                            <span
                              aria-hidden="true"
                              className="size-1.5 rounded-full bg-[var(--t2-accent-line)]"
                            />
                            <span>Main branch</span>
                          </span>
                        )}
                      </div>
                      <CardDescription className="mt-2 flex items-start gap-2 text-base text-[var(--t2-ink-secondary)]">
                        <MapPin className="mt-1 size-4 shrink-0 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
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
                        <div className="flex flex-col gap-2 text-sm text-[var(--t2-ink-secondary)]">
                          {branch.phone && (
                            <a
                              href={`tel:${branch.phone}`}
                              className="t2-press inline-flex w-fit items-center gap-2 font-medium text-[var(--t2-ink)] tabular-nums hover:text-[var(--t2-primary)]"
                            >
                              <Phone className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
                              <span>{branch.phone}</span>
                            </a>
                          )}
                          {branch.email && (
                            <a
                              href={`mailto:${branch.email}`}
                              className="t2-press inline-flex w-fit items-center gap-2 hover:text-[var(--t2-ink)] hover:underline"
                            >
                              <Mail className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
                              <span>{branch.email}</span>
                            </a>
                          )}
                        </div>
                      )}

                      <div className="flex flex-col gap-2">
                        <h3 className="text-sm font-medium text-[var(--t2-ink-secondary)]">
                          Opening hours
                        </h3>
                        <dl className="flex flex-col gap-1.5 text-sm">
                          {hours.map((entry) => (
                            <div
                              key={entry.label}
                              className="flex items-center justify-between gap-2 rounded-[6px] bg-[var(--t2-bg)] px-3 py-2"
                            >
                              <dt className="font-medium text-[var(--t2-ink)]">
                                {entry.label}
                              </dt>
                              <dd className="text-[var(--t2-ink-secondary)] tabular-nums">
                                {entry.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      {branch.hours.special.length > 0 && (
                        <div className="flex flex-col gap-1.5 rounded-[8px] border border-[var(--t2-border-subtle)] bg-[var(--t2-bg)] p-3 text-sm text-[var(--t2-ink-secondary)]">
                          <span className="font-medium text-[var(--t2-ink)]">
                            Special hours
                          </span>
                          {branch.hours.special.map((special) => (
                            <p
                              key={`${special.startDate}-${special.endDate}`}
                              className="tabular-nums"
                            >
                              <span className="font-medium text-[var(--t2-ink)]">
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
                        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--t2-border-subtle)] pt-3 text-sm text-[var(--t2-ink-secondary)]">
                          {branch.booking.enabled ? (
                            <>
                              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--t2-ink)] tabular-nums">
                                <Users className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
                                {branch.booking.minPartySize ?? 1}–
                                {branch.booking.maxPartySize ?? 10} guests
                              </span>
                              {branch.booking.waitlist && (
                                <span className="rounded-[4px] border border-[var(--t2-border-subtle)] bg-[var(--t2-bg)] px-2 py-0.5 text-xs text-[var(--t2-ink-secondary)]">
                                  Waitlist available
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="rounded-[4px] border border-[var(--t2-border-subtle)] bg-[var(--t2-bg)] px-2 py-0.5 text-xs text-[var(--t2-ink-secondary)]">
                              Walk-in only
                            </span>
                          )}
                        </div>
                      )}

                      {(mapsUrl ||
                        (chrome.reserveHref && branch.booking.enabled)) && (
                        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                          {mapsUrl && (
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="t2-btn-outline min-h-9 rounded-[8px] px-3.5 py-1.5 text-sm font-medium shadow-none"
                            >
                              <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5"
                              >
                                <span>Open in Maps</span>
                                <ExternalLink className="size-3.5 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
                              </a>
                            </Button>
                          )}
                          {chrome.reserveHref && branch.booking.enabled && (
                            <Button
                              asChild
                              size="sm"
                              className="t2-btn-primary min-h-9 rounded-[8px] border-0 px-4 py-1.5 text-sm font-medium shadow-none"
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
              data-t2-reveal
              className="mt-20 flex flex-col gap-6"
            >
              <h2
                id="contact-map-heading"
                className="template2-display text-[clamp(1.875rem,3vw,2.375rem)] leading-[1.12] font-normal tracking-[-0.02em] text-[var(--t2-ink)]"
              >
                Find us
              </h2>

              <Tabs defaultValue={mappable[0].id} className="w-full">
                <TabsList className="relative h-auto flex-wrap gap-1 rounded-[8px] border border-[var(--t2-border-subtle)] bg-[var(--t2-raised)] p-1 group-data-horizontal/tabs:h-auto">
                  <Template2TabIndicator />
                  {mappable.map((branch) => (
                    <TabsTrigger
                      key={branch.id}
                      value={branch.id}
                      className="t2-press relative z-10 min-h-10 rounded-[6px] bg-transparent px-4 py-2 text-[15px] font-medium text-[var(--t2-ink-secondary)] data-active:bg-transparent data-active:text-[var(--t2-ink)] data-active:shadow-none group-data-[variant=default]/tabs-list:data-active:shadow-none"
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
                    <TabsContent
                      key={branch.id}
                      value={branch.id}
                      className="t2-tab-panel mt-6"
                    >
                      <div className="t2-card-elevated rounded-[16px] p-2">
                        <div className="relative overflow-hidden rounded-[8px] bg-[var(--t2-raised)]">
                          {!loadedMaps[branch.id] && (
                            <div
                              aria-hidden="true"
                              className="t2-skeleton absolute inset-0 z-0"
                            />
                          )}
                          <iframe
                            src={embedUrl}
                            title={`Google Map for ${branch.name}`}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            allowFullScreen
                            onLoad={() =>
                              setLoadedMaps((prev) => ({
                                ...prev,
                                [branch.id]: true,
                              }))
                            }
                            className="relative z-10 block aspect-[16/9] min-h-[320px] w-full border-0 transition-opacity duration-300 ease-[var(--t2-ease)]"
                            style={{ opacity: loadedMaps[branch.id] ? 1 : 0 }}
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                        <p className="inline-flex items-center gap-2 text-base text-[var(--t2-ink-secondary)]">
                          <MapPin className="size-4 shrink-0 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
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
                            className="t2-btn-outline min-h-9 rounded-[8px] px-3.5 py-1.5 text-sm font-medium shadow-none"
                          >
                            <a
                              href={googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5"
                            >
                              <span>Open in Google Maps</span>
                              <ExternalLink className="size-3.5 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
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
              data-t2-reveal
              className="mt-20 flex flex-col gap-6"
            >
              <h2
                id="contact-faq-heading"
                className="template2-display text-[clamp(1.875rem,3vw,2.375rem)] leading-[1.12] font-normal tracking-[-0.02em] text-[var(--t2-ink)]"
              >
                {faq.title}
              </h2>

              <Accordion
                type="single"
                collapsible
                className="t2-card w-full rounded-[16px] px-6"
              >
                {faq.items.map((item, idx) => (
                  <AccordionItem
                    key={idx}
                    value={`faq-${idx}`}
                    className="border-[var(--t2-border-subtle)]"
                  >
                    <AccordionTrigger className="py-5 text-left text-[17px] font-medium text-[var(--t2-ink)] hover:no-underline">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-base leading-[1.65] text-[var(--t2-ink-secondary)]">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          )}
        </main>
      </Template2Motion>

      <Template2Footer data={chrome} />
    </div>
  );
}
