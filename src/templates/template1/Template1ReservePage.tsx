"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarCheck, Clock } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { umarella } from "@/shared/umarella-demo";
import {
  formatDateInZone,
  formatTimeInZone,
  getMainBranch,
  sanitizeRichHtml,
} from "@/shared/umarella-helpers";
import type {
  UmarellaApiError,
  UmarellaAvailabilityResponse,
  UmarellaAvailabilitySlot,
  UmarellaBookingResponse,
  UmarellaReservationDetail,
  UmarellaRestaurant,
  UmarellaWaitlistResponse,
} from "@/shared/umarella-types";
import type {
  Template1ChromeData,
  Template1DishOfDayData,
  Template1Testimonial,
} from "./data";
import { Template1Footer } from "./Template1Footer";
import { Template1Header } from "./Template1Header";
import { Template1PageMotion } from "./Template1PageMotion";
import { Template1ReserveButton } from "./Template1ReserveButton";

interface Template1ReservePageProps {
  chrome: Template1ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  dishesOfDay: Template1DishOfDayData[];
  testimonials: Template1Testimonial[];
  initialBranchSlug?: string;
}

export function Template1ReservePage({
  chrome,
  restaurant,
  initialAvailability,
  dishesOfDay,
  testimonials,
  initialBranchSlug,
}: Template1ReservePageProps) {
  const mainBranch = getMainBranch(restaurant);
  const initialBranch =
    restaurant.branches.find((b) => b.slug === initialBranchSlug) ?? mainBranch;

  const [branchId, setBranchId] = useState(initialBranch.id);
  const selectedBranch = useMemo(
    () =>
      restaurant.branches.find((b) => b.id === branchId) ?? mainBranch,
    [restaurant.branches, branchId, mainBranch]
  );

  const minParty = selectedBranch.booking.minPartySize ?? 1;
  const maxParty = selectedBranch.booking.maxPartySize ?? 10;

  const [date, setDate] = useState(initialAvailability.date);
  const [partySize, setPartySize] = useState(() =>
    Math.min(Math.max(initialAvailability.partySize, minParty), maxParty)
  );
  const [availability, setAvailability] =
    useState<UmarellaAvailabilityResponse>(initialAvailability);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] =
    useState<UmarellaAvailabilitySlot | null>(
      initialAvailability.slots.find((s) => s.available) ?? null
    );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<UmarellaBookingResponse | null>(null);
  const [waitlistResult, setWaitlistResult] =
    useState<UmarellaWaitlistResponse | null>(null);

  // View / Cancel reservation state
  const [cardMode, setCardMode] = useState<"book" | "manage">("book");
  const [manageRef, setManageRef] = useState("");
  const [manageToken, setManageToken] = useState("");
  const [reservationDetail, setReservationDetail] =
    useState<UmarellaReservationDetail | null>(null);
  const [isManaging, setIsManaging] = useState(false);
  const [manageError, setManageError] = useState<string | null>(null);

  const loadAvailability = useCallback(
    async (nextDate: string, nextParty: number, nextBranchId: string) => {
      const targetBranch = restaurant.branches.find(
        (b) => b.id === nextBranchId
      );
      if (!targetBranch?.booking.enabled) {
        setSelectedSlot(null);
        return;
      }

      setIsLoadingSlots(true);
      setBookingError(null);
      try {
        const res = await umarella<UmarellaAvailabilityResponse>(
          `/v1/public/restaurants/${restaurant.slug}/availability?date=${encodeURIComponent(nextDate)}&partySize=${nextParty}&branchId=${encodeURIComponent(nextBranchId)}`
        );
        setAvailability(res);
        setSelectedSlot(res.slots.find((slot) => slot.available) ?? null);
      } catch (err) {
        const apiErr = err as UmarellaApiError;
        setBookingError(
          apiErr?.message ?? "Could not load available times."
        );
      } finally {
        setIsLoadingSlots(false);
      }
    },
    [restaurant.branches, restaurant.slug]
  );

  const handleBranchChange = (nextBranchId: string) => {
    setBranchId(nextBranchId);
    const nextBranch = restaurant.branches.find((b) => b.id === nextBranchId);
    const nextMin = nextBranch?.booking.minPartySize ?? 1;
    const nextMax = nextBranch?.booking.maxPartySize ?? 10;
    const nextParty = Math.min(Math.max(partySize, nextMin), nextMax);
    setPartySize(nextParty);
    setConfirmedBooking(null);
    setWaitlistResult(null);
    void loadAvailability(date, nextParty, nextBranchId);
  };

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate);
    void loadAvailability(nextDate, partySize, branchId);
  };

  const handlePartyChange = (nextPartyStr: string) => {
    const nextParty = Number(nextPartyStr);
    setPartySize(nextParty);
    void loadAvailability(date, nextParty, branchId);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedSlot) {
      setBookingError("Please select an available time slot.");
      return;
    }

    setIsSubmitting(true);
    setBookingError(null);

    try {
      if (!selectedSlot.available && selectedSlot.waitlistable) {
        const result = await umarella<UmarellaWaitlistResponse>(
          `/v1/public/restaurants/${restaurant.slug}/waitlist`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              desiredStart: selectedSlot.startsAt,
              partySize,
              branchId,
              guest: { name, email, phone },
            }),
          }
        );
        setWaitlistResult(result);
        return;
      }

      const idempotencyKey =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;

      const result = await umarella<UmarellaBookingResponse>(
        `/v1/public/restaurants/${restaurant.slug}/reservations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": idempotencyKey,
          },
          body: JSON.stringify({
            startsAt: selectedSlot.startsAt,
            partySize,
            branchId,
            guest: { name, email, phone },
            specialRequests: specialRequests || undefined,
          }),
        }
      );

      setConfirmedBooking(result);
      setManageRef(result.reference);
      setManageToken(result.manageToken);
      setReservationDetail(null);
    } catch (err) {
      const apiErr = err as UmarellaApiError;
      if (apiErr?.code === "RESERVATION_SLOT_UNAVAILABLE") {
        setBookingError(
          "That time was just taken. Refreshing available times..."
        );
        await loadAvailability(date, partySize, branchId);
      } else {
        setBookingError(
          apiErr?.message ?? "Unable to complete your reservation."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFetchReservation = async (
    ref = manageRef,
    token = manageToken
  ) => {
    if (!ref || !token) return;
    setIsManaging(true);
    setManageError(null);
    try {
      const detail = await umarella<UmarellaReservationDetail>(
        `/v1/public/restaurants/${restaurant.slug}/reservations/${encodeURIComponent(ref)}?token=${encodeURIComponent(token)}`
      );
      setReservationDetail(detail);
      setCardMode("manage");
    } catch (err) {
      const apiErr = err as UmarellaApiError;
      setManageError(
        apiErr?.message ?? "Could not find reservation with that reference."
      );
    } finally {
      setIsManaging(false);
    }
  };

  const handleCancelReservation = async () => {
    if (!reservationDetail) return;
    setIsManaging(true);
    setManageError(null);
    try {
      const cancelled = await umarella<UmarellaReservationDetail>(
        `/v1/public/restaurants/${restaurant.slug}/reservations/${encodeURIComponent(reservationDetail.reference)}/cancel?token=${encodeURIComponent(manageToken)}`,
        { method: "POST" }
      );
      setReservationDetail(cancelled);
    } catch (err) {
      const apiErr = err as UmarellaApiError;
      setManageError(apiErr?.message ?? "Unable to cancel this reservation.");
    } finally {
      setIsManaging(false);
    }
  };

  const partyOptions = useMemo(() => {
    const list: number[] = [];
    for (let i = minParty; i <= maxParty; i++) {
      list.push(i);
    }
    return list;
  }, [minParty, maxParty]);

  const heroImage =
    restaurant.images.find((i) => i.kind === "COVER") ??
    restaurant.images.find((i) => i.kind !== "COVER");
  const activeDishOfDay =
    dishesOfDay.find((d) => d.branchId === selectedBranch.id) ??
    dishesOfDay.find((d) => d.branchId === mainBranch.id) ??
    null;
  const hasLeftColumn = Boolean(activeDishOfDay || testimonials.length > 0);

  return (
    <div id="top" className="template1-scope min-h-screen bg-[#f8f6f2] text-neutral-900">
      <Template1Header data={chrome} />

      <Template1PageMotion>
        <main className="w-full max-w-full overflow-x-clip">
          {/* Dark charcoal cinematic banner */}
          <section className="relative w-full overflow-hidden bg-[#111418] text-white">
            {heroImage && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={heroImage.url}
                alt={heroImage.alt ?? restaurant.name}
                className="absolute inset-0 size-full object-cover opacity-55 contrast-[1.06] saturate-[0.92]"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111418]/92 via-[#111418]/50 to-[#111418]/35"
            />
            <div
              aria-hidden="true"
              className="template1-grain pointer-events-none absolute inset-0 opacity-[0.04]"
            />

            <div className="relative mx-auto flex min-h-[260px] w-full max-w-[1440px] flex-col justify-end px-5 py-12 sm:min-h-[320px] sm:px-8 sm:py-16 lg:min-h-[380px] lg:px-12 lg:py-20">
              <p data-page-reveal className="text-sm font-medium text-[#8bb1d4]">
                {restaurant.name} · {selectedBranch.address.city}
              </p>
              <h1
                data-page-reveal
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className="mt-2.5 text-[clamp(2.85rem,5.8vw,5.5rem)] leading-[0.98] font-normal tracking-[-0.03em] text-white"
              >
                Reservations
              </h1>
              <p
                data-page-reveal
                className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#f5f2ec]/78 sm:text-base"
              >
                Select your branch, date, and seating time for instant confirmation or manage an existing table.
              </p>
            </div>
          </section>

          {/* Main Booking Workspace */}
          <section className="w-full bg-[#f8f6f2] py-12 sm:py-16 lg:py-24">
            <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-start gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12 xl:gap-16">
              {/* Left column: Dish of the day + Reviews */}
              {hasLeftColumn && (
                <div className="flex flex-col gap-10 lg:col-span-7">
                  {activeDishOfDay && (
                    <Link
                      data-section-reveal
                      href={activeDishOfDay.href}
                      className="group relative flex flex-col items-start justify-between gap-5 overflow-hidden rounded-[2rem] border border-white/10 bg-[#111418] p-6 text-[#f5f2ec] shadow-[0_24px_60px_-34px_rgba(17,20,24,0.45)] transition-transform duration-300 ease-out hover:-translate-y-0.5 sm:flex-row sm:items-center sm:p-7"
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_95%_50%,rgba(139,177,212,0.16),transparent_65%)]"
                      />
                      <div className="relative flex items-center gap-5">
                        {activeDishOfDay.imageUrl && (
                          <div className="size-20 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-neutral-900 sm:size-24">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={activeDishOfDay.imageUrl}
                              alt={activeDishOfDay.name}
                              className="block size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                          </div>
                        )}
                        <div className="flex flex-col gap-1.5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <Badge
                              variant="secondary"
                              className="rounded-full border-0 bg-[#8bb1d4]/18 px-3 py-0.5 text-xs font-medium text-[#8bb1d4]"
                            >
                              Dish of the day
                            </Badge>
                            <span className="text-sm font-medium tabular-nums text-white">
                              {activeDishOfDay.price}
                            </span>
                          </div>
                          <h2
                            style={{ fontFamily: "var(--font-template1-serif)" }}
                            className="text-2xl font-normal text-white sm:text-3xl"
                          >
                            {activeDishOfDay.name}
                          </h2>
                          <p className="line-clamp-2 max-w-md text-xs leading-relaxed text-[#f5f2ec]/72 sm:text-sm">
                            {activeDishOfDay.description}
                          </p>
                        </div>
                      </div>

                      <span className="relative inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-white transition-colors group-hover:text-[#8bb1d4]">
                        <span>View menu</span>
                        <ArrowUpRight className="size-4 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </Link>
                  )}

                  {testimonials.length > 0 && (
                    <section aria-labelledby="reserve-reviews-heading" className="w-full">
                      <div className="mb-8 border-b border-neutral-900/10 pb-4">
                        <h2
                          id="reserve-reviews-heading"
                          style={{ fontFamily: "var(--font-template1-serif)" }}
                          className="text-3xl font-normal tracking-[-0.02em] text-neutral-950 sm:text-4xl"
                        >
                          Guest reviews
                        </h2>
                      </div>

                      <div className="flex flex-col gap-5">
                        {testimonials.map((review, idx) => (
                          <Card
                            key={`${review.name}-${idx}`}
                            className="rounded-[1.75rem] border border-neutral-900/8 bg-white shadow-none ring-0"
                          >
                            <CardContent className="flex flex-col gap-4 p-7 sm:p-8">
                              <blockquote
                                style={{ fontFamily: "var(--font-template1-serif)" }}
                                className="text-2xl leading-[1.28] text-neutral-950 sm:text-[1.7rem]"
                              >
                                &ldquo;{review.quote}&rdquo;
                              </blockquote>
                              <span className="text-sm font-medium text-[#3f5973]">
                                {review.name}
                              </span>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              )}

              {/* Right column: Sticky booking console */}
              <div
                className={cn(
                  hasLeftColumn
                    ? "lg:sticky lg:top-24 lg:col-span-5"
                    : "mx-auto w-full max-w-2xl lg:col-span-8 lg:col-start-3"
                )}
              >
                <Card className="rounded-[2rem] border border-neutral-900/10 bg-white py-7 shadow-[0_28px_80px_-42px_rgba(17,20,24,0.28)] ring-0 sm:py-8">
                  <CardHeader className="border-b border-neutral-900/10 px-6 pb-6 sm:px-8">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium tracking-[0.06em] uppercase text-[#3f5973]">
                        Table reservations
                      </span>
                      <div className="flex gap-1 rounded-full bg-[#f8f6f2] p-1">
                        <button
                          type="button"
                          onClick={() => setCardMode("book")}
                          className={cn(
                            "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-150",
                            cardMode === "book"
                              ? "bg-[#14171a] text-white"
                              : "text-neutral-600 hover:text-neutral-950"
                          )}
                        >
                          Book
                        </button>
                        <button
                          type="button"
                          onClick={() => setCardMode("manage")}
                          className={cn(
                            "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-150",
                            cardMode === "manage"
                              ? "bg-[#14171a] text-white"
                              : "text-neutral-600 hover:text-neutral-950"
                          )}
                        >
                          Manage
                        </button>
                      </div>
                    </div>
                    <CardTitle
                      style={{ fontFamily: "var(--font-template1-serif)" }}
                      className="mt-1 text-3xl font-normal tracking-[-0.02em] text-neutral-950 sm:text-4xl"
                    >
                      {cardMode === "book"
                        ? "Reserve your table"
                        : "Manage reservation"}
                    </CardTitle>
                    <CardDescription className="text-sm text-neutral-600">
                      {cardMode === "book"
                        ? `Live availability in ${availability.timezone} (${availability.durationMin} min seating)`
                        : "Look up an existing booking using your reference and manage token"}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="px-6 pt-5 sm:px-8">
                    {cardMode === "manage" ? (
                      <div className="flex flex-col gap-5">
                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          <div className="flex flex-col gap-2">
                            <Label htmlFor="manage-ref">Reference</Label>
                            <Input
                              id="manage-ref"
                              value={manageRef}
                              onChange={(e) => setManageRef(e.target.value)}
                              placeholder="UMB-4821"
                              className="h-11 rounded-xl border-neutral-900/15 bg-[#f8f6f2] font-mono"
                            />
                          </div>
                          <div className="flex flex-col gap-2">
                            <Label htmlFor="manage-token">Manage token</Label>
                            <Input
                              id="manage-token"
                              value={manageToken}
                              onChange={(e) => setManageToken(e.target.value)}
                              placeholder="Enter token"
                              className="h-11 rounded-xl border-neutral-900/15 bg-[#f8f6f2]"
                            />
                          </div>
                        </div>

                        <Button
                          type="button"
                          disabled={isManaging}
                          onClick={() => void handleFetchReservation()}
                          className="h-11 rounded-full bg-[#14171a] text-sm font-medium text-white hover:bg-[#3f5973]"
                        >
                          {isManaging ? "Searching" : "Find reservation"}
                        </Button>

                        {manageError && (
                          <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                            {manageError}
                          </p>
                        )}

                        {reservationDetail && (
                          <div className="flex flex-col gap-4 rounded-2xl border border-neutral-900/10 bg-[#f8f6f2] p-5 text-sm">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-medium text-neutral-950">
                                {reservationDetail.reference}
                              </span>
                              <Badge
                                variant={
                                  reservationDetail.status === "CANCELLED"
                                    ? "destructive"
                                    : "secondary"
                                }
                              >
                                {reservationDetail.status}
                              </Badge>
                            </div>

                            <dl className="grid grid-cols-2 gap-3.5 text-xs">
                              <div>
                                <dt className="text-neutral-500">Date</dt>
                                <dd className="mt-1 font-medium tabular-nums text-neutral-950">
                                  {formatDateInZone(
                                    reservationDetail.startsAt,
                                    reservationDetail.timezone
                                  )}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-neutral-500">Time</dt>
                                <dd className="mt-1 font-medium tabular-nums text-neutral-950">
                                  {formatTimeInZone(
                                    reservationDetail.startsAt,
                                    reservationDetail.timezone
                                  )}{" "}
                                  ({reservationDetail.timezone})
                                </dd>
                              </div>
                              <div>
                                <dt className="text-neutral-500">Party size</dt>
                                <dd className="mt-1 font-medium tabular-nums text-neutral-950">
                                  {reservationDetail.partySize} guests
                                </dd>
                              </div>
                              {reservationDetail.cancelUntil && (
                                <div>
                                  <dt className="text-neutral-500">
                                    Free cancel until
                                  </dt>
                                  <dd className="mt-1 font-medium tabular-nums text-neutral-950">
                                    {formatTimeInZone(
                                      reservationDetail.cancelUntil,
                                      reservationDetail.timezone
                                    )}
                                  </dd>
                                </div>
                              )}
                            </dl>

                            {reservationDetail.specialRequests && (
                              <p className="text-xs text-neutral-600">
                                Notes: {reservationDetail.specialRequests}
                              </p>
                            )}

                            {reservationDetail.canCancel && (
                              <Button
                                type="button"
                                variant="destructive"
                                disabled={isManaging}
                                onClick={() => void handleCancelReservation()}
                                className="h-11 rounded-full text-sm font-medium"
                              >
                                Cancel reservation
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    ) : confirmedBooking ? (
                      <div className="flex flex-col gap-5 py-2">
                        <div className="flex items-start gap-3 rounded-2xl border border-[#8bb1d4]/50 bg-[#f8f6f2] p-4">
                          <CalendarCheck className="mt-0.5 size-4 shrink-0 stroke-[1.6] text-[#3f5973]" />
                          <div className="flex flex-col gap-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-medium text-neutral-950">
                                {confirmedBooking.status === "CONFIRMED"
                                  ? "Reservation confirmed"
                                  : "Reservation pending confirmation"}
                              </p>
                              <Badge variant="secondary" className="text-xs">
                                {confirmedBooking.status}
                              </Badge>
                            </div>
                            <p className="text-xs leading-relaxed text-neutral-600">
                              Reference{" "}
                              <span className="font-mono font-medium text-neutral-950">
                                {confirmedBooking.reference}
                              </span>{" "}
                              for {confirmedBooking.restaurant.name}
                            </p>
                          </div>
                        </div>

                        <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-neutral-900/10 bg-[#f8f6f2] p-5 text-sm">
                          <div>
                            <dt className="text-xs text-neutral-500">Branch</dt>
                            <dd className="mt-1 font-medium text-neutral-950">
                              {selectedBranch.name}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs text-neutral-500">Party</dt>
                            <dd className="mt-1 font-medium tabular-nums text-neutral-950">
                              {confirmedBooking.partySize} guests
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs text-neutral-500">Date</dt>
                            <dd className="mt-1 font-medium tabular-nums text-neutral-950">
                              {formatDateInZone(
                                confirmedBooking.startsAt,
                                selectedBranch.timezone
                              )}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs text-neutral-500">
                              Time ({selectedBranch.timezone})
                            </dt>
                            <dd className="mt-1 font-medium tabular-nums text-neutral-950">
                              {formatTimeInZone(
                                confirmedBooking.startsAt,
                                selectedBranch.timezone
                              )}
                            </dd>
                          </div>
                        </dl>

                        <div className="flex flex-col gap-2.5 sm:flex-row">
                          <Button
                            type="button"
                            onClick={() =>
                              void handleFetchReservation(
                                confirmedBooking.reference,
                                confirmedBooking.manageToken
                              )
                            }
                            className="h-11 flex-1 rounded-full bg-[#14171a] text-sm font-medium text-white hover:bg-[#3f5973]"
                          >
                            View or cancel booking
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setConfirmedBooking(null)}
                            className="h-11 rounded-full border-neutral-900/20 text-sm font-medium text-neutral-950"
                          >
                            New booking
                          </Button>
                        </div>
                      </div>
                    ) : waitlistResult ? (
                      <div className="flex flex-col gap-5 py-2">
                        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                          <Clock className="mt-0.5 size-4 shrink-0 stroke-[1.6] text-amber-700" />
                          <div className="flex flex-col gap-1">
                            <p className="text-sm font-medium text-neutral-950">
                              Added to waitlist ({waitlistResult.status})
                            </p>
                            <p className="text-xs leading-relaxed tabular-nums text-neutral-600">
                              We&apos;ll reach out if a table for{" "}
                              {waitlistResult.partySize} opens up at{" "}
                              {formatTimeInZone(
                                waitlistResult.desiredStart,
                                selectedBranch.timezone
                              )}{" "}
                              on{" "}
                              {formatDateInZone(
                                waitlistResult.desiredStart,
                                selectedBranch.timezone
                              )}
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setWaitlistResult(null)}
                          className="h-11 rounded-full border-neutral-900/20 text-sm font-medium text-neutral-950"
                        >
                          Back to availability
                        </Button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        <div className="flex flex-col gap-2">
                          <Label htmlFor="reserve-branch">Branch</Label>
                          <Select
                            value={branchId}
                            onValueChange={handleBranchChange}
                          >
                            <SelectTrigger
                              id="reserve-branch"
                              className="h-11 w-full rounded-xl border-neutral-900/15 bg-[#f8f6f2]"
                            >
                              <SelectValue placeholder="Select branch" />
                            </SelectTrigger>
                            <SelectContent>
                              {restaurant.branches.map((branch) => (
                                <SelectItem key={branch.id} value={branch.id}>
                                  {branch.name}
                                  {!branch.booking.enabled ? " (Walk-in only)" : ""}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {!selectedBranch.booking.enabled ? (
                          <div className="rounded-2xl border border-neutral-900/10 bg-[#f8f6f2] p-5 text-sm text-neutral-600">
                            <p className="font-medium text-neutral-950">
                              Online reservations are not enabled for{" "}
                              {selectedBranch.name}
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed">
                              Visit us at {selectedBranch.address.line1},{" "}
                              {selectedBranch.address.city}. Walk-in counter service
                              is welcome during opening hours.
                            </p>
                          </div>
                        ) : (
                          <>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div className="flex flex-col gap-2">
                                <Label htmlFor="reserve-date">Date</Label>
                                <Input
                                  id="reserve-date"
                                  type="date"
                                  required
                                  value={date}
                                  onChange={(e) => handleDateChange(e.target.value)}
                                  className="h-11 rounded-xl border-neutral-900/15 bg-[#f8f6f2] tabular-nums"
                                />
                              </div>

                              <div className="flex flex-col gap-2">
                                <Label htmlFor="reserve-party">Party size</Label>
                                <Select
                                  value={String(partySize)}
                                  onValueChange={handlePartyChange}
                                >
                                  <SelectTrigger
                                    id="reserve-party"
                                    className="h-11 w-full rounded-xl border-neutral-900/15 bg-[#f8f6f2]"
                                  >
                                    <SelectValue placeholder="Guests" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {partyOptions.map((count) => (
                                      <SelectItem
                                        key={count}
                                        value={String(count)}
                                      >
                                        {count} {count === 1 ? "guest" : "guests"}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            <div className="flex flex-col gap-2.5">
                              <div className="flex items-center justify-between">
                                <Label>
                                  Available times ({availability.timezone})
                                </Label>
                                {isLoadingSlots && (
                                  <span className="text-xs text-[#3f5973]">
                                    Updating
                                  </span>
                                )}
                              </div>

                              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                                {availability.slots.map((slot) => {
                                  const label = formatTimeInZone(
                                    slot.startsAt,
                                    availability.timezone
                                  );
                                  const canWaitlist =
                                    !slot.available &&
                                    slot.waitlistable &&
                                    Boolean(selectedBranch.booking.waitlist);
                                  const isSelectable = slot.available || canWaitlist;
                                  const isSelected =
                                    selectedSlot?.startsAt === slot.startsAt;

                                  return (
                                    <Button
                                      key={slot.startsAt}
                                      type="button"
                                      variant={isSelected ? "default" : "outline"}
                                      disabled={!isSelectable}
                                      onClick={() => setSelectedSlot(slot)}
                                      className={cn(
                                        "h-11 flex-col gap-0 rounded-xl px-2 py-2 text-xs font-medium tabular-nums shadow-none",
                                        isSelected
                                          ? "border-0 bg-[#14171a] text-white hover:bg-[#3f5973]"
                                          : "border-neutral-900/15 bg-[#f8f6f2] text-neutral-900 hover:border-neutral-950 hover:bg-white",
                                        canWaitlist &&
                                          !isSelected &&
                                          "border-amber-300 bg-amber-50/50 text-amber-900 hover:bg-amber-50"
                                      )}
                                    >
                                      <span>{label}</span>
                                      {canWaitlist && (
                                        <span className="text-[10px] opacity-80">
                                          Waitlist
                                        </span>
                                      )}
                                    </Button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="flex flex-col gap-2">
                              <Label htmlFor="reserve-name">Full name</Label>
                              <Input
                                id="reserve-name"
                                type="text"
                                required
                                placeholder="Ana Silva"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="h-11 rounded-xl border-neutral-900/15 bg-[#f8f6f2]"
                              />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div className="flex flex-col gap-2">
                                <Label htmlFor="reserve-email">Email</Label>
                                <Input
                                  id="reserve-email"
                                  type="email"
                                  required
                                  placeholder="ana@example.com"
                                  value={email}
                                  onChange={(e) => setEmail(e.target.value)}
                                  className="h-11 rounded-xl border-neutral-900/15 bg-[#f8f6f2]"
                                />
                              </div>

                              <div className="flex flex-col gap-2">
                                <Label htmlFor="reserve-phone">Phone</Label>
                                <Input
                                  id="reserve-phone"
                                  type="tel"
                                  required
                                  placeholder="+351 912 345 678"
                                  value={phone}
                                  onChange={(e) => setPhone(e.target.value)}
                                  className="h-11 rounded-xl border-neutral-900/15 bg-[#f8f6f2] tabular-nums"
                                />
                              </div>
                            </div>

                            <div className="flex flex-col gap-2">
                              <Label htmlFor="reserve-notes">
                                Notes (optional)
                              </Label>
                              <Textarea
                                id="reserve-notes"
                                rows={2}
                                placeholder="Window table, dietary needs, or occasion"
                                value={specialRequests}
                                onChange={(e) => setSpecialRequests(e.target.value)}
                                className="rounded-xl border-neutral-900/15 bg-[#f8f6f2]"
                              />
                            </div>

                            {selectedBranch.booking.policy && (
                              <div
                                className="text-xs text-neutral-500 [&_p]:leading-relaxed"
                                dangerouslySetInnerHTML={{
                                  __html: sanitizeRichHtml(
                                    selectedBranch.booking.policy
                                  ),
                                }}
                              />
                            )}

                            {bookingError && (
                              <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                                {bookingError}
                              </p>
                            )}

                            <Template1ReserveButton
                              type="submit"
                              disabled={isSubmitting || !selectedSlot}
                              label={
                                isSubmitting
                                  ? "Submitting"
                                  : selectedSlot && !selectedSlot.available
                                    ? "Join waitlist"
                                    : "Confirm reservation"
                              }
                              className="mt-1 h-12 w-full text-[15px]"
                            />
                          </>
                        )}
                      </form>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>
        </main>
      </Template1PageMotion>

      <Template1Footer data={chrome} />
    </div>
  );
}
