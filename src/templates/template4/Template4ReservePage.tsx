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
import type { Template4ChromeData } from "./data";
import { Template4Footer } from "./Template4Footer";
import { Template4Header } from "./Template4Header";
import { Template4PageBanner } from "./Template4PageBanner";

interface Template4ReservePageProps {
  chrome: Template4ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  bannerImage: string;
  initialBranchSlug?: string;
}

export function Template4ReservePage({
  chrome,
  restaurant,
  initialAvailability,
  bannerImage,
  initialBranchSlug,
}: Template4ReservePageProps) {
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

  const isSlotWaitlistable = (slot: UmarellaAvailabilitySlot) =>
    !slot.available &&
    slot.waitlistable &&
    selectedBranch.booking.waitlist !== false;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedSlot) {
      setBookingError("Please select an available time slot.");
      return;
    }

    setIsSubmitting(true);
    setBookingError(null);

    try {
      if (isSlotWaitlistable(selectedSlot)) {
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
          "That time was just taken. Refreshing available times."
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
  const bookableBranchNames = restaurant.branches
    .filter((b) => b.booking.enabled)
    .map((b) => b.name);
  const policyHtml = sanitizeRichHtml(
    selectedBranch.booking.policy ?? restaurant.cancellationPolicy
  );
  const bannerSubtitle =
    bookableBranchNames.length > 0
      ? `Book your table online at ${bookableBranchNames.join(" or ")}, join a waitlist, or manage an existing booking.`
      : "Book your table online, join a waitlist, or manage an existing booking.";

  return (
    <div
      id="top"
      className="flex min-h-screen w-full flex-col bg-white text-[#666666]"
    >
      <Template4Header data={chrome} />

      <Template4PageBanner
        title="Reservation"
        subtitle={bannerSubtitle}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16 sm:py-24">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Booking & Manage Column */}
          <div className="lg:col-span-7">
            <Card className="gap-0 overflow-hidden rounded-[2px] border border-[#e5e5e5] bg-white py-0 shadow-none ring-0">
              <CardHeader className="bg-[#e52b34] px-6 py-6 text-white sm:px-8">
                <CardTitle className="text-2xl font-bold tracking-wider text-white uppercase">
                  Book your Table
                </CardTitle>
                <CardDescription className="mt-1 text-sm text-white/85">
                  Select your branch, date, party size, and arrival time.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6 sm:p-8">
                <Tabs
                  value={cardMode}
                  onValueChange={(v) => setCardMode(v as "book" | "manage")}
                  className="w-full"
                >
                  <TabsList className="grid h-auto w-full grid-cols-2 rounded-[2px] bg-[#fafafa] p-1 group-data-horizontal/tabs:h-auto">
                    <TabsTrigger
                      value="book"
                      className="h-auto rounded-[2px] py-2.5 text-xs font-semibold tracking-wider text-black/65 uppercase data-active:bg-[#e52b34] data-active:text-white data-active:shadow-none sm:text-sm"
                    >
                      New reservation
                    </TabsTrigger>
                    <TabsTrigger
                      value="manage"
                      className="h-auto rounded-[2px] py-2.5 text-xs font-semibold tracking-wider text-black/65 uppercase data-active:bg-[#e52b34] data-active:text-white data-active:shadow-none sm:text-sm"
                    >
                      Manage booking
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="book" className="mt-6">
                    {confirmedBooking ? (
                      <div className="flex flex-col gap-5 border border-[#e5e5e5] bg-[#fafafa] p-6">
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#e52b34]" />
                          <div>
                            <h2 className="text-xl font-bold text-black">
                              Table reserved
                            </h2>
                            <p className="mt-1 text-sm text-[#666666]">
                              Reference{" "}
                              <span className="font-bold text-black tabular-nums">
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

                        <Separator className="bg-[#e5e5e5]" />

                        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                          <div>
                            <dt className="text-xs font-semibold tracking-wider text-black/50 uppercase">
                              Branch
                            </dt>
                            <dd className="mt-1 font-medium text-black">
                              {selectedBranch.name}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold tracking-wider text-black/50 uppercase">
                              Date & time
                            </dt>
                            <dd className="mt-1 font-medium text-black tabular-nums">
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

                        <div className="flex flex-wrap gap-3 pt-1">
                          <Button
                            type="button"
                            onClick={() => {
                              setCardMode("manage");
                              void handleFetchReservation(
                                confirmedBooking.reference,
                                confirmedBooking.manageToken
                              );
                            }}
                            className="h-10 rounded-[2px] border-0 bg-[#e52b34] px-6 text-xs font-semibold tracking-wider text-white uppercase shadow-none hover:bg-[#c82028]"
                          >
                            View or cancel booking
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setConfirmedBooking(null)}
                            className="h-10 rounded-[2px] border-black/20 bg-white px-6 text-xs font-semibold tracking-wider text-black uppercase shadow-none hover:border-[#e52b34] hover:text-[#e52b34]"
                          >
                            Book another table
                          </Button>
                        </div>
                      </div>
                    ) : waitlistResult ? (
                      <div className="flex flex-col gap-4 border border-[#e5e5e5] bg-[#fafafa] p-6">
                        <h2 className="text-xl font-bold text-black">
                          Added to waitlist
                        </h2>
                        <p className="text-sm leading-relaxed text-[#666666]">
                          Your party of {waitlistResult.partySize} for{" "}
                          {formatTimeInZone(
                            waitlistResult.desiredStart,
                            selectedBranch.timezone
                          )}{" "}
                          is on the waitlist. We will notify you as soon as a
                          table opens.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setWaitlistResult(null)}
                          className="h-10 w-fit rounded-[2px] border-black/20 bg-white px-6 text-xs font-semibold tracking-wider text-black uppercase shadow-none hover:border-[#e52b34] hover:text-[#e52b34]"
                        >
                          Back to form
                        </Button>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-6"
                      >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                          <div className="flex flex-col gap-2">
                            <Label
                              htmlFor="t4-reserve-branch"
                              className="text-xs font-semibold tracking-wider text-black/70 uppercase"
                            >
                              Branch
                            </Label>
                            <Select
                              value={branchId}
                              onValueChange={handleBranchChange}
                            >
                              <SelectTrigger
                                id="t4-reserve-branch"
                                className="w-full rounded-[2px] border-black/15 bg-white text-sm text-black shadow-none data-[size=default]:h-12"
                              >
                                <SelectValue placeholder="Choose branch" />
                              </SelectTrigger>
                              <SelectContent className="rounded-[2px] border border-black/10 bg-white text-black">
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
                              htmlFor="t4-reserve-date"
                              className="text-xs font-semibold tracking-wider text-black/70 uppercase"
                            >
                              Date
                            </Label>
                            <Input
                              id="t4-reserve-date"
                              type="date"
                              value={date}
                              onChange={(e) => handleDateChange(e.target.value)}
                              disabled={!selectedBranch.booking.enabled}
                              required
                              className="h-12 rounded-[2px] border-black/15 bg-white text-sm text-black tabular-nums shadow-none"
                            />
                          </div>

                          <div className="flex flex-col gap-2">
                            <Label
                              htmlFor="t4-reserve-party"
                              className="text-xs font-semibold tracking-wider text-black/70 uppercase"
                            >
                              Guests
                            </Label>
                            <Select
                              value={String(partySize)}
                              onValueChange={handlePartyChange}
                              disabled={!selectedBranch.booking.enabled}
                            >
                              <SelectTrigger
                                id="t4-reserve-party"
                                className="w-full rounded-[2px] border-black/15 bg-white text-sm text-black tabular-nums shadow-none data-[size=default]:h-12"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="rounded-[2px] border border-black/10 bg-white text-black">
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
                          <div className="border border-[#e5e5e5] bg-[#fafafa] p-5 text-sm text-[#666666]">
                            <p className="font-semibold text-black">
                              Walk-in service only at {selectedBranch.name}
                            </p>
                            <p className="mt-1 leading-relaxed">
                              {bookableBranchNames.length > 0
                                ? `Online table reservations are available at ${bookableBranchNames.join(" and ")}.`
                                : "Online table reservations are not available at this location."}
                            </p>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-col gap-2.5">
                              <div className="flex items-center justify-between gap-4">
                                <Label className="text-xs font-semibold tracking-wider text-black/70 uppercase">
                                  Available times
                                </Label>
                                <span className="text-xs text-black/55 tabular-nums">
                                  {isLoadingSlots
                                    ? "Updating times..."
                                    : `${availability.durationMin} min seating`}
                                </span>
                              </div>

                              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                                {availability.slots.map((slot) => {
                                  const timeLabel = formatTimeInZone(
                                    slot.startsAt,
                                    selectedBranch.timezone
                                  );
                                  const isSelected =
                                    selectedSlot?.startsAt === slot.startsAt;
                                  const waitlistable = isSlotWaitlistable(slot);
                                  const disabled =
                                    !slot.available && !waitlistable;

                                  return (
                                    <Button
                                      key={slot.startsAt}
                                      type="button"
                                      disabled={disabled}
                                      variant="outline"
                                      onClick={() => setSelectedSlot(slot)}
                                      className={cn(
                                        "h-11 flex-col gap-0 rounded-[2px] border text-sm font-medium tabular-nums shadow-none transition-colors",
                                        isSelected
                                          ? "border-[#e52b34] bg-[#e52b34] text-white hover:bg-[#c82028] hover:text-white"
                                          : "border-black/15 bg-white text-black hover:border-[#e52b34] hover:text-[#e52b34]",
                                        disabled &&
                                          "bg-[#fafafa] text-black/40 line-through opacity-50"
                                      )}
                                    >
                                      <span>{timeLabel}</span>
                                      {waitlistable && (
                                        <span
                                          className={cn(
                                            "text-[10px] font-normal uppercase",
                                            isSelected
                                              ? "text-white/90"
                                              : "text-[#e52b34]"
                                          )}
                                        >
                                          Waitlist
                                        </span>
                                      )}
                                    </Button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div className="flex flex-col gap-2">
                                <Label htmlFor="t4-guest-name">Full name</Label>
                                <Input
                                  id="t4-guest-name"
                                  value={name}
                                  onChange={(e) => setName(e.target.value)}
                                  placeholder="Ana Silva"
                                  required
                                  className="h-12 rounded-[2px] border-black/15 bg-white text-black"
                                />
                              </div>

                              <div className="flex flex-col gap-2">
                                <Label htmlFor="t4-guest-email">Email</Label>
                                <Input
                                  id="t4-guest-email"
                                  type="email"
                                  value={email}
                                  onChange={(e) => setEmail(e.target.value)}
                                  placeholder="ana@example.com"
                                  required
                                  className="h-12 rounded-[2px] border-black/15 bg-white text-black"
                                />
                              </div>
                            </div>

                            <div className="flex flex-col gap-2">
                              <Label htmlFor="t4-guest-phone">Phone</Label>
                              <Input
                                id="t4-guest-phone"
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+351 912 345 678"
                                required
                                className="h-12 rounded-[2px] border-black/15 bg-white text-black tabular-nums"
                              />
                            </div>

                            <div className="flex flex-col gap-2">
                              <Label htmlFor="t4-guest-notes">
                                Special requests (optional)
                              </Label>
                              <Textarea
                                id="t4-guest-notes"
                                value={specialRequests}
                                onChange={(e) =>
                                  setSpecialRequests(e.target.value)
                                }
                                placeholder="Allergies, seating preference, or occasion"
                                rows={3}
                                className="rounded-[2px] border-black/15 bg-white text-black"
                              />
                            </div>

                            {bookingError && (
                              <p
                                role="alert"
                                className="rounded-[2px] border border-[#e52b34]/30 bg-[#e52b34]/10 px-4 py-3 text-sm text-[#e52b34]"
                              >
                                {bookingError}
                              </p>
                            )}

                            <Button
                              type="submit"
                              disabled={isSubmitting || !selectedSlot}
                              className="h-12 w-full rounded-[2px] border border-[#e52b34] bg-[#e52b34] px-8 text-sm font-medium text-white shadow-none transition-colors hover:bg-transparent hover:text-[#e52b34] sm:w-fit"
                            >
                              <CalendarCheck className="mr-2 size-4" />
                              {isSubmitting
                                ? "Submitting..."
                                : selectedSlot &&
                                    isSlotWaitlistable(selectedSlot)
                                  ? "Join waitlist"
                                  : "Confirm reservation"}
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
                          <Label htmlFor="t4-manage-ref">
                            Booking reference
                          </Label>
                          <Input
                            id="t4-manage-ref"
                            value={manageRef}
                            onChange={(e) => setManageRef(e.target.value)}
                            placeholder="UMB-DEMO1"
                            className="h-12 rounded-[2px] border-black/15 bg-white text-black"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <Label htmlFor="t4-manage-token">Manage token</Label>
                          <Input
                            id="t4-manage-token"
                            value={manageToken}
                            onChange={(e) => setManageToken(e.target.value)}
                            placeholder="Access token"
                            className="h-12 rounded-[2px] border-black/15 bg-white text-black"
                          />
                        </div>
                      </div>

                      <Button
                        type="button"
                        disabled={
                          isManaging || !manageRef.trim() || !manageToken.trim()
                        }
                        onClick={() => void handleFetchReservation()}
                        className="h-11 w-fit rounded-[2px] border border-[#e52b34] bg-[#e52b34] px-7 text-sm font-medium text-white shadow-none hover:bg-transparent hover:text-[#e52b34]"
                      >
                        {isManaging ? "Searching..." : "Find reservation"}
                      </Button>

                      {manageError && (
                        <p
                          role="alert"
                          className="rounded-[2px] border border-[#e52b34]/30 bg-[#e52b34]/10 px-4 py-3 text-sm text-[#e52b34]"
                        >
                          {manageError}
                        </p>
                      )}

                      {reservationDetail && (
                        <div className="flex flex-col gap-4 border border-[#e5e5e5] bg-[#fafafa] p-6">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-xl font-bold text-black tabular-nums">
                              {reservationDetail.reference}
                            </span>
                            <Badge className="rounded-[2px] bg-[#e52b34] px-3 py-1 text-xs font-semibold text-white uppercase">
                              {reservationDetail.status}
                            </Badge>
                          </div>

                          <p className="text-sm text-[#666666] tabular-nums">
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
                            <p className="text-sm text-[#666666]">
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
                                className="h-10 w-fit rounded-[2px] px-5 text-xs font-semibold tracking-wider uppercase shadow-none"
                              >
                                Cancel reservation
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

          {/* Right Sidebar: Branch Details, Hours, & Policy */}
          <div className="lg:col-span-5">
            <Card className="gap-0 overflow-hidden rounded-[2px] border border-[#e5e5e5] bg-[#fafafa] py-0 shadow-none ring-0">
              <CardHeader className="border-b border-[#e5e5e5] bg-white px-6 py-5 sm:px-8">
                <CardTitle className="flex items-center gap-2.5 text-xl font-bold text-black">
                  <MapPin className="size-5 text-[#e52b34]" />
                  <span>{selectedBranch.name}</span>
                </CardTitle>
              </CardHeader>

              <CardContent className="flex flex-col gap-5 p-6 text-sm sm:p-8">
                <div className="leading-relaxed text-[#666666]">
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
                      className="mt-2.5 inline-block text-base font-semibold text-black tabular-nums hover:text-[#e52b34]"
                    >
                      {selectedBranch.phone}
                    </a>
                  )}
                </div>

                <Separator className="bg-[#e5e5e5]" />

                <div className="flex flex-col gap-3">
                  <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-black/60 uppercase">
                    <Clock className="size-4 text-[#e52b34]" />
                    <span>Opening hours</span>
                  </p>
                  <dl className="flex flex-col gap-2">
                    {branchHours.map((entry) => (
                      <div
                        key={entry.label}
                        className="flex items-center justify-between gap-4"
                      >
                        <dt className="font-medium text-black/80">
                          {entry.label}
                        </dt>
                        <dd className="text-[#666666] tabular-nums">
                          {entry.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {policyHtml && (
                  <>
                    <Separator className="bg-[#e5e5e5]" />
                    <div
                      className="text-xs leading-relaxed text-[#666666] sm:text-sm [&_p+p]:mt-2"
                      dangerouslySetInnerHTML={{ __html: policyHtml }}
                    />
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Template4Footer data={chrome} />
    </div>
  );
}
