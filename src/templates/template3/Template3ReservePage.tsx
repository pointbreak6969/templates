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
import type { Template3ChromeData } from "./data";
import { Template3Footer } from "./Template3Footer";
import { Template3Header } from "./Template3Header";
import { Template3PageBanner } from "./Template3PageBanner";

interface Template3ReservePageProps {
  chrome: Template3ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  bannerImage: string | null;
  initialBranchSlug?: string;
}

export function Template3ReservePage({
  chrome,
  restaurant,
  initialAvailability,
  bannerImage,
  initialBranchSlug,
}: Template3ReservePageProps) {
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

  return (
    <div
      id="top"
      className="flex min-h-screen w-full flex-col bg-[#F4EBDD] text-[#183D32]"
    >
      <Template3Header data={chrome} />

      <Template3PageBanner
        eyebrow={`${restaurant.name} · Online booking`}
        title="Reserve a Table"
        subtitle="Choose your dining room, preferred date, party size, and arrival time."
        imageUrl={bannerImage}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-16 sm:px-10 sm:py-24 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Booking & Manage card */}
          <div className="lg:col-span-7">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-[0_12px_36px_rgba(24,61,50,0.06)] ring-0">
              <CardHeader className="border-b border-[#183D32]/10 bg-[#EDE2CF]/55 px-6 py-6 sm:px-8">
                <CardTitle
                  style={{ fontFamily: "var(--font-template3-serif)" }}
                  className="text-3xl font-medium text-[#183D32]"
                >
                  Book a table
                </CardTitle>
                <CardDescription className="mt-1 text-sm text-[#183D32]/75">
                  Select your branch, date, party size, and arrival time.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6 sm:p-8">
                <Tabs
                  value={cardMode}
                  onValueChange={(v) => setCardMode(v as "book" | "manage")}
                  className="w-full"
                >
                  <TabsList className="grid h-auto w-full grid-cols-2 rounded-full bg-[#E9DEC9] p-1 group-data-horizontal/tabs:h-auto">
                    <TabsTrigger
                      value="book"
                      className="h-auto rounded-full py-2.5 text-xs font-medium text-[#285C46] data-active:bg-[#183D32] data-active:text-[#F4EBDD] data-active:shadow-sm sm:text-sm"
                    >
                      New reservation
                    </TabsTrigger>
                    <TabsTrigger
                      value="manage"
                      className="h-auto rounded-full py-2.5 text-xs font-medium text-[#285C46] data-active:bg-[#183D32] data-active:text-[#F4EBDD] data-active:shadow-sm sm:text-sm"
                    >
                      Manage booking
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="book" className="mt-6">
                    {confirmedBooking ? (
                      <div className="flex flex-col gap-5 rounded-2xl border border-[#183D32]/12 bg-[#F4EBDD] p-6">
                        <div className="flex items-start gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#183D32] text-[#C6A15B]">
                            <CheckCircle2 className="size-5 stroke-[1.75]" />
                          </span>
                          <div>
                            <h2
                              style={{
                                fontFamily: "var(--font-template3-serif)",
                              }}
                              className="text-2xl font-medium text-[#183D32]"
                            >
                              Table reserved
                            </h2>
                            <p className="mt-1 text-sm text-[#183D32]/80">
                              Reference{" "}
                              <span className="font-semibold text-[#183D32] tabular-nums">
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

                        <Separator className="bg-[#183D32]/12" />

                        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                          <div>
                            <dt className="text-xs font-medium tracking-wide text-[#285C46] uppercase">
                              Branch
                            </dt>
                            <dd className="mt-1 font-medium text-[#183D32]">
                              {selectedBranch.name}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-medium tracking-wide text-[#285C46] uppercase">
                              Date & time
                            </dt>
                            <dd className="mt-1 font-medium text-[#183D32] tabular-nums">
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
                            className="h-10 rounded-full border-0 bg-[#183D32] px-6 text-sm font-medium text-[#F4EBDD] shadow-none hover:bg-[#285C46]"
                          >
                            View or cancel booking
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setConfirmedBooking(null)}
                            className="h-10 rounded-full border-[#285C46]/30 bg-transparent px-6 text-sm font-medium text-[#183D32] shadow-none hover:border-[#C6A15B] hover:bg-[#EDE2CF]"
                          >
                            Book another table
                          </Button>
                        </div>
                      </div>
                    ) : waitlistResult ? (
                      <div className="flex flex-col gap-4 rounded-2xl border border-[#183D32]/12 bg-[#F4EBDD] p-6">
                        <h2
                          style={{ fontFamily: "var(--font-template3-serif)" }}
                          className="text-2xl font-medium text-[#183D32]"
                        >
                          Added to waitlist
                        </h2>
                        <p className="text-sm leading-relaxed text-[#183D32]/80">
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
                          className="h-10 w-fit rounded-full border-[#285C46]/30 bg-transparent px-6 text-sm font-medium text-[#183D32] shadow-none hover:border-[#C6A15B] hover:bg-[#EDE2CF]"
                        >
                          Back to form
                        </Button>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-6"
                      >
                        {/* Branch, Date & Party Size */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                          <div className="flex flex-col gap-2">
                            <Label
                              htmlFor="t3-reserve-branch"
                              className="text-xs font-medium tracking-wide text-[#285C46] uppercase"
                            >
                              Branch
                            </Label>
                            <Select
                              value={branchId}
                              onValueChange={handleBranchChange}
                            >
                              <SelectTrigger
                                id="t3-reserve-branch"
                                className="w-full rounded-xl border-[#183D32]/15 bg-[#F4EBDD] text-sm text-[#183D32] shadow-none data-[size=default]:h-11"
                              >
                                <SelectValue placeholder="Choose branch" />
                              </SelectTrigger>
                              <SelectContent className="rounded-xl border border-[#183D32]/12 bg-[#FAF5EC] text-[#183D32] shadow-[0_12px_32px_rgba(24,61,50,0.12)]">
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
                              htmlFor="t3-reserve-date"
                              className="text-xs font-medium tracking-wide text-[#285C46] uppercase"
                            >
                              Date
                            </Label>
                            <Input
                              id="t3-reserve-date"
                              type="date"
                              value={date}
                              onChange={(e) => handleDateChange(e.target.value)}
                              disabled={!selectedBranch.booking.enabled}
                              required
                              className="h-11 rounded-xl border-[#183D32]/15 bg-[#F4EBDD] text-sm text-[#183D32] tabular-nums shadow-none"
                            />
                          </div>

                          <div className="flex flex-col gap-2">
                            <Label
                              htmlFor="t3-reserve-party"
                              className="text-xs font-medium tracking-wide text-[#285C46] uppercase"
                            >
                              Guests
                            </Label>
                            <Select
                              value={String(partySize)}
                              onValueChange={handlePartyChange}
                              disabled={!selectedBranch.booking.enabled}
                            >
                              <SelectTrigger
                                id="t3-reserve-party"
                                className="w-full rounded-xl border-[#183D32]/15 bg-[#F4EBDD] text-sm text-[#183D32] tabular-nums shadow-none data-[size=default]:h-11"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="rounded-xl border border-[#183D32]/12 bg-[#FAF5EC] text-[#183D32] shadow-[0_12px_32px_rgba(24,61,50,0.12)]">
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
                          <div className="rounded-2xl border border-[#183D32]/12 bg-[#F4EBDD] p-5 text-sm text-[#183D32]/80">
                            <p className="font-semibold text-[#183D32]">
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
                            {/* Time slots */}
                            <div className="flex flex-col gap-2.5">
                              <div className="flex items-center justify-between gap-4">
                                <Label className="text-xs font-medium tracking-wide text-[#285C46] uppercase">
                                  Available times
                                </Label>
                                <span className="text-xs font-medium text-[#285C46] tabular-nums">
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
                                        "h-11 flex-col gap-0 rounded-xl border text-sm font-medium tabular-nums shadow-none transition-colors",
                                        isSelected
                                          ? "border-[#183D32] bg-[#183D32] text-[#F4EBDD] hover:bg-[#285C46] hover:text-[#F4EBDD]"
                                          : "border-[#183D32]/15 bg-[#F4EBDD] text-[#183D32] hover:border-[#C6A15B] hover:bg-[#EDE2CF] hover:text-[#183D32]",
                                        disabled &&
                                          "bg-[#FAF5EC] text-[#183D32]/45 line-through opacity-50"
                                      )}
                                    >
                                      <span>{timeLabel}</span>
                                      {waitlistable && (
                                        <span
                                          className={cn(
                                            "text-[11px] font-normal",
                                            isSelected
                                              ? "text-[#C6A15B]"
                                              : "text-[#285C46]"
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

                            {/* Guest details */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div className="flex flex-col gap-2">
                                <Label htmlFor="t3-guest-name">Full name</Label>
                                <Input
                                  id="t3-guest-name"
                                  value={name}
                                  onChange={(e) => setName(e.target.value)}
                                  placeholder="Ana Silva"
                                  required
                                  className="h-11 rounded-xl border-[#183D32]/15 bg-[#F4EBDD] text-[#183D32] placeholder:text-[#183D32]/45"
                                />
                              </div>

                              <div className="flex flex-col gap-2">
                                <Label htmlFor="t3-guest-email">Email</Label>
                                <Input
                                  id="t3-guest-email"
                                  type="email"
                                  value={email}
                                  onChange={(e) => setEmail(e.target.value)}
                                  placeholder="ana@example.com"
                                  required
                                  className="h-11 rounded-xl border-[#183D32]/15 bg-[#F4EBDD] text-[#183D32] placeholder:text-[#183D32]/45"
                                />
                              </div>
                            </div>

                            <div className="flex flex-col gap-2">
                              <Label htmlFor="t3-guest-phone">Phone</Label>
                              <Input
                                id="t3-guest-phone"
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+351 912 345 678"
                                required
                                className="h-11 rounded-xl border-[#183D32]/15 bg-[#F4EBDD] text-[#183D32] tabular-nums placeholder:text-[#183D32]/45"
                              />
                            </div>

                            <div className="flex flex-col gap-2">
                              <Label htmlFor="t3-guest-notes">
                                Special requests (optional)
                              </Label>
                              <Textarea
                                id="t3-guest-notes"
                                value={specialRequests}
                                onChange={(e) =>
                                  setSpecialRequests(e.target.value)
                                }
                                placeholder="Allergies, seating preference, or occasion"
                                rows={3}
                                className="rounded-xl border-[#183D32]/15 bg-[#F4EBDD] text-[#183D32] placeholder:text-[#183D32]/45"
                              />
                            </div>

                            {bookingError && (
                              <p
                                role="alert"
                                className="rounded-xl border border-[#dc2626]/20 bg-[#dc2626]/8 px-4 py-3 text-sm text-[#dc2626]"
                              >
                                {bookingError}
                              </p>
                            )}

                            <div className="pt-1">
                              <Button
                                type="submit"
                                disabled={isSubmitting || !selectedSlot}
                                className="h-11 w-full rounded-full border-0 bg-[#C6A15B] px-8 text-sm font-semibold text-[#183D32] shadow-none hover:bg-[#b58f48] sm:w-fit"
                              >
                                <CalendarCheck className="mr-2 size-4 stroke-[1.75]" />
                                {isSubmitting
                                  ? "Submitting..."
                                  : selectedSlot &&
                                      isSlotWaitlistable(selectedSlot)
                                    ? "Join waitlist"
                                    : "Confirm reservation"}
                              </Button>
                            </div>
                          </>
                        )}
                      </form>
                    )}
                  </TabsContent>

                  <TabsContent value="manage" className="mt-6">
                    <div className="flex flex-col gap-5">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-2">
                          <Label htmlFor="t3-manage-ref">
                            Booking reference
                          </Label>
                          <Input
                            id="t3-manage-ref"
                            value={manageRef}
                            onChange={(e) => setManageRef(e.target.value)}
                            placeholder="UMB-DEMO1"
                            className="h-11 rounded-xl border-[#183D32]/15 bg-[#F4EBDD] text-[#183D32] placeholder:text-[#183D32]/45"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <Label htmlFor="t3-manage-token">Manage token</Label>
                          <Input
                            id="t3-manage-token"
                            value={manageToken}
                            onChange={(e) => setManageToken(e.target.value)}
                            placeholder="Access token"
                            className="h-11 rounded-xl border-[#183D32]/15 bg-[#F4EBDD] text-[#183D32] placeholder:text-[#183D32]/45"
                          />
                        </div>
                      </div>

                      <Button
                        type="button"
                        disabled={
                          isManaging || !manageRef.trim() || !manageToken.trim()
                        }
                        onClick={() => void handleFetchReservation()}
                        className="h-11 w-fit rounded-full border-0 bg-[#183D32] px-7 text-sm font-medium text-[#F4EBDD] shadow-none hover:bg-[#285C46]"
                      >
                        {isManaging ? "Searching..." : "Find reservation"}
                      </Button>

                      {manageError && (
                        <p
                          role="alert"
                          className="rounded-xl border border-[#dc2626]/20 bg-[#dc2626]/8 px-4 py-3 text-sm text-[#dc2626]"
                        >
                          {manageError}
                        </p>
                      )}

                      {reservationDetail && (
                        <div className="flex flex-col gap-4 rounded-2xl border border-[#183D32]/12 bg-[#F4EBDD] p-6">
                          <div className="flex items-center justify-between gap-3">
                            <span
                              style={{
                                fontFamily: "var(--font-template3-serif)",
                              }}
                              className="text-2xl font-medium text-[#183D32] tabular-nums"
                            >
                              {reservationDetail.reference}
                            </span>
                            <Badge
                              variant="secondary"
                              className="rounded-full bg-[#C6A15B]/25 px-3 py-1 text-xs font-medium text-[#183D32]"
                            >
                              {reservationDetail.status}
                            </Badge>
                          </div>

                          <p className="text-sm text-[#183D32]/80 tabular-nums">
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
                            <p className="text-sm text-[#183D32]/75">
                              Notes: {reservationDetail.specialRequests}
                            </p>
                          )}

                          {reservationDetail.canCancel &&
                            reservationDetail.status !== "CANCELLED" && (
                              <div className="pt-1">
                                <Button
                                  type="button"
                                  variant="destructive"
                                  disabled={isManaging}
                                  onClick={() => void handleCancelReservation()}
                                  className="h-10 w-fit rounded-full px-5 text-sm font-medium shadow-none"
                                >
                                  Cancel reservation
                                </Button>
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Branch details, opening hours, and policy sidebar */}
          <div className="lg:col-span-5">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-[0_12px_36px_rgba(24,61,50,0.06)] ring-0">
              <CardHeader className="border-b border-[#183D32]/10 bg-[#EDE2CF]/55 px-6 py-5 sm:px-8">
                <CardTitle className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#183D32] text-[#C6A15B]">
                    <MapPin className="size-4 stroke-[1.75]" />
                  </span>
                  <span
                    style={{ fontFamily: "var(--font-template3-serif)" }}
                    className="text-2xl font-medium text-[#183D32]"
                  >
                    {selectedBranch.name}
                  </span>
                </CardTitle>
              </CardHeader>

              <CardContent className="flex flex-col gap-5 p-6 text-sm sm:p-8">
                <div className="leading-relaxed text-[#183D32]/80">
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
                      style={{ fontFamily: "var(--font-template3-serif)" }}
                      className="mt-2.5 inline-block text-lg font-medium text-[#183D32] tabular-nums hover:underline"
                    >
                      {selectedBranch.phone}
                    </a>
                  )}
                </div>

                <Separator className="bg-[#183D32]/12" />

                <div className="flex flex-col gap-3">
                  <p className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#285C46] uppercase">
                    <Clock className="size-4 stroke-[1.75] text-[#C6A15B]" />
                    <span>Opening hours</span>
                  </p>
                  <dl className="flex flex-col gap-2">
                    {branchHours.map((entry) => (
                      <div
                        key={entry.label}
                        className="flex items-center justify-between gap-4"
                      >
                        <dt className="font-medium text-[#183D32]">
                          {entry.label}
                        </dt>
                        <dd className="text-[#183D32]/75 tabular-nums">
                          {entry.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {policyHtml && (
                  <>
                    <Separator className="bg-[#183D32]/12" />
                    <div
                      className="text-xs leading-relaxed text-[#183D32]/75 sm:text-sm [&_p+p]:mt-2"
                      dangerouslySetInnerHTML={{ __html: policyHtml }}
                    />
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Template3Footer data={chrome} />
    </div>
  );
}
