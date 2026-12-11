"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { CalendarCheck, CheckCircle2, Clock, MapPin } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { umarella } from "@/shared/umarella-demo";
import {
  formatBranchHours,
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
import type { Template2ChromeData } from "./data";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2PageBanner } from "./Template2PageBanner";

interface Template2ReservePageProps {
  chrome: Template2ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  featuredDish: {
    name: string;
    description: string;
    price: string;
    imageUrl: string;
  } | null;
  initialBranchSlug?: string;
}

export function Template2ReservePage({
  chrome,
  restaurant,
  initialAvailability,
  featuredDish,
  initialBranchSlug,
}: Template2ReservePageProps) {
  const mainBranch = getMainBranch(restaurant);
  const initialBranch =
    restaurant.branches.find((b) => b.slug === initialBranchSlug) ?? mainBranch;

  const [branchId, setBranchId] = useState(initialBranch.id);
  const selectedBranch = useMemo(
    () => restaurant.branches.find((b) => b.id === branchId) ?? mainBranch,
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
        setBookingError(apiErr?.message ?? "Could not load available times.");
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
    if (!ref.trim() || !token.trim()) return;
    setIsManaging(true);
    setManageError(null);
    try {
      const detail = await umarella<UmarellaReservationDetail>(
        `/v1/public/restaurants/${restaurant.slug}/reservations/${encodeURIComponent(ref.trim())}?token=${encodeURIComponent(token.trim())}`
      );
      setReservationDetail(detail);
    } catch (err) {
      const apiErr = err as UmarellaApiError;
      setManageError(apiErr?.message ?? "Reservation could not be found.");
    } finally {
      setIsManaging(false);
    }
  };

  const handleCancelReservation = async () => {
    if (!reservationDetail || !manageToken.trim()) return;
    setIsManaging(true);
    setManageError(null);
    try {
      const updated = await umarella<UmarellaReservationDetail>(
        `/v1/public/restaurants/${restaurant.slug}/reservations/${encodeURIComponent(reservationDetail.reference)}/cancel`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: manageToken.trim() }),
        }
      );
      setReservationDetail(updated);
    } catch (err) {
      const apiErr = err as UmarellaApiError;
      setManageError(apiErr?.message ?? "Could not cancel reservation.");
    } finally {
      setIsManaging(false);
    }
  };

  const branchHours = formatBranchHours(selectedBranch);
  const policyHtml = sanitizeRichHtml(
    selectedBranch.booking.policy ?? restaurant.cancellationPolicy
  );

  return (
    <div className="flex min-h-screen w-full flex-col bg-white text-[#231E41]">
      <Template2Header data={chrome} />

      <Template2PageBanner
        title="Reservations"
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-10 sm:py-16 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Table reservation form column */}
          <div className="lg:col-span-7">
            <Card className="rounded-none border border-[#ECEEF4] bg-white p-0 shadow-[0_12px_32px_rgba(35,30,65,0.05)] ring-0">
              <CardHeader className="border-b border-[#ECEEF4] bg-[#F3F4F8] px-6 py-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-xl font-extrabold text-[#231E41]">
                      Book a Table
                    </CardTitle>
                    <CardDescription className="mt-1 text-sm text-[#6F6F87]">
                      Select your branch, date, party size, and arrival time.
                    </CardDescription>
                  </div>
                  <Badge className="rounded-none bg-[#F5C332] px-3 py-1 text-xs font-bold text-[#231E41]">
                    Instant confirmation
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-6 sm:p-8">
                <Tabs
                  value={cardMode}
                  onValueChange={(v) => setCardMode(v as "book" | "manage")}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-2 rounded-none bg-[#F3F4F8] p-1">
                    <TabsTrigger
                      value="book"
                      className="rounded-none text-sm font-semibold text-[#6F6F87] data-active:bg-[#F5C332] data-active:text-[#231E41] data-active:shadow-none"
                    >
                      New Reservation
                    </TabsTrigger>
                    <TabsTrigger
                      value="manage"
                      className="rounded-none text-sm font-semibold text-[#6F6F87] data-active:bg-[#F5C332] data-active:text-[#231E41] data-active:shadow-none"
                    >
                      Manage Booking
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="book" className="mt-6">
                    {confirmedBooking ? (
                      <div className="flex flex-col gap-5 border border-[#ECEEF4] bg-[#F3F4F8] p-6">
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-[#78B833]" />
                          <div>
                            <h2 className="text-xl font-extrabold text-[#231E41]">
                              Table Reserved
                            </h2>
                            <p className="mt-1 text-sm text-[#6F6F87]">
                              Reference{" "}
                              <span className="font-bold text-[#231E41] tabular-nums">
                                {confirmedBooking.reference}
                              </span>{" "}
                              is confirmed for {confirmedBooking.partySize}{" "}
                              {confirmedBooking.partySize === 1
                                ? "guest"
                                : "guests"}
                              .
                            </p>
                          </div>
                        </div>

                        <Separator className="bg-[#E2E5EE]" />

                        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                          <div>
                            <dt className="text-xs font-semibold text-[#6F6F87] uppercase">
                              Branch
                            </dt>
                            <dd className="mt-0.5 font-semibold text-[#231E41]">
                              {selectedBranch.name}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold text-[#6F6F87] uppercase">
                              Date & Time
                            </dt>
                            <dd className="mt-0.5 font-semibold text-[#231E41] tabular-nums">
                              {formatDateInZone(
                                confirmedBooking.startsAt,
                                selectedBranch.timezone
                              )}{" "}
                              at{" "}
                              {formatTimeInZone(
                                confirmedBooking.startsAt,
                                selectedBranch.timezone
                              )}
                            </dd>
                          </div>
                        </dl>

                        <div className="flex flex-wrap gap-3 pt-2">
                          <Button
                            type="button"
                            onClick={() => {
                              setCardMode("manage");
                              void handleFetchReservation(
                                confirmedBooking.reference,
                                confirmedBooking.manageToken
                              );
                            }}
                            className="h-11 rounded-none bg-[#F5C332] px-6 text-sm font-semibold text-[#231E41] shadow-none hover:bg-[#e7b524]"
                          >
                            View or Cancel Booking
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setConfirmedBooking(null)}
                            className="h-11 rounded-none border-[#E2E5EE] bg-white px-6 text-sm font-semibold text-[#231E41]"
                          >
                            Book Another Table
                          </Button>
                        </div>
                      </div>
                    ) : waitlistResult ? (
                      <div className="flex flex-col gap-4 border border-[#ECEEF4] bg-[#F3F4F8] p-6">
                        <h2 className="text-xl font-extrabold text-[#231E41]">
                          Added to Waitlist
                        </h2>
                        <p className="text-sm text-[#6F6F87]">
                          We&apos;ve added your party of{" "}
                          {waitlistResult.partySize} for{" "}
                          {formatTimeInZone(
                            waitlistResult.desiredStart,
                            selectedBranch.timezone
                          )}{" "}
                          and will notify you as soon as a table opens.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setWaitlistResult(null)}
                          className="h-11 w-fit rounded-none border-[#E2E5EE] bg-white px-6 text-sm font-semibold text-[#231E41]"
                        >
                          Back to Form
                        </Button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        {/* Branch, Date & Party Size */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                          <div className="flex flex-col gap-2">
                            <Label
                              htmlFor="reserve-branch"
                              className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                            >
                              Branch
                            </Label>
                            <Select
                              value={branchId}
                              onValueChange={handleBranchChange}
                            >
                              <SelectTrigger
                                id="reserve-branch"
                                className="h-11 w-full rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                              >
                                <SelectValue placeholder="Choose branch" />
                              </SelectTrigger>
                              <SelectContent>
                                {restaurant.branches.map((branch) => (
                                  <SelectItem key={branch.id} value={branch.id}>
                                    {branch.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="flex flex-col gap-2">
                            <Label
                              htmlFor="reserve-date"
                              className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                            >
                              Date
                            </Label>
                            <Input
                              id="reserve-date"
                              type="date"
                              value={date}
                              onChange={(e) => handleDateChange(e.target.value)}
                              disabled={!selectedBranch.booking.enabled}
                              required
                              className="h-11 rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41] tabular-nums"
                            />
                          </div>

                          <div className="flex flex-col gap-2">
                            <Label
                              htmlFor="reserve-party"
                              className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                            >
                              Guests
                            </Label>
                            <Select
                              value={String(partySize)}
                              onValueChange={handlePartyChange}
                              disabled={!selectedBranch.booking.enabled}
                            >
                              <SelectTrigger
                                id="reserve-party"
                                className="h-11 w-full rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41] tabular-nums"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Array.from(
                                  { length: maxParty - minParty + 1 },
                                  (_, idx) => minParty + idx
                                ).map((count) => (
                                  <SelectItem key={count} value={String(count)}>
                                    {count} {count === 1 ? "guest" : "guests"}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {!selectedBranch.booking.enabled ? (
                          <div className="border border-[#E2E5EE] bg-[#F3F4F8] p-5 text-sm text-[#6F6F87]">
                            <p className="font-semibold text-[#231E41]">
                              Walk-in service only at {selectedBranch.name}
                            </p>
                            <p className="mt-1">
                              Online table reservations are available at our
                              Lisboa and Porto dining rooms.
                            </p>
                          </div>
                        ) : (
                          <>
                            {/* Time slots */}
                            <div className="flex flex-col gap-2.5">
                              <div className="flex items-center justify-between">
                                <Label className="text-xs font-bold tracking-wide text-[#231E41] uppercase">
                                  Available Times
                                </Label>
                                <span className="text-xs text-[#6F6F87]">
                                  {isLoadingSlots
                                    ? "Updating..."
                                    : `${availability.durationMin} min seating`}
                                </span>
                              </div>

                              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                                {availability.slots.map((slot) => {
                                  const timeLabel = formatTimeInZone(
                                    slot.startsAt,
                                    selectedBranch.timezone
                                  );
                                  const isSelected =
                                    selectedSlot?.startsAt === slot.startsAt;
                                  const disabled =
                                    !slot.available && !slot.waitlistable;

                                  return (
                                    <Button
                                      key={slot.startsAt}
                                      type="button"
                                      disabled={disabled}
                                      variant="outline"
                                      onClick={() => setSelectedSlot(slot)}
                                      className={cn(
                                        "h-11 flex-col gap-0 rounded-none border text-xs font-semibold tabular-nums shadow-none",
                                        isSelected
                                          ? "border-[#F5C332] bg-[#F5C332] text-[#231E41] hover:bg-[#e7b524]"
                                          : "border-[#E2E5EE] bg-[#F3F4F8] text-[#231E41] hover:bg-[#E7E9F1]",
                                        disabled &&
                                          "bg-white text-[#9EA0B3] line-through opacity-50"
                                      )}
                                    >
                                      <span>{timeLabel}</span>
                                      {!slot.available && slot.waitlistable && (
                                        <span className="text-[10px] font-medium text-[#6F6F87]">
                                          Waitlist
                                        </span>
                                      )}
                                    </Button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Guest details */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div className="flex flex-col gap-2">
                                <Label
                                  htmlFor="guest-name"
                                  className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                                >
                                  Full Name
                                </Label>
                                <Input
                                  id="guest-name"
                                  value={name}
                                  onChange={(e) => setName(e.target.value)}
                                  placeholder="Your name"
                                  required
                                  className="h-11 rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                                />
                              </div>

                              <div className="flex flex-col gap-2">
                                <Label
                                  htmlFor="guest-email"
                                  className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                                >
                                  Email
                                </Label>
                                <Input
                                  id="guest-email"
                                  type="email"
                                  value={email}
                                  onChange={(e) => setEmail(e.target.value)}
                                  placeholder="you@example.com"
                                  required
                                  className="h-11 rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                                />
                              </div>
                            </div>

                            <div className="flex flex-col gap-2">
                              <Label
                                htmlFor="guest-phone"
                                className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                              >
                                Phone
                              </Label>
                              <Input
                                id="guest-phone"
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+351 912 345 678"
                                required
                                className="h-11 rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41] tabular-nums"
                              />
                            </div>

                            <div className="flex flex-col gap-2">
                              <Label
                                htmlFor="guest-notes"
                                className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                              >
                                Special Requests (Optional)
                              </Label>
                              <Textarea
                                id="guest-notes"
                                value={specialRequests}
                                onChange={(e) =>
                                  setSpecialRequests(e.target.value)
                                }
                                placeholder="Allergies, celebration, window table..."
                                rows={3}
                                className="rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                              />
                            </div>

                            {bookingError && (
                              <p
                                role="alert"
                                className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                              >
                                {bookingError}
                              </p>
                            )}

                            <Button
                              type="submit"
                              disabled={isSubmitting || !selectedSlot}
                              className="h-12 w-full rounded-none bg-[#F5C332] px-7 text-sm font-semibold text-[#231E41] shadow-none transition-colors hover:bg-[#e7b524] sm:w-fit"
                            >
                              <CalendarCheck className="mr-2 size-4 stroke-[2]" />
                              {isSubmitting
                                ? "Submitting..."
                                : selectedSlot &&
                                    !selectedSlot.available &&
                                    selectedSlot.waitlistable
                                  ? "Join Waitlist"
                                  : "Confirm Reservation"}
                            </Button>
                          </>
                        )}
                      </form>
                    )}
                  </TabsContent>

                  <TabsContent value="manage" className="mt-6">
                    <div className="flex flex-col gap-5">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-2">
                          <Label
                            htmlFor="manage-ref"
                            className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                          >
                            Booking Reference
                          </Label>
                          <Input
                            id="manage-ref"
                            value={manageRef}
                            onChange={(e) => setManageRef(e.target.value)}
                            placeholder="UMB-DEMO1"
                            className="h-11 rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <Label
                            htmlFor="manage-token"
                            className="text-xs font-bold tracking-wide text-[#231E41] uppercase"
                          >
                            Manage Token
                          </Label>
                          <Input
                            id="manage-token"
                            value={manageToken}
                            onChange={(e) => setManageToken(e.target.value)}
                            placeholder="demo-token"
                            className="h-11 rounded-none border-[#E2E5EE] bg-white text-sm text-[#231E41]"
                          />
                        </div>
                      </div>

                      <Button
                        type="button"
                        disabled={isManaging || !manageRef || !manageToken}
                        onClick={() => void handleFetchReservation()}
                        className="h-11 w-fit rounded-none bg-[#F5C332] px-6 text-sm font-semibold text-[#231E41] shadow-none hover:bg-[#e7b524]"
                      >
                        {isManaging ? "Looking up..." : "Find Reservation"}
                      </Button>

                      {manageError && (
                        <p
                          role="alert"
                          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                          {manageError}
                        </p>
                      )}

                      {reservationDetail && (
                        <div className="flex flex-col gap-4 border border-[#ECEEF4] bg-[#F3F4F8] p-5">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-base font-extrabold text-[#231E41]">
                              {reservationDetail.reference}
                            </span>
                            <Badge className="rounded-none bg-white px-2.5 py-1 text-xs font-semibold text-[#231E41]">
                              {reservationDetail.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-[#6F6F87] tabular-nums">
                            {formatDateInZone(
                              reservationDetail.startsAt,
                              reservationDetail.timezone
                            )}{" "}
                            at{" "}
                            {formatTimeInZone(
                              reservationDetail.startsAt,
                              reservationDetail.timezone
                            )}{" "}
                            · {reservationDetail.partySize}{" "}
                            {reservationDetail.partySize === 1
                              ? "guest"
                              : "guests"}
                          </p>
                          {reservationDetail.specialRequests && (
                            <p className="text-sm text-[#6F6F87]">
                              Notes: {reservationDetail.specialRequests}
                            </p>
                          )}
                          {reservationDetail.canCancel &&
                            reservationDetail.status !== "CANCELLED" && (
                              <Button
                                type="button"
                                variant="destructive"
                                disabled={isManaging}
                                onClick={() => void handleCancelReservation()}
                                className="h-10 w-fit rounded-none px-5 text-xs font-semibold"
                              >
                                Cancel Reservation
                              </Button>
                            )}
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Right sidebar: branch hours, policy, featured dish */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <Card className="rounded-none border border-[#ECEEF4] bg-white p-0 shadow-[0_12px_32px_rgba(35,30,65,0.04)] ring-0">
              <CardHeader className="border-b border-[#ECEEF4] bg-[#F3F4F8] px-6 py-4">
                <CardTitle className="flex items-center gap-2 text-base font-extrabold text-[#231E41]">
                  <MapPin className="size-4 text-[#D49B00]" />
                  <span>{selectedBranch.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-5 p-6 text-sm">
                <div className="text-[#6F6F87]">
                  <p>{selectedBranch.address.line1}</p>
                  {selectedBranch.address.line2 && (
                    <p>{selectedBranch.address.line2}</p>
                  )}
                  <p>
                    {selectedBranch.address.postalCode}{" "}
                    {selectedBranch.address.city}
                  </p>
                  {selectedBranch.phone && (
                    <a
                      href={`tel:${selectedBranch.phone}`}
                      className="mt-2 inline-block font-semibold text-[#231E41] tabular-nums hover:text-[#D49B00]"
                    >
                      {selectedBranch.phone}
                    </a>
                  )}
                </div>

                <Separator className="bg-[#ECEEF4]" />

                <div className="flex flex-col gap-2.5">
                  <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#231E41] uppercase">
                    <Clock className="size-3.5 text-[#D49B00]" />
                    <span>Opening Hours</span>
                  </p>
                  <dl className="flex flex-col gap-2">
                    {branchHours.map((entry) => (
                      <div
                        key={entry.label}
                        className="flex items-center justify-between gap-4"
                      >
                        <dt className="font-medium text-[#231E41]">
                          {entry.label}
                        </dt>
                        <dd className="text-[#6F6F87] tabular-nums">
                          {entry.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {policyHtml && (
                  <>
                    <Separator className="bg-[#ECEEF4]" />
                    <div
                      className="flex flex-col gap-1.5 text-xs leading-relaxed text-[#6F6F87]"
                      dangerouslySetInnerHTML={{ __html: policyHtml }}
                    />
                  </>
                )}
              </CardContent>
            </Card>

            {featuredDish && (
              <Card className="overflow-hidden rounded-none border border-[#ECEEF4] bg-white p-0 shadow-[0_12px_32px_rgba(35,30,65,0.04)] ring-0">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3F4F8]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={featuredDish.imageUrl}
                    alt={featuredDish.name}
                    loading="lazy"
                    className="block size-full object-cover"
                  />
                  <Badge className="absolute top-3 left-3 rounded-none bg-[#F5C332] px-2.5 py-1 text-xs font-bold text-[#231E41]">
                    Dish of the Day
                  </Badge>
                </div>
                <div className="flex items-stretch justify-between bg-[#F3F4F8]">
                  <h3 className="truncate px-4 py-3.5 text-base font-bold text-[#231E41]">
                    {featuredDish.name}
                  </h3>
                  <div className="flex shrink-0 items-center bg-[#F5C332] px-4 py-3.5 text-sm font-bold text-[#231E41] tabular-nums">
                    {featuredDish.price}
                  </div>
                </div>
                <p className="p-4 text-sm leading-relaxed text-[#6F6F87]">
                  {featuredDish.description}
                </p>
              </Card>
            )}
          </div>
        </div>
      </main>

      <Template2Footer data={chrome} />
    </div>
  );
}
