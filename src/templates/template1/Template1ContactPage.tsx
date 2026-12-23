import Link from "next/link";
import {
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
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
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { formatBranchHours } from "@/shared/umarella-helpers";
import type { UmarellaBranch, UmarellaRestaurant } from "@/shared/umarella-types";
import type { Template1ChromeData, Template1FaqData } from "./data";
import { Template1BranchMap } from "./Template1BranchMap";
import { Template1Footer } from "./Template1Footer";
import { Template1Header } from "./Template1Header";
import { Template1PageHeader } from "./Template1PageHeader";
import { Template1PageMotion } from "./Template1PageMotion";
import { Template1ReserveButton } from "./Template1ReserveButton";

function getBranchMapEmbedUrl(branch: UmarellaBranch): string | null {
  if (branch.mapEmbedUrl) return branch.mapEmbedUrl;
  if (!branch.location) return null;
  const { latitude, longitude } = branch.location;
  return `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${latitude},${longitude}!6i15`;
}

function getBranchMapsUrl(branch: UmarellaBranch): string | null {
  if (!branch.location) return null;
  return `https://www.google.com/maps?q=${branch.location.latitude},${branch.location.longitude}`;
}

interface Template1ContactPageProps {
  chrome: Template1ChromeData;
  restaurant: UmarellaRestaurant;
  whatsapp: { phone: string; message?: string } | null;
  faq: Template1FaqData | null;
}

export function Template1ContactPage({
  chrome,
  restaurant,
  whatsapp,
  faq,
}: Template1ContactPageProps) {
  const visibleBranches = restaurant.branches.filter(
    (b) => b.onWebsite !== false
  );
  const isSingleBranch = visibleBranches.length === 1;
  const singleBranch = isSingleBranch ? visibleBranches[0] : null;
  const singleBranchHours = singleBranch
    ? formatBranchHours(singleBranch)
    : [];
  const singleBranchEmbedUrl = singleBranch
    ? getBranchMapEmbedUrl(singleBranch)
    : null;
  const singleBranchMapsUrl = singleBranch
    ? getBranchMapsUrl(singleBranch)
    : null;

  const whatsappUrl = whatsapp
    ? `https://wa.me/${whatsapp.phone.replace(/[^\d]/g, "")}${
        whatsapp.message
          ? `?text=${encodeURIComponent(whatsapp.message)}`
          : ""
      }`
    : null;

  return (
    <div id="top" className="template1-scope min-h-screen bg-[#f8f6f2] text-neutral-900">
      <Template1Header data={chrome} />

      <Template1PageMotion>
        <main className="w-full max-w-full overflow-x-clip">
          <Template1PageHeader
            ariaLabel="Contact overview"
            eyebrow={restaurant.name}
            title="Contact"
            description={
              isSingleBranch
                ? "Find our address, opening hours, and answers to common questions before your visit."
                : "Find our dining rooms, check opening hours, or browse common questions before your visit."
            }
            actions={
              <>
                {chrome.reserveHref && (
                  <Template1ReserveButton
                    href={chrome.reserveHref}
                    label="Reserve a table"
                    className="h-12 px-8 text-[15px]"
                  />
                )}
                {whatsappUrl && (
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="h-12 rounded-full border-neutral-900/20 bg-white/80 px-7 text-[15px] font-medium text-neutral-950 backdrop-blur-sm transition-colors hover:border-neutral-950 hover:bg-[#14171a] hover:text-white"
                  >
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="mr-2 size-4 stroke-[1.6]" />
                      <span>WhatsApp</span>
                    </a>
                  </Button>
                )}
              </>
            }
          />

          {/* Locations & Opening Hours */}
          <section
            aria-labelledby="contact-locations-heading"
            className="w-full bg-white py-16 sm:py-24 lg:py-28"
          >
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-16 px-5 sm:gap-24 sm:px-8 lg:px-12">
              <div data-section-reveal>
                <div className="mb-10 flex flex-col items-baseline justify-between gap-2 border-b border-neutral-900/10 pb-5 sm:flex-row">
                  <h2
                    id="contact-locations-heading"
                    style={{ fontFamily: "var(--font-template1-serif)" }}
                    className="text-4xl font-normal tracking-[-0.025em] text-neutral-950 sm:text-5xl"
                  >
                    {isSingleBranch
                      ? "Visit us & opening hours"
                      : "Locations & opening hours"}
                  </h2>
                  {isSingleBranch ? (
                    singleBranch?.address.city ? (
                      <span className="text-sm font-medium text-neutral-500">
                        {singleBranch.address.city}
                      </span>
                    ) : null
                  ) : (
                    <span className="text-sm font-medium tabular-nums text-neutral-500">
                      {visibleBranches.length}{" "}
                      {visibleBranches.length === 1 ? "location" : "locations"}
                    </span>
                  )}
                </div>

                {singleBranch ? (
                  singleBranchEmbedUrl ? (
                    <div className="grid grid-cols-1 items-stretch gap-7 lg:grid-cols-12">
                      <div className="order-2 overflow-hidden rounded-[2rem] border border-neutral-900/10 bg-neutral-100 shadow-[0_24px_70px_-42px_rgba(17,20,24,0.28)] lg:order-1 lg:col-span-7">
                        <iframe
                          src={singleBranchEmbedUrl}
                          title={`Google Map for ${singleBranch.name}`}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          allowFullScreen
                          className="block h-full min-h-[340px] w-full border-0 grayscale-[0.2] contrast-[0.98] lg:min-h-[500px]"
                        />
                      </div>

                      <Card className="order-1 flex flex-col rounded-[2rem] border border-neutral-900/10 bg-[#f8f6f2] shadow-none ring-0 [--card-spacing:--spacing(7)] sm:[--card-spacing:--spacing(9)] lg:order-2 lg:col-span-5">
                        <CardHeader className="gap-2 pb-2">
                          <CardTitle
                            style={{ fontFamily: "var(--font-template1-serif)" }}
                            className="text-3xl font-normal tracking-[-0.02em] text-neutral-950 sm:text-4xl"
                          >
                            {singleBranch.name}
                          </CardTitle>
                          <CardDescription className="flex items-start gap-2.5 pt-1 text-sm leading-relaxed text-neutral-600">
                            <MapPin className="mt-1 size-4 shrink-0 stroke-[1.6] text-[#3f5973]" />
                            <span>
                              {singleBranch.address.line1}
                              {singleBranch.address.line2
                                ? `, ${singleBranch.address.line2}`
                                : ""}
                              <br />
                              {singleBranch.address.postalCode}{" "}
                              {singleBranch.address.city}
                            </span>
                          </CardDescription>
                        </CardHeader>

                        <CardContent className="flex flex-1 flex-col gap-6 pt-0 text-sm">
                          {(singleBranch.phone || singleBranch.email) && (
                            <div className="flex flex-col gap-2.5 text-sm text-neutral-700">
                              {singleBranch.phone && (
                                <a
                                  href={`tel:${singleBranch.phone}`}
                                  className="inline-flex w-fit items-center gap-2.5 tabular-nums text-neutral-950 hover:text-[#3f5973] hover:underline"
                                >
                                  <Phone className="size-4 shrink-0 stroke-[1.6] text-[#3f5973]" />
                                  <span>{singleBranch.phone}</span>
                                </a>
                              )}
                              {singleBranch.email && (
                                <a
                                  href={`mailto:${singleBranch.email}`}
                                  className="inline-flex w-fit items-center gap-2.5 break-all hover:text-[#3f5973] hover:underline"
                                >
                                  <Mail className="size-4 shrink-0 stroke-[1.6] text-[#3f5973]" />
                                  <span>{singleBranch.email}</span>
                                </a>
                              )}
                            </div>
                          )}

                          <Separator className="bg-neutral-900/10" />

                          <div className="flex flex-col gap-2">
                            <h3 className="text-xs font-medium tracking-[0.06em] uppercase text-[#3f5973]">
                              Opening hours
                            </h3>
                            <dl className="flex flex-col text-sm">
                              {singleBranchHours.map((entry) => (
                                <div
                                  key={entry.label}
                                  className="flex items-baseline justify-between gap-4 border-b border-neutral-900/8 py-2.5 last:border-b-0"
                                >
                                  <dt className="font-medium text-neutral-950">
                                    {entry.label}
                                  </dt>
                                  <dd className="text-right tabular-nums text-neutral-600">
                                    {entry.value}
                                  </dd>
                                </div>
                              ))}
                            </dl>
                          </div>

                          {singleBranch.hours.special.length > 0 && (
                            <div className="flex flex-col gap-2 rounded-2xl border border-neutral-900/8 bg-white p-4 text-xs text-neutral-600">
                              <span className="font-medium text-[#3f5973]">
                                Special hours
                              </span>
                              {singleBranch.hours.special.map((special) => (
                                <p
                                  key={`${special.startDate}-${special.endDate}`}
                                  className="tabular-nums"
                                >
                                  <span className="font-medium text-neutral-950">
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

                          <div className="flex flex-wrap items-center gap-2 border-t border-neutral-900/10 pt-4 text-xs text-neutral-600">
                            {singleBranch.booking.enabled ? (
                              <>
                                <span className="inline-flex items-center gap-2 tabular-nums">
                                  <Users className="size-4 stroke-[1.6]" />
                                  {singleBranch.booking.minPartySize ?? 1}–
                                  {singleBranch.booking.maxPartySize ?? 10} guests
                                </span>
                                {singleBranch.booking.waitlist && (
                                  <Badge
                                    variant="outline"
                                    className="rounded-full border-neutral-900/15 bg-white text-xs"
                                  >
                                    Waitlist available
                                  </Badge>
                                )}
                              </>
                            ) : (
                              <Badge
                                variant="outline"
                                className="rounded-full border-neutral-900/15 bg-white text-xs"
                              >
                                Walk-in only · No online booking
                              </Badge>
                            )}
                          </div>

                          <div className="mt-auto flex flex-wrap items-center gap-3 pt-1">
                            {chrome.reserveHref && singleBranch.booking.enabled && (
                              <Button
                                asChild
                                className="h-11 rounded-full bg-[#14171a] px-6 text-sm font-medium text-white hover:bg-[#3f5973]"
                              >
                                <Link
                                  href={`${chrome.reserveHref}?branch=${singleBranch.slug}`}
                                >
                                  Book table
                                </Link>
                              </Button>
                            )}
                            {singleBranchMapsUrl && (
                              <Button
                                asChild
                                variant="outline"
                                className="h-11 rounded-full border-neutral-900/20 bg-white px-5 text-sm font-medium text-neutral-950 hover:border-neutral-950 hover:bg-[#14171a] hover:text-white"
                              >
                                <a
                                  href={singleBranchMapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <span>Get directions</span>
                                  <ExternalLink className="ml-2 size-3.5 stroke-[1.6]" />
                                </a>
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  ) : (
                    <Card className="rounded-[2rem] border border-neutral-900/10 bg-[#f8f6f2] shadow-none ring-0 [--card-spacing:--spacing(7)] sm:[--card-spacing:--spacing(10)]">
                      <CardContent className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-start">
                        <div className="flex flex-col gap-6 md:col-span-6">
                          <div className="flex flex-col gap-2">
                            <h3
                              style={{ fontFamily: "var(--font-template1-serif)" }}
                              className="text-3xl font-normal tracking-[-0.02em] text-neutral-950 sm:text-5xl"
                            >
                              {singleBranch.name}
                            </h3>
                            <p className="flex items-start gap-2.5 pt-2 text-[15px] leading-relaxed text-neutral-600">
                              <MapPin className="mt-1 size-4 shrink-0 stroke-[1.6] text-[#3f5973]" />
                              <span>
                                {singleBranch.address.line1}
                                {singleBranch.address.line2
                                  ? `, ${singleBranch.address.line2}`
                                  : ""}
                                <br />
                                {singleBranch.address.postalCode}{" "}
                                {singleBranch.address.city}
                              </span>
                            </p>
                          </div>

                          {(singleBranch.phone || singleBranch.email) && (
                            <div className="flex flex-col gap-2.5 text-sm text-neutral-700">
                              {singleBranch.phone && (
                                <a
                                  href={`tel:${singleBranch.phone}`}
                                  className="inline-flex w-fit items-center gap-2.5 tabular-nums text-neutral-950 hover:text-[#3f5973] hover:underline"
                                >
                                  <Phone className="size-4 shrink-0 stroke-[1.6] text-[#3f5973]" />
                                  <span>{singleBranch.phone}</span>
                                </a>
                              )}
                              {singleBranch.email && (
                                <a
                                  href={`mailto:${singleBranch.email}`}
                                  className="inline-flex w-fit items-center gap-2.5 break-all hover:text-[#3f5973] hover:underline"
                                >
                                  <Mail className="size-4 shrink-0 stroke-[1.6] text-[#3f5973]" />
                                  <span>{singleBranch.email}</span>
                                </a>
                              )}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-2 border-t border-neutral-900/10 pt-5 text-xs text-neutral-600">
                            {singleBranch.booking.enabled ? (
                              <>
                                <span className="inline-flex items-center gap-2 tabular-nums">
                                  <Users className="size-4 stroke-[1.6]" />
                                  {singleBranch.booking.minPartySize ?? 1}–
                                  {singleBranch.booking.maxPartySize ?? 10} guests
                                </span>
                                {singleBranch.booking.waitlist && (
                                  <Badge
                                    variant="outline"
                                    className="rounded-full border-neutral-900/15 bg-white text-xs"
                                  >
                                    Waitlist available
                                  </Badge>
                                )}
                              </>
                            ) : (
                              <Badge
                                variant="outline"
                                className="rounded-full border-neutral-900/15 bg-white text-xs"
                              >
                                Walk-in only · No online booking
                              </Badge>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            {chrome.reserveHref && singleBranch.booking.enabled && (
                              <Button
                                asChild
                                className="h-11 rounded-full bg-[#14171a] px-7 text-sm font-medium text-white hover:bg-[#3f5973]"
                              >
                                <Link
                                  href={`${chrome.reserveHref}?branch=${singleBranch.slug}`}
                                >
                                  Book table
                                </Link>
                              </Button>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col gap-5 md:col-span-6 md:border-l md:border-neutral-900/10 md:pl-10">
                          <div className="flex flex-col gap-2">
                            <h4 className="text-xs font-medium tracking-[0.06em] uppercase text-[#3f5973]">
                              Opening hours
                            </h4>
                            <dl className="flex flex-col text-sm">
                              {singleBranchHours.map((entry) => (
                                <div
                                  key={entry.label}
                                  className="flex items-baseline justify-between gap-4 border-b border-neutral-900/8 py-3 last:border-b-0"
                                >
                                  <dt className="font-medium text-neutral-950">
                                    {entry.label}
                                  </dt>
                                  <dd className="text-right tabular-nums text-neutral-600">
                                    {entry.value}
                                  </dd>
                                </div>
                              ))}
                            </dl>
                          </div>

                          {singleBranch.hours.special.length > 0 && (
                            <div className="flex flex-col gap-2 rounded-2xl border border-neutral-900/8 bg-white p-4 text-xs text-neutral-600">
                              <span className="font-medium text-[#3f5973]">
                                Special hours
                              </span>
                              {singleBranch.hours.special.map((special) => (
                                <p
                                  key={`${special.startDate}-${special.endDate}`}
                                  className="tabular-nums"
                                >
                                  <span className="font-medium text-neutral-950">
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
                        </div>
                      </CardContent>
                    </Card>
                  )
                ) : (
                  <div
                    className={
                      visibleBranches.length === 2
                        ? "grid grid-cols-1 gap-7 lg:grid-cols-2"
                        : "grid grid-cols-1 gap-7 lg:grid-cols-3"
                    }
                  >
                    {visibleBranches.map((branch) => {
                      const hours = formatBranchHours(branch);
                      const mapsUrl = getBranchMapsUrl(branch);

                      return (
                        <Card
                          key={branch.id}
                          className={cn(
                            "flex flex-col rounded-[2rem] shadow-none ring-0 [--card-spacing:--spacing(7)]",
                            branch.isDefault
                              ? "border border-[#3f5973]/35 bg-[#f8f6f2]"
                              : "border border-neutral-900/10 bg-[#f8f6f2]"
                          )}
                        >
                          <CardHeader className="pb-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <CardTitle
                                style={{ fontFamily: "var(--font-template1-serif)" }}
                                className="text-3xl font-normal tracking-[-0.015em] text-neutral-950"
                              >
                                {branch.name}
                              </CardTitle>
                              {branch.isDefault && (
                                <Badge
                                  variant="secondary"
                                  className="rounded-full bg-[#3f5973]/12 px-3 py-1 text-xs font-medium text-[#3f5973]"
                                >
                                  Main branch
                                </Badge>
                              )}
                            </div>
                            <CardDescription className="flex items-start gap-2 pt-1.5 text-sm leading-relaxed text-neutral-600">
                              <MapPin className="mt-1 size-4 shrink-0 stroke-[1.6] text-[#3f5973]" />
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

                          <CardContent className="flex flex-1 flex-col gap-5 pt-0 text-sm">
                            {(branch.phone || branch.email) && (
                              <div className="flex flex-col gap-2 text-xs text-neutral-600 sm:text-sm">
                                {branch.phone && (
                                  <a
                                    href={`tel:${branch.phone}`}
                                    className="inline-flex w-fit items-center gap-2 tabular-nums text-neutral-950 hover:text-[#3f5973] hover:underline"
                                  >
                                    <Phone className="size-4 shrink-0 stroke-[1.6] text-[#3f5973]" />
                                    <span>{branch.phone}</span>
                                  </a>
                                )}
                                {branch.email && (
                                  <a
                                    href={`mailto:${branch.email}`}
                                    className="inline-flex w-fit items-center gap-2 break-all hover:text-[#3f5973] hover:underline"
                                  >
                                    <Mail className="size-4 shrink-0 stroke-[1.6] text-[#3f5973]" />
                                    <span>{branch.email}</span>
                                  </a>
                                )}
                              </div>
                            )}

                            <Separator className="bg-neutral-900/10" />

                            <div className="flex flex-col gap-2">
                              <h3 className="text-xs font-medium tracking-[0.06em] uppercase text-[#3f5973]">
                                Opening hours
                              </h3>
                              <dl className="flex flex-col text-xs sm:text-sm">
                                {hours.map((entry) => (
                                  <div
                                    key={entry.label}
                                    className="flex items-baseline justify-between gap-3 border-b border-neutral-900/8 py-2.5 last:border-b-0"
                                  >
                                    <dt className="font-medium text-neutral-950">
                                      {entry.label}
                                    </dt>
                                    <dd className="text-right tabular-nums text-neutral-600">
                                      {entry.value}
                                    </dd>
                                  </div>
                                ))}
                              </dl>
                            </div>

                            {branch.hours.special.length > 0 && (
                              <div className="flex flex-col gap-1.5 rounded-2xl border border-neutral-900/8 bg-white p-3.5 text-xs text-neutral-600">
                                <span className="font-medium text-[#3f5973]">
                                  Special hours
                                </span>
                                {branch.hours.special.map((special) => (
                                  <p
                                    key={`${special.startDate}-${special.endDate}`}
                                    className="tabular-nums"
                                  >
                                    <span className="font-medium text-neutral-950">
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

                            <div className="flex flex-wrap items-center gap-2 border-t border-neutral-900/10 pt-4 text-xs text-neutral-600">
                              {branch.booking.enabled ? (
                                <>
                                  <span className="inline-flex items-center gap-2 tabular-nums">
                                    <Users className="size-4 stroke-[1.6]" />
                                    {branch.booking.minPartySize ?? 1}–
                                    {branch.booking.maxPartySize ?? 10} guests
                                  </span>
                                  {branch.booking.waitlist && (
                                    <Badge
                                      variant="outline"
                                      className="rounded-full border-neutral-900/15 bg-white text-xs"
                                    >
                                      Waitlist available
                                    </Badge>
                                  )}
                                </>
                              ) : (
                                <Badge
                                  variant="outline"
                                  className="rounded-full border-neutral-900/15 bg-white text-xs"
                                >
                                  Walk-in only · No online booking
                                </Badge>
                              )}
                            </div>

                            <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-2">
                              {mapsUrl && (
                                <Button
                                  asChild
                                  variant="outline"
                                  size="sm"
                                  className="h-10 rounded-full border-neutral-900/20 bg-white px-5 text-xs font-medium text-neutral-950 hover:border-neutral-950 hover:bg-[#14171a] hover:text-white"
                                >
                                  <a
                                    href={mapsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <span>Open in Maps</span>
                                    <ExternalLink className="ml-2 size-3.5 stroke-[1.6]" />
                                  </a>
                                </Button>
                              )}
                              {chrome.reserveHref && branch.booking.enabled && (
                                <Button
                                  asChild
                                  size="sm"
                                  className="h-10 rounded-full bg-[#14171a] px-5 text-xs font-medium text-white hover:bg-[#3f5973]"
                                >
                                  <Link
                                    href={`${chrome.reserveHref}?branch=${branch.slug}`}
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
                )}
              </div>

              {!isSingleBranch && (
                <div data-section-reveal>
                  <Template1BranchMap branches={visibleBranches} />
                </div>
              )}
            </div>
          </section>

          {/* FAQ on warm alabaster chapter */}
          {faq && faq.items.length > 0 && (
            <section
              data-section-reveal
              aria-labelledby="contact-faq-heading"
              className="w-full border-t border-neutral-900/8 bg-[#f8f6f2] py-16 sm:py-24 lg:py-28"
            >
              <div className="mx-auto w-full max-w-4xl px-5 sm:px-8 lg:px-12">
                <div className="mb-10 flex flex-col items-center gap-2 text-center">
                  <h2
                    id="contact-faq-heading"
                    style={{ fontFamily: "var(--font-template1-serif)" }}
                    className="text-4xl font-normal tracking-[-0.025em] text-neutral-950 sm:text-5xl"
                  >
                    {faq.title}
                  </h2>
                  <p className="text-sm text-neutral-600 sm:text-[15px]">
                    Common details before you arrive.
                  </p>
                </div>

                <Accordion
                  type="single"
                  collapsible
                  className="w-full rounded-[2rem] border border-neutral-900/10 bg-white px-6 sm:px-10"
                >
                  {faq.items.map((item, idx) => (
                    <AccordionItem
                      key={idx}
                      value={`faq-${idx}`}
                      className="border-neutral-900/8"
                    >
                      <AccordionTrigger className="py-6 text-left text-base font-medium text-neutral-950 hover:no-underline hover:text-[#3f5973] sm:text-lg">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="pb-6 text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </section>
          )}
        </main>
      </Template1PageMotion>

      <Template1Footer data={chrome} />
    </div>
  );
}
