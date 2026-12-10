"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  Star,
} from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import type { Template1Testimonial } from "./umarella-data";
import type {
  Template1ChromeData,
  Template1DishOfDayData,
} from "./data";
import { Template1Footer } from "./Template1Footer";
import { Template1Header } from "./Template1Header";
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

  // Step 3: View / Cancel reservation state
  const [cardMode, setCardMode] = useState<"book" | "manage">("book");
  const [manageRef, setManageRef] = useState("UMB-DEMO1");
  const [manageToken, setManageToken] = useState("demo-token");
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

  const galleryPhotos = restaurant.images.filter((i) => i.kind !== "COVER");
  const heroImage =
    restaurant.images.find((i) => i.kind === "COVER") ?? galleryPhotos[0];
  const activeDishOfDay =
    dishesOfDay.find((d) => d.branchId === selectedBranch.id) ??
    dishesOfDay.find((d) => d.branchId === mainBranch.id) ??
    null;

  return (
    <div id="top" className="min-h-screen bg-white text-neutral-900">
      <Template1Header data={chrome} />

      <main className="mx-auto w-full max-w-7xl px-6 pt-4 pb-24 sm:px-10 sm:pt-6 sm:pb-32 lg:px-12">
        {/* Top Banner Image */}
        <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
          {heroImage && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={heroImage.url}
              alt={heroImage.alt}
              className="block aspect-[16/7] min-h-[240px] max-h-[480px] w-full object-cover"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
            <span className="text-xs font-medium tracking-[0.18em] text-white/85 uppercase">
              {restaurant.name}
            </span>
            <h1
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="mt-1 text-4xl leading-none font-normal tracking-[-0.01em] text-white sm:text-6xl"
            >
              Reservations
            </h1>
          </div>
        </div>

        {/* Left: Dish of the Day + Photos / Reviews | Right: Live Availability & Booking */}
        <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            {activeDishOfDay && (
              <Link
                href={activeDishOfDay.href}
                className="group mb-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-5 transition-colors duration-200 hover:border-neutral-300 hover:bg-neutral-50 sm:flex-row sm:items-center sm:p-6"
              >
                <div className="flex items-center gap-4">
                  {activeDishOfDay.imageUrl && (
                    <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-white sm:size-20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activeDishOfDay.imageUrl}
                        alt={activeDishOfDay.name}
                        className="block size-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="bg-[#8bb1d4]/20 text-[10px] font-medium tracking-[0.14em] text-[#3f5973] uppercase"
                      >
                        Dish of the Day
                      </Badge>
                      <span className="text-xs font-medium tabular-nums text-neutral-900">
                        {activeDishOfDay.price}
                      </span>
                    </div>
                    <h2
                      style={{ fontFamily: "var(--font-template1-serif)" }}
                      className="text-2xl font-medium tracking-[-0.01em] text-neutral-900"
                    >
                      {activeDishOfDay.name}
                    </h2>
                    <p className="text-xs leading-relaxed text-neutral-600 sm:text-sm">
                      {activeDishOfDay.description}
                    </p>
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium tracking-[0.14em] text-[#3f5973] uppercase transition-transform duration-200 group-hover:translate-x-0.5">
                  <span>View Menu</span>
                  <ArrowRight className="size-3.5" />
                </span>
              </Link>
            )}

            <Tabs defaultValue="photos" className="w-full">
              <div className="border-b border-neutral-200">
                <TabsList
                  variant="line"
                  aria-label="Venue details"
                  className="flex h-auto w-full justify-start gap-8 bg-transparent p-0 sm:gap-12"
                >
                  {[
                    { id: "photos", label: "Photos" },
                    ...(testimonials.length > 0
                      ? [{ id: "reviews", label: "Reviews" }]
                      : []),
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
                  {galleryPhotos.map((photo) => (
                    <figure
                      key={photo.url}
                      className="group flex flex-col gap-2.5"
                    >
                      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.url}
                          alt={photo.alt}
                          className="block aspect-[4/3] h-auto w-full object-cover transition-transform duration-500 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                      </div>
                      <figcaption className="flex flex-col gap-0.5">
                        <span
                          style={{ fontFamily: "var(--font-template1-serif)" }}
                          className="text-xl font-medium text-neutral-900"
                        >
                          {photo.alt}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </TabsContent>

              {testimonials.length > 0 && (
                <TabsContent
                  value="reviews"
                  className="mt-8 animate-in fade-in-0 duration-300 ease-[var(--ease-out)] motion-reduce:animate-none"
                >
                  <div className="flex flex-col gap-4">
                    {testimonials.map((review, idx) => (
                      <Card
                        key={`${review.name}-${idx}`}
                        className="rounded-2xl border border-neutral-200 bg-white py-5 shadow-none ring-0"
                      >
                        <CardContent className="flex flex-col gap-3 px-6">
                          <div
                            className="flex items-center gap-1 text-[#4b6a88]"
                            aria-label="5 out of 5 stars"
                          >
                            {Array.from({ length: 5 }).map((_, starIdx) => (
                              <Star
                                key={starIdx}
                                className="size-4 fill-current"
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <blockquote
                            style={{ fontFamily: "var(--font-template1-serif)" }}
                            className="text-xl leading-snug text-neutral-900 sm:text-2xl"
                          >
                            &ldquo;{review.quote}&rdquo;
                          </blockquote>
                          <span className="text-xs font-medium tracking-[0.1em] text-neutral-600 uppercase">
                            {review.name}
                          </span>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
              )}
            </Tabs>
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <Card className="rounded-2xl border border-neutral-200 bg-white py-6 shadow-sm ring-0">
              <CardHeader className="border-b border-neutral-200/80 px-6 pb-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium tracking-[0.16em] text-neutral-500 uppercase">
                    Table Reservations
                  </span>
                  <div className="flex gap-1 rounded-full bg-neutral-100 p-0.5">
                    <button
                      type="button"
                      onClick={() => setCardMode("book")}
                      className={cn(
                        "rounded-full px-3 py-1 text-[11px] font-medium transition-colors",
                        cardMode === "book"
                          ? "bg-white text-neutral-900 shadow-xs"
                          : "text-neutral-500 hover:text-neutral-900"
                      )}
                    >
                      Book
                    </button>
                    <button
                      type="button"
                      onClick={() => setCardMode("manage")}
                      className={cn(
                        "rounded-full px-3 py-1 text-[11px] font-medium transition-colors",
                        cardMode === "manage"
                          ? "bg-white text-neutral-900 shadow-xs"
                          : "text-neutral-500 hover:text-neutral-900"
                      )}
                    >
                      Manage
                    </button>
                  </div>
                </div>
                <CardTitle
                  style={{ fontFamily: "var(--font-template1-serif)" }}
                  className="text-3xl font-normal tracking-[-0.01em] text-neutral-900 sm:text-4xl"
                >
                  {cardMode === "book"
                    ? "Reserve Your Table"
                    : "Manage Reservation"}
                </CardTitle>
                <CardDescription className="text-sm text-neutral-600">
                  {cardMode === "book"
                    ? `Live availability in ${availability.timezone} (${availability.durationMin} min seating).`
                    : "Look up an existing booking using your reference and manage token."}
                </CardDescription>
              </CardHeader>

              <CardContent className="px-6 pt-4">
                {cardMode === "manage" ? (
                  <div className="flex flex-col gap-5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="manage-ref">Reference</Label>
                        <Input
                          id="manage-ref"
                          value={manageRef}
                          onChange={(e) => setManageRef(e.target.value)}
                          placeholder="UMB-DEMO1"
                          className="h-10 rounded-lg border-neutral-300"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="manage-token">Manage Token</Label>
                        <Input
                          id="manage-token"
                          value={manageToken}
                          onChange={(e) => setManageToken(e.target.value)}
                          placeholder="demo-token"
                          className="h-10 rounded-lg border-neutral-300"
                        />
                      </div>
                    </div>

                    <Button
                      type="button"
                      disabled={isManaging}
                      onClick={() => void handleFetchReservation()}
                      className="h-10 rounded-full bg-[#4b6a88] text-xs font-medium tracking-[0.14em] text-white uppercase hover:bg-[#3f5973]"
                    >
                      {isManaging ? "Loading..." : "Find Reservation"}
                    </Button>

                    {manageError && (
                      <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        {manageError}
                      </p>
                    )}

                    {reservationDetail && (
                      <div className="flex flex-col gap-4 rounded-xl border border-neutral-200 p-4 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-neutral-900">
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

                        <dl className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <dt className="text-neutral-500 uppercase">Date</dt>
                            <dd className="mt-0.5 font-medium text-neutral-900">
                              {formatDateInZone(
                                reservationDetail.startsAt,
                                reservationDetail.timezone
                              )}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-neutral-500 uppercase">Time</dt>
                            <dd className="mt-0.5 font-medium text-neutral-900">
                              {formatTimeInZone(
                                reservationDetail.startsAt,
                                reservationDetail.timezone
                              )}{" "}
                              ({reservationDetail.timezone})
                            </dd>
                          </div>
                          <div>
                            <dt className="text-neutral-500 uppercase">
                              Party Size
                            </dt>
                            <dd className="mt-0.5 font-medium text-neutral-900">
                              {reservationDetail.partySize} guests
                            </dd>
                          </div>
                          {reservationDetail.cancelUntil && (
                            <div>
                              <dt className="text-neutral-500 uppercase">
                                Free Cancel Until
                              </dt>
                              <dd className="mt-0.5 font-medium text-neutral-900">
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
                            className="h-10 rounded-full text-xs tracking-[0.14em] uppercase"
                          >
                            Cancel Reservation
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                ) : confirmedBooking ? (
                  <div className="flex flex-col gap-5 py-2">
                    <div className="flex items-start gap-3 rounded-xl border border-[#8bb1d4]/50 bg-[#8bb1d4]/15 p-4">
                      <CalendarCheck className="mt-0.5 size-5 shrink-0 text-[#3f5973]" />
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-neutral-900">
                            {confirmedBooking.status === "CONFIRMED"
                              ? "Reservation Confirmed"
                              : "Reservation Pending Confirmation"}
                          </p>
                          <Badge variant="secondary" className="text-[10px]">
                            {confirmedBooking.status}
                          </Badge>
                        </div>
                        <p className="text-xs leading-relaxed text-neutral-600">
                          Reference{" "}
                          <span className="font-mono font-medium text-neutral-900">
                            {confirmedBooking.reference}
                          </span>{" "}
                          for {confirmedBooking.restaurant.name}.
                        </p>
                      </div>
                    </div>

                    <dl className="grid grid-cols-2 gap-4 rounded-xl border border-neutral-200 p-4 text-sm">
                      <div>
                        <dt className="text-xs text-neutral-500 uppercase">
                          Branch
                        </dt>
                        <dd className="mt-0.5 font-medium text-neutral-900">
                          {selectedBranch.name}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-neutral-500 uppercase">
                          Party
                        </dt>
                        <dd className="mt-0.5 font-medium text-neutral-900">
                          {confirmedBooking.partySize} guests
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-neutral-500 uppercase">
                          Date
                        </dt>
                        <dd className="mt-0.5 font-medium text-neutral-900">
                          {formatDateInZone(
                            confirmedBooking.startsAt,
                            selectedBranch.timezone
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-neutral-500 uppercase">
                          Time ({selectedBranch.timezone})
                        </dt>
                        <dd className="mt-0.5 font-medium text-neutral-900">
                          {formatTimeInZone(
                            confirmedBooking.startsAt,
                            selectedBranch.timezone
                          )}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Button
                        type="button"
                        onClick={() =>
                          void handleFetchReservation(
                            confirmedBooking.reference,
                            confirmedBooking.manageToken
                          )
                        }
                        className="h-10 flex-1 rounded-full bg-[#4b6a88] text-xs font-medium tracking-[0.14em] text-white uppercase hover:bg-[#3f5973]"
                      >
                        View / Cancel Booking
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setConfirmedBooking(null)}
                        className="h-10 rounded-full border-neutral-300 text-xs font-medium tracking-[0.14em] uppercase"
                      >
                        New Booking
                      </Button>
                    </div>
                  </div>
                ) : waitlistResult ? (
                  <div className="flex flex-col gap-5 py-2">
                    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                      <Clock className="mt-0.5 size-5 shrink-0 text-amber-700" />
                      <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium text-neutral-900">
                          Added to Waitlist ({waitlistResult.status})
                        </p>
                        <p className="text-xs leading-relaxed text-neutral-600">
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
                          .
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setWaitlistResult(null)}
                      className="h-10 rounded-full border-neutral-300 text-xs font-medium tracking-[0.14em] uppercase"
                    >
                      Back to Availability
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
                          className="h-10 w-full rounded-lg border-neutral-300"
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
                      <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-600">
                        <p className="font-medium text-neutral-900">
                          Online reservations are not enabled for{" "}
                          {selectedBranch.name}.
                        </p>
                        <p className="mt-1 text-xs">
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
                              className="h-10 rounded-lg border-neutral-300"
                            />
                          </div>

                          <div className="flex flex-col gap-2">
                            <Label htmlFor="reserve-party">Party Size</Label>
                            <Select
                              value={String(partySize)}
                              onValueChange={handlePartyChange}
                            >
                              <SelectTrigger
                                id="reserve-party"
                                className="h-10 w-full rounded-lg border-neutral-300"
                              >
                                <SelectValue placeholder="Guests" />
                              </SelectTrigger>
                              <SelectContent>
                                {partyOptions.map((count) => (
                                  <SelectItem
                                    key={count}
                                    value={String(count)}
                                  >
                                    {count} {count === 1 ? "Guest" : "Guests"}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between">
                            <Label>
                              Available Times ({availability.timezone})
                            </Label>
                            {isLoadingSlots && (
                              <span className="text-xs text-neutral-500">
                                Updating...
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
                                    "h-auto flex-col gap-0.5 rounded-lg px-2 py-2 text-xs tabular-nums",
                                    isSelected &&
                                      "bg-[#4b6a88] text-white hover:bg-[#3f5973]",
                                    canWaitlist &&
                                      !isSelected &&
                                      "border-amber-300 text-amber-900 hover:bg-amber-50"
                                  )}
                                >
                                  <span>{label}</span>
                                  {canWaitlist && (
                                    <span className="text-[9px] tracking-wider uppercase opacity-80">
                                      Waitlist
                                    </span>
                                  )}
                                </Button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <Label htmlFor="reserve-name">Full Name</Label>
                          <Input
                            id="reserve-name"
                            type="text"
                            required
                            placeholder="Ana Silva"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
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
                              placeholder="ana@example.com"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              className="h-10 rounded-lg border-neutral-300"
                            />
                          </div>

                          <div className="flex flex-col gap-2">
                            <Label htmlFor="reserve-phone">
                              Phone (E.164)
                            </Label>
                            <Input
                              id="reserve-phone"
                              type="tel"
                              required
                              placeholder="+351912345678"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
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
                            rows={2}
                            placeholder="A quiet table by the window, allergies, occasion..."
                            value={specialRequests}
                            onChange={(e) => setSpecialRequests(e.target.value)}
                            className="rounded-lg border-neutral-300"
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
                          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                            {bookingError}
                          </p>
                        )}

                        <Template1ReserveButton
                          type="submit"
                          disabled={isSubmitting || !selectedSlot}
                          label={
                            isSubmitting
                              ? "Submitting..."
                              : selectedSlot && !selectedSlot.available
                                ? "Join Waitlist"
                                : "Confirm Reservation"
                          }
                          className="mt-1 h-12 w-full text-xs tracking-[0.16em]"
                        />
                      </>
                    )}
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Template1Footer data={chrome} />
    </div>
  );
}
