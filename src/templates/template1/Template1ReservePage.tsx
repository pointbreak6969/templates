"use client";

import { useState, type FormEvent } from "react";
import { CalendarCheck, Star } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { template1Data } from "./data";
import { Template1Footer } from "./Template1Footer";
import { Template1Header } from "./Template1Header";
import { Template1ReserveButton } from "./Template1ReserveButton";

interface ReservationDraft {
  date: string;
  time: string;
  partySize: string;
  seating: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
}

const initialDraft: ReservationDraft = {
  date: "2026-12-18",
  time: template1Data.reservePage.timeSlots[3],
  partySize: template1Data.reservePage.partySizes[1],
  seating: template1Data.reservePage.seatingAreas[0],
  name: "",
  email: "",
  phone: "",
  notes: "",
};

export function Template1ReservePage() {
  const { reservePage } = template1Data;
  const [draft, setDraft] = useState<ReservationDraft>(initialDraft);
  const [confirmedReservation, setConfirmedReservation] =
    useState<ReservationDraft | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setConfirmedReservation(draft);
  };

  return (
    <div id="top" className="min-h-screen bg-white text-neutral-900">
      <Template1Header />

      <main className="mx-auto w-full max-w-7xl px-6 pt-4 pb-24 sm:px-10 sm:pt-6 sm:pb-32 lg:px-12">
        {/* Top Banner Image */}
        <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={reservePage.heroImage.src}
            alt={reservePage.heroImage.alt}
            className="block aspect-[16/7] min-h-[240px] max-h-[480px] w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
            <span className="text-xs font-medium tracking-[0.18em] text-white/85 uppercase">
              {template1Data.brandName}
            </span>
            <h1
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="mt-1 text-4xl leading-none font-normal tracking-[-0.01em] text-white sm:text-6xl"
            >
              Reservations
            </h1>
          </div>
        </div>

        {/* Left: Photos / Video / Reviews Tabs | Right: Reservation Form */}
        <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <Tabs defaultValue="photos" className="w-full">
              <div className="border-b border-neutral-200">
                <TabsList
                  variant="line"
                  aria-label="Venue preview"
                  className="flex h-auto w-full justify-start gap-8 bg-transparent p-0 sm:gap-12"
                >
                  {[
                    { id: "photos", label: "Photos" },
                    { id: "video", label: "Video" },
                    { id: "reviews", label: "Reviews" },
                  ].map((tab) => (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      style={{ fontFamily: "var(--font-template1-serif)" }}
                      className="relative h-auto flex-none rounded-none border-0 bg-transparent px-1 pt-1 pb-3.5 text-2xl font-normal tracking-[-0.01em] text-neutral-400 shadow-none transition-colors duration-200 ease-[var(--ease-out)] after:bg-[#3f5973] group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-0 group-data-horizontal/tabs:after:h-[2px] data-active:bg-transparent data-active:text-neutral-900 data-active:shadow-none sm:text-3xl [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutral-700"
                    >
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <TabsContent
                value="photos"
                className="mt-8 animate-in fade-in-0 duration-300 ease-[var(--ease-out)] motion-reduce:animate-none"
              >
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {reservePage.photos.map((photo) => (
                    <figure key={photo.title} className="group flex flex-col gap-2.5">
                      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          className="block aspect-[4/3] h-auto w-full object-cover transition-transform duration-500 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                      </div>
                      <figcaption className="flex flex-col gap-0.5">
                        <span
                          style={{ fontFamily: "var(--font-template1-serif)" }}
                          className="text-xl font-medium text-neutral-900"
                        >
                          {photo.title}
                        </span>
                        <span className="text-sm text-neutral-600">
                          {photo.caption}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </TabsContent>

              <TabsContent
                value="video"
                className="mt-8 animate-in fade-in-0 duration-300 ease-[var(--ease-out)] motion-reduce:animate-none"
              >
                <div className="flex flex-col gap-4">
                  <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-950">
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      poster={reservePage.video.poster}
                      className="aspect-video w-full object-cover"
                    >
                      <source src={reservePage.video.src} type="video/mp4" />
                    </video>
                  </div>
                  <div className="flex flex-col gap-1">
                    <h2
                      style={{ fontFamily: "var(--font-template1-serif)" }}
                      className="text-2xl font-medium text-neutral-900 sm:text-3xl"
                    >
                      {reservePage.video.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-neutral-600 sm:text-base">
                      {reservePage.video.caption}
                    </p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent
                value="reviews"
                className="mt-8 animate-in fade-in-0 duration-300 ease-[var(--ease-out)] motion-reduce:animate-none"
              >
                <div className="flex flex-col gap-4">
                  {reservePage.reviews.map((review) => (
                    <Card
                      key={review.id}
                      className="rounded-2xl border border-neutral-200 bg-white py-5 shadow-none ring-0"
                    >
                      <CardContent className="flex flex-col gap-3 px-6">
                        <div className="flex items-center justify-between gap-4">
                          <div
                            className="flex items-center gap-1 text-[#4b6a88]"
                            aria-label={`${review.rating} out of 5 stars`}
                          >
                            {Array.from({ length: review.rating }).map((_, i) => (
                              <Star
                                key={i}
                                className="size-4 fill-current"
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <span className="text-xs tracking-[0.12em] text-neutral-500 uppercase">
                            {review.date}
                          </span>
                        </div>

                        <blockquote
                          style={{ fontFamily: "var(--font-template1-serif)" }}
                          className="text-xl leading-snug text-neutral-900 sm:text-2xl"
                        >
                          &ldquo;{review.quote}&rdquo;
                        </blockquote>

                        <div className="flex items-center gap-2 text-xs text-neutral-600">
                          <span className="font-medium text-neutral-900">
                            {review.author}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{review.occasion}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <Card className="rounded-2xl border border-neutral-200 bg-white py-6 shadow-sm ring-0">
              <CardHeader className="border-b border-neutral-200/80 px-6 pb-5">
                <span className="text-xs font-medium tracking-[0.16em] text-neutral-500 uppercase">
                  Book a Table
                </span>
                <CardTitle
                  style={{ fontFamily: "var(--font-template1-serif)" }}
                  className="text-3xl font-normal tracking-[-0.01em] text-neutral-900 sm:text-4xl"
                >
                  Reserve Your Visit
                </CardTitle>
                <CardDescription className="text-sm text-neutral-600">
                  Instant request for parties of 1 to 10 guests.
                </CardDescription>
              </CardHeader>

              <CardContent className="px-6 pt-2">
                {confirmedReservation ? (
                  <div className="flex flex-col gap-5 py-2">
                    <div className="flex items-start gap-3 rounded-xl border border-[#8bb1d4]/50 bg-[#8bb1d4]/15 p-4">
                      <CalendarCheck className="mt-0.5 size-5 shrink-0 text-[#3f5973]" />
                      <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium text-neutral-900">
                          Table Request Received
                        </p>
                        <p className="text-xs leading-relaxed text-neutral-600">
                          A confirmation summary has been prepared for{" "}
                          <span className="font-medium text-neutral-900">
                            {confirmedReservation.email}
                          </span>
                          .
                        </p>
                      </div>
                    </div>

                    <dl className="grid grid-cols-2 gap-4 rounded-xl border border-neutral-200 p-4 text-sm">
                      <div>
                        <dt className="text-xs text-neutral-500 uppercase">
                          Guest
                        </dt>
                        <dd className="mt-0.5 font-medium text-neutral-900">
                          {confirmedReservation.name}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-neutral-500 uppercase">
                          Party
                        </dt>
                        <dd className="mt-0.5 font-medium text-neutral-900">
                          {confirmedReservation.partySize}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-neutral-500 uppercase">
                          Date & Time
                        </dt>
                        <dd className="mt-0.5 font-medium text-neutral-900">
                          {confirmedReservation.date} · {confirmedReservation.time}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-neutral-500 uppercase">
                          Seating
                        </dt>
                        <dd className="mt-0.5 font-medium text-neutral-900">
                          {confirmedReservation.seating}
                        </dd>
                      </div>
                    </dl>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setConfirmedReservation(null)}
                      className="h-11 rounded-full border-neutral-300 text-xs font-medium tracking-[0.14em] uppercase"
                    >
                      Modify Reservation
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="reserve-date">Date</Label>
                        <Input
                          id="reserve-date"
                          type="date"
                          required
                          value={draft.date}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              date: e.target.value,
                            }))
                          }
                          className="h-10 rounded-lg border-neutral-300"
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label htmlFor="reserve-time">Time</Label>
                        <Select
                          value={draft.time}
                          onValueChange={(value) =>
                            setDraft((prev) => ({ ...prev, time: value }))
                          }
                        >
                          <SelectTrigger
                            id="reserve-time"
                            className="h-10 w-full rounded-lg border-neutral-300"
                          >
                            <SelectValue placeholder="Select time" />
                          </SelectTrigger>
                          <SelectContent>
                            {reservePage.timeSlots.map((slot) => (
                              <SelectItem key={slot} value={slot}>
                                {slot}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="reserve-party">Party Size</Label>
                        <Select
                          value={draft.partySize}
                          onValueChange={(value) =>
                            setDraft((prev) => ({ ...prev, partySize: value }))
                          }
                        >
                          <SelectTrigger
                            id="reserve-party"
                            className="h-10 w-full rounded-lg border-neutral-300"
                          >
                            <SelectValue placeholder="Guests" />
                          </SelectTrigger>
                          <SelectContent>
                            {reservePage.partySizes.map((size) => (
                              <SelectItem key={size} value={size}>
                                {size}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label htmlFor="reserve-seating">Seating Area</Label>
                        <Select
                          value={draft.seating}
                          onValueChange={(value) =>
                            setDraft((prev) => ({ ...prev, seating: value }))
                          }
                        >
                          <SelectTrigger
                            id="reserve-seating"
                            className="h-10 w-full rounded-lg border-neutral-300"
                          >
                            <SelectValue placeholder="Area" />
                          </SelectTrigger>
                          <SelectContent>
                            {reservePage.seatingAreas.map((area) => (
                              <SelectItem key={area} value={area}>
                                {area}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label htmlFor="reserve-name">Full Name</Label>
                      <Input
                        id="reserve-name"
                        type="text"
                        required
                        placeholder="Alex Morgan"
                        value={draft.name}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, name: e.target.value }))
                        }
                        className="h-10 rounded-lg border-neutral-300"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="reserve-email">Email</Label>
                        <Input
                          id="reserve-email"
                          type="email"
                          required
                          placeholder="alex@example.com"
                          value={draft.email}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }))
                          }
                          className="h-10 rounded-lg border-neutral-300"
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label htmlFor="reserve-phone">Phone</Label>
                        <Input
                          id="reserve-phone"
                          type="tel"
                          required
                          placeholder="(555) 234-5678"
                          value={draft.phone}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              phone: e.target.value,
                            }))
                          }
                          className="h-10 rounded-lg border-neutral-300"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label htmlFor="reserve-notes">
                        Special Requests (Optional)
                      </Label>
                      <Textarea
                        id="reserve-notes"
                        rows={3}
                        placeholder="Allergies, celebratory occasion, or seating notes..."
                        value={draft.notes}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            notes: e.target.value,
                          }))
                        }
                        className="rounded-lg border-neutral-300"
                      />
                    </div>

                    <Template1ReserveButton
                      type="submit"
                      label="Confirm Reservation"
                      className="mt-1 h-12 w-full text-xs tracking-[0.16em]"
                    />
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Template1Footer />
    </div>
  );
}
