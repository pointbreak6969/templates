"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { CalendarCheck, CheckCircle2, Clock, MapPin } from "lucide-react";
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
        setBookingError("That time was just taken. Refreshing available times.");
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
    <div className="flex min-h-screen w-full flex-col bg-[#F7F0ED] text-[#30262D]">
      <Template2Header data={chrome} />

      <Template2PageBanner
        title="Reservations"
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Table reservation form column */}
          <div className="lg:col-span-7">
            <Card className="gap-0 rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-0 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0">
              <CardHeader className="border-b border-[#30262D]/8 bg-[#EFE4DF]/45 px-6 py-5">
                <CardTitle className="text-xl font-medium text-[#30262D]">
                  Book a table
                </CardTitle>
                <CardDescription className="mt-1 text-base text-[#79576D]">
                  Select your branch, date, party size, and arrival time.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6">
                <Tabs
                  value={cardMode}
                  onValueChange={(v) => setCardMode(v as "book" | "manage")}
                  className="w-full"
                >
                  <TabsList className="grid h-auto w-full grid-cols-2 rounded-[8px] border border-[#30262D]/8 bg-[#EFE4DF] p-1 group-data-horizontal/tabs:h-auto">
                    <TabsTrigger
                      value="book"
                      className="h-10 rounded-[6px] text-base font-medium text-[#79576D] transition-colors duration-150 ease-[var(--t2-ease)] data-active:bg-[#FCF9F7] data-active:text-[#30262D] data-active:shadow-[0_1px_2px_rgba(48,38,45,0.06)]"
                    >
                      New reservation
                    </TabsTrigger>
                    <TabsTrigger
                      value="manage"
                      className="h-10 rounded-[6px] text-base font-medium text-[#79576D] transition-colors duration-150 ease-[var(--t2-ease)] data-active:bg-[#FCF9F7] data-active:text-[#30262D] data-active:shadow-[0_1px_2px_rgba(48,38,45,0.06)]"
                    >
                      Manage booking
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="book" className="mt-6">
                    {confirmedBooking ? (
                      <div className="flex flex-col gap-5 rounded-[12px] border border-[#30262D]/8 bg-[#F7F0ED] p-6">
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 stroke-[1.5] text-[#236b43]" />
                          <div>
                            <h2 className="text-xl font-medium text-[#30262D]">
                              Table reserved
                            </h2>
                            <p className="mt-1 text-base text-[#79576D]">
                              Reference{" "}
                              <span className="font-medium text-[#30262D] tabular-nums">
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

                        <Separator className="bg-[#513449]/8" />

                        <dl className="grid grid-cols-1 gap-3 text-base sm:grid-cols-2">
                          <div>
                            <dt className="text-sm font-medium text-[#79576D]">
                              Branch
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#30262D]">
                              {selectedBranch.name}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-[#79576D]">
                              Date & time
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#30262D] tabular-nums">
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
                            className="h-10 rounded-[8px] bg-[#513449] px-5 text-base font-medium text-[#FCF9F7] shadow-none hover:bg-[#79576D]"
                          >
                            View or cancel booking
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setConfirmedBooking(null)}
                            className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] px-5 text-base font-medium text-[#30262D] shadow-none hover:bg-[#EFE4DF]"
                          >
                            Book another table
                          </Button>
                        </div>
                      </div>
                    ) : waitlistResult ? (
                      <div className="flex flex-col gap-4 rounded-[12px] border border-[#30262D]/8 bg-[#F7F0ED] p-6">
                        <h2 className="text-xl font-medium text-[#30262D]">
                          Added to waitlist
                        </h2>
                        <p className="text-base text-[#79576D]">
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
                          className="h-10 w-fit rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] px-5 text-base font-medium text-[#30262D] shadow-none hover:bg-[#EFE4DF]"
                        >
                          Back to form
                        </Button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        {/* Branch, Date & Party Size */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                          <div className="flex flex-col gap-2">
                            <Label
                              htmlFor="reserve-branch"
                              className="text-sm font-medium text-[#79576D]"
                            >
                              Branch
                            </Label>
                            <Select
                              value={branchId}
                              onValueChange={handleBranchChange}
                            >
                              <SelectTrigger
                                id="reserve-branch"
                                className="h-10 w-full rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none"
                              >
                                <SelectValue placeholder="Choose branch" />
                              </SelectTrigger>
                              <SelectContent className="rounded-[12px] border border-[#30262D]/10 bg-[#FCF9F7] text-[#30262D] shadow-[0_8px_24px_rgba(48,38,45,0.08)]">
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
                              className="text-sm font-medium text-[#79576D]"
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
                              className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] tabular-nums shadow-none md:text-base"
                            />
                          </div>

                          <div className="flex flex-col gap-2">
                            <Label
                              htmlFor="reserve-party"
                              className="text-sm font-medium text-[#79576D]"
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
                                className="h-10 w-full rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] tabular-nums shadow-none"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="rounded-[12px] border border-[#30262D]/10 bg-[#FCF9F7] text-[#30262D] shadow-[0_8px_24px_rgba(48,38,45,0.08)]">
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
                          <div className="rounded-[12px] border border-[#30262D]/8 bg-[#F7F0ED] p-5 text-base text-[#79576D]">
                            <p className="font-medium text-[#30262D]">
                              Walk-in service only at {selectedBranch.name}
                            </p>
                            <p className="mt-1">
                              Online table reservations are available at our
                              bookable locations.
                            </p>
                          </div>
                        ) : (
                          <>
                            {/* Time slots */}
                            <div className="flex flex-col gap-2.5">
                              <div className="flex items-center justify-between">
                                <Label className="text-sm font-medium text-[#79576D]">
                                  Available times
                                </Label>
                                <span className="text-sm text-[#79576D] tabular-nums">
                                  {isLoadingSlots
                                    ? "Updating times"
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
                                        "h-11 flex-col gap-0 rounded-[8px] border text-sm font-medium tabular-nums shadow-none transition-colors duration-150 ease-[var(--t2-ease)]",
                                        isSelected
                                          ? "border-[#513449] bg-[#513449] text-[#FCF9F7] hover:bg-[#79576D]"
                                          : "border-[#30262D]/12 bg-[#F7F0ED] text-[#30262D] hover:bg-[#EFE4DF]",
                                        disabled &&
                                          "bg-[#FCF9F7] text-[#79576D] line-through opacity-45"
                                      )}
                                    >
                                      <span>{timeLabel}</span>
                                      {!slot.available && slot.waitlistable && (
                                        <span
                                          className={cn(
                                            "text-xs font-normal",
                                            isSelected
                                              ? "text-[#FCF9F7]/85"
                                              : "text-[#79576D]"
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
                                <Label
                                  htmlFor="guest-name"
                                  className="text-sm font-medium text-[#79576D]"
                                >
                                  Full name
                                </Label>
                                <Input
                                  id="guest-name"
                                  value={name}
                                  onChange={(e) => setName(e.target.value)}
                                  placeholder="Your name"
                                  required
                                  className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none md:text-base"
                                />
                              </div>

                              <div className="flex flex-col gap-2">
                                <Label
                                  htmlFor="guest-email"
                                  className="text-sm font-medium text-[#79576D]"
                                >
                                  Email
                                </Label>
                                <Input
                                  id="guest-email"
                                  type="email"
                                  value={email}
                                  onChange={(e) => setEmail(e.target.value)}
                                  placeholder="name@domain.com"
                                  required
                                  className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none md:text-base"
                                />
                              </div>
                            </div>

                            <div className="flex flex-col gap-2">
                              <Label
                                htmlFor="guest-phone"
                                className="text-sm font-medium text-[#79576D]"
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
                                className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] tabular-nums shadow-none md:text-base"
                              />
                            </div>

                            <div className="flex flex-col gap-2">
                              <Label
                                htmlFor="guest-notes"
                                className="text-sm font-medium text-[#79576D]"
                              >
                                Special requests (optional)
                              </Label>
                              <Textarea
                                id="guest-notes"
                                value={specialRequests}
                                onChange={(e) =>
                                  setSpecialRequests(e.target.value)
                                }
                                placeholder="Allergies, seating preference, or occasion"
                                rows={3}
                                className="rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none md:text-base"
                              />
                            </div>

                            {bookingError && (
                              <p
                                role="alert"
                                className="rounded-[8px] border border-[#dc2626]/20 bg-[#dc2626]/8 px-4 py-3 text-base text-[#dc2626]"
                              >
                                {bookingError}
                              </p>
                            )}

                            <Button
                              type="submit"
                              disabled={isSubmitting || !selectedSlot}
                              className="h-11 w-full rounded-[8px] bg-[#513449] px-5 text-base font-medium text-[#FCF9F7] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#79576D] sm:w-fit"
                            >
                              <CalendarCheck className="mr-2 size-4 stroke-[1.5]" />
                              {isSubmitting
                                ? "Submitting"
                                : selectedSlot &&
                                    !selectedSlot.available &&
                                    selectedSlot.waitlistable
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
                          <Label
                            htmlFor="manage-ref"
                            className="text-sm font-medium text-[#79576D]"
                          >
                            Booking reference
                          </Label>
                          <Input
                            id="manage-ref"
                            value={manageRef}
                            onChange={(e) => setManageRef(e.target.value)}
                            placeholder="Reference code"
                            className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none md:text-base"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <Label
                            htmlFor="manage-token"
                            className="text-sm font-medium text-[#79576D]"
                          >
                            Manage token
                          </Label>
                          <Input
                            id="manage-token"
                            value={manageToken}
                            onChange={(e) => setManageToken(e.target.value)}
                            placeholder="Access token"
                            className="h-10 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] text-base text-[#30262D] shadow-none md:text-base"
                          />
                        </div>
                      </div>

                      <Button
                        type="button"
                        disabled={isManaging || !manageRef || !manageToken}
                        onClick={() => void handleFetchReservation()}
                        className="h-10 w-fit rounded-[8px] bg-[#513449] px-5 text-base font-medium text-[#FCF9F7] shadow-none hover:bg-[#79576D]"
                      >
                        {isManaging ? "Searching" : "Find reservation"}
                      </Button>

                      {manageError && (
                        <p
                          role="alert"
                          className="rounded-[8px] border border-[#dc2626]/20 bg-[#dc2626]/8 px-4 py-3 text-base text-[#dc2626]"
                        >
                          {manageError}
                        </p>
                      )}

                      {reservationDetail && (
                        <div className="flex flex-col gap-4 rounded-[12px] border border-[#30262D]/8 bg-[#F7F0ED] p-5">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-lg font-medium text-[#30262D] tabular-nums">
                              {reservationDetail.reference}
                            </span>
                            <span className="rounded-[6px] border border-[#30262D]/10 bg-[#FCF9F7] px-2.5 py-1 text-sm font-medium text-[#30262D]">
                              {reservationDetail.status}
                            </span>
                          </div>
                          <p className="text-base text-[#79576D] tabular-nums">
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
                            <p className="text-base text-[#79576D]">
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
                                className="h-9 w-fit rounded-[8px] px-4 text-sm font-medium shadow-none"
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

          {/* Right sidebar: branch hours, policy, featured dish */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <Card className="gap-0 rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-0 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0">
              <CardHeader className="border-b border-[#30262D]/8 bg-[#EFE4DF]/45 px-6 py-4">
                <CardTitle className="flex items-center gap-2 text-lg font-medium text-[#30262D]">
                  <MapPin className="size-4 stroke-[1.5] text-[#79576D]" />
                  <span>{selectedBranch.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-5 p-6 text-base">
                <div className="text-[#79576D]">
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
                      className="mt-2 inline-block font-medium text-[#30262D] tabular-nums hover:text-[#513449]"
                    >
                      {selectedBranch.phone}
                    </a>
                  )}
                </div>

                <Separator className="bg-[#513449]/8" />

                <div className="flex flex-col gap-2.5">
                  <p className="flex items-center gap-2 text-sm font-medium text-[#79576D]">
                    <Clock className="size-4 stroke-[1.5] text-[#79576D]" />
                    <span>Opening hours</span>
                  </p>
                  <dl className="flex flex-col gap-2">
                    {branchHours.map((entry) => (
                      <div
                        key={entry.label}
                        className="flex items-center justify-between gap-4"
                      >
                        <dt className="font-medium text-[#30262D]">
                          {entry.label}
                        </dt>
                        <dd className="text-[#79576D] tabular-nums">
                          {entry.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {policyHtml && (
                  <>
                    <Separator className="bg-[#513449]/8" />
                    <div
                      className="flex flex-col gap-1.5 text-sm leading-[1.6] text-[#79576D]"
                      dangerouslySetInnerHTML={{ __html: policyHtml }}
                    />
                  </>
                )}
              </CardContent>
            </Card>

            {featuredDish && (
              <Card className="gap-0 overflow-hidden rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-2 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[#EFE4DF]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={featuredDish.imageUrl}
                    alt={featuredDish.name}
                    loading="lazy"
                    className="block size-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-2 px-3 pt-4 pb-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#513449]">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-[#C9A6A8]"
                    />
                    <span>Dish of the day</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="truncate text-lg font-medium text-[#30262D]">
                      {featuredDish.name}
                    </h3>
                    {featuredDish.price && (
                      <span className="shrink-0 text-base font-medium text-[#30262D] tabular-nums">
                        {featuredDish.price}
                      </span>
                    )}
                  </div>
                  {featuredDish.description && (
                    <p className="text-base leading-[1.55] text-[#79576D]">
                      {featuredDish.description}
                    </p>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>

      <Template2Footer data={chrome} />
    </div>
  );
}
