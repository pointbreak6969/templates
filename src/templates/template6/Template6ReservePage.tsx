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
import type { Template6ChromeData } from "./data";
import { Template6Footer } from "./Template6Footer";
import { Template6Header } from "./Template6Header";
import { Template6PageBanner } from "./Template6PageBanner";
import { Template6SectionHeading } from "./Template6SectionHeading";

interface Template6ReservePageProps {
  chrome: Template6ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  bannerImage: string;
  initialBranchSlug?: string;
}

export function Template6ReservePage({
  chrome,
  restaurant,
  initialAvailability,
  bannerImage,
  initialBranchSlug,
}: Template6ReservePageProps) {
  const bookableBranches = useMemo(
    () => restaurant.branches.filter((b) => b.onWebsite && b.booking.enabled),
    [restaurant.branches]
  );
  const mainBranch = bookableBranches[0] ?? getMainBranch(restaurant);
  const initialBranch =
    bookableBranches.find((b) => b.slug === initialBranchSlug) ?? mainBranch;

  const [branchId, setBranchId] = useState(initialBranch.id);
  const selectedBranch = useMemo(
    () => bookableBranches.find((b) => b.id === branchId) ?? initialBranch,
    [bookableBranches, branchId, initialBranch]
  );

  const minParty = selectedBranch.booking.minPartySize ?? 1;
  const maxParty = selectedBranch.booking.maxPartySize ?? 12;

  const [date, setDate] = useState(initialAvailability.date);
  const [partySize, setPartySize] = useState(() =>
    Math.min(Math.max(initialAvailability.partySize, minParty), maxParty)
  );
  const [slots, setSlots] = useState<UmarellaAvailabilitySlot[]>(
    initialAvailability.slots
  );
  const [selectedSlot, setSelectedSlot] = useState<string | null>(
    () => initialAvailability.slots.find((s) => s.available)?.startsAt ?? null
  );
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotError, setSlotError] = useState<string | null>(null);

  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<UmarellaBookingResponse | null>(
    null
  );

  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlistTime, setWaitlistTime] = useState("19:30");
  const [waitlistConfirmed, setWaitlistConfirmed] =
    useState<UmarellaWaitlistResponse | null>(null);

  const [lookupRef, setLookupRef] = useState("");
  const [lookupToken, setLookupToken] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [foundReservation, setFoundReservation] =
    useState<UmarellaReservationDetail | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  const refreshAvailability = useCallback(
    async (nextDate: string, nextPartySize: number, nextBranchId: string) => {
      setLoadingSlots(true);
      setSlotError(null);
      try {
        const res = await umarella<UmarellaAvailabilityResponse>(
          `/v1/public/restaurants/${encodeURIComponent(restaurant.slug)}/availability?date=${encodeURIComponent(nextDate)}&partySize=${nextPartySize}&branchId=${encodeURIComponent(nextBranchId)}`
        );
        setSlots(res.slots);
        setSelectedSlot(res.slots.find((s) => s.available)?.startsAt ?? null);
      } catch (err) {
        const apiErr = err as Partial<UmarellaApiError>;
        setSlotError(apiErr?.message ?? "Could not load time slots.");
        setSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    },
    [restaurant.slug]
  );

  const handleBookSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedSlot) {
      setBookingError("Please choose an available time slot.");
      return;
    }
    setBookingLoading(true);
    setBookingError(null);

    try {
      const result = await umarella<UmarellaBookingResponse>(
        `/v1/public/restaurants/${encodeURIComponent(restaurant.slug)}/reservations`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            branchId: selectedBranch.id,
            startsAt: selectedSlot,
            partySize,
            customer: {
              name: guestName.trim(),
              email: guestEmail.trim(),
              phone: guestPhone.trim(),
            },
            notes: notes.trim() || undefined,
          }),
        }
      );
      setConfirmed(result);
    } catch (err) {
      const apiErr = err as Partial<UmarellaApiError>;
      setBookingError(apiErr?.message ?? "Unable to complete reservation.");
    } finally {
      setBookingLoading(false);
    }
  };

  const handleWaitlistSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBookingLoading(true);
    setBookingError(null);

    try {
      const res = await umarella<UmarellaWaitlistResponse>(
        `/v1/public/restaurants/${encodeURIComponent(restaurant.slug)}/waitlist`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            branchId: selectedBranch.id,
            date,
            preferredTime: waitlistTime,
            partySize,
            customer: {
              name: guestName.trim(),
              email: guestEmail.trim(),
              phone: guestPhone.trim(),
            },
            notes: notes.trim() || undefined,
          }),
        }
      );
      setWaitlistConfirmed(res);
    } catch (err) {
      const apiErr = err as Partial<UmarellaApiError>;
      setBookingError(apiErr?.message ?? "Could not join waitlist.");
    } finally {
      setBookingLoading(false);
    }
  };

  const handleLookupSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLookupLoading(true);
    setLookupError(null);
    setFoundReservation(null);

    try {
      const res = await umarella<UmarellaReservationDetail>(
        `/v1/public/restaurants/${encodeURIComponent(restaurant.slug)}/reservations/${encodeURIComponent(lookupRef.trim())}?token=${encodeURIComponent(lookupToken.trim())}`
      );
      setFoundReservation(res);
    } catch (err) {
      const apiErr = err as Partial<UmarellaApiError>;
      setLookupError(apiErr?.message ?? "Reservation not found.");
    } finally {
      setLookupLoading(false);
    }
  };

  const handleCancelReservation = async () => {
    if (!foundReservation) return;
    setCancelLoading(true);
    setLookupError(null);
    try {
      await umarella<{ status: string }>(
        `/v1/public/restaurants/${encodeURIComponent(restaurant.slug)}/reservations/${encodeURIComponent(foundReservation.reference)}/cancel`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: lookupToken.trim() }),
        }
      );
      setFoundReservation({ ...foundReservation, status: "CANCELLED" });
    } catch (err) {
      const apiErr = err as Partial<UmarellaApiError>;
      setLookupError(apiErr?.message ?? "Unable to cancel reservation.");
    } finally {
      setCancelLoading(false);
    }
  };

  const branchHours = formatBranchHours(selectedBranch);
  const cleanPolicyHtml = sanitizeRichHtml(
    selectedBranch.booking.policy ?? restaurant.cancellationPolicy ?? ""
  );

  return (
    <div id="top" className="t6-root flex min-h-screen w-full flex-col bg-white">
      <Template6Header data={chrome} />

      <Template6PageBanner
        scriptEyebrow="Reservation"
        title="Book Table"
        subtitle={`Reserve your dining experience at ${restaurant.name}.`}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="t6-pattern-light flex-1 px-6 py-20 sm:px-10 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <Template6SectionHeading
              scriptEyebrow="Reservation"
              title="Book Table"
              align="center"
            />
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Tabs defaultValue="book" className="w-full">
                <TabsList className="mb-8 h-auto gap-2 bg-white p-1.5">
                  <TabsTrigger
                    value="book"
                    className="rounded-[8px] px-5 py-2.5 text-xs tracking-wider uppercase data-[state=active]:bg-[#111111] data-[state=active]:text-white"
                  >
                    Reserve Table
                  </TabsTrigger>
                  <TabsTrigger
                    value="manage"
                    className="rounded-[8px] px-5 py-2.5 text-xs tracking-wider uppercase data-[state=active]:bg-[#111111] data-[state=active]:text-white"
                  >
                    Manage Booking
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="book" className="mt-0">
                  {confirmed ? (
                    <Card className="rounded-[10px] border-2 border-[#d9d9d9] bg-white shadow-none ring-0">
                      <CardContent className="space-y-4 p-8 text-center">
                        <CheckCircle2 className="mx-auto size-10 text-[#ec1d25]" />
                        <h3 className="t6-display text-2xl font-bold tracking-wider text-[#222222] uppercase">
                          Reservation Confirmed
                        </h3>
                        <p className="text-sm text-[#666666]">
                          Reference:{" "}
                          <strong className="font-mono text-[#222222]">
                            {confirmed.reference}
                          </strong>{" "}
                          · Manage token:{" "}
                          <strong className="font-mono text-[#222222]">
                            {confirmed.manageToken}
                          </strong>
                        </p>
                        <p className="text-sm text-[#666666]">
                          {formatDateInZone(
                            confirmed.startsAt,
                            selectedBranch.timezone
                          )}{" "}
                          at{" "}
                          {formatTimeInZone(
                            confirmed.startsAt,
                            selectedBranch.timezone
                          )}{" "}
                          for {confirmed.partySize} guests at{" "}
                          {selectedBranch.name}.
                        </p>
                        <Button
                          type="button"
                          onClick={() => setConfirmed(null)}
                          className="rounded-[10px] bg-[#111111] px-8 text-xs tracking-widest text-white uppercase hover:bg-[#ec1d25]"
                        >
                          Book Another Table
                        </Button>
                      </CardContent>
                    </Card>
                  ) : waitlistConfirmed ? (
                    <Card className="rounded-[10px] border-2 border-[#d9d9d9] bg-white shadow-none ring-0">
                      <CardContent className="space-y-4 p-8 text-center">
                        <CheckCircle2 className="mx-auto size-10 text-[#ec1d25]" />
                        <h3 className="t6-display text-2xl font-bold tracking-wider text-[#222222] uppercase">
                          Waitlist Confirmed
                        </h3>
                        <p className="text-sm text-[#666666]">
                          We recorded your waitlist request for {date} at{" "}
                          {waitlistTime}. Status: {waitlistConfirmed.status}.
                        </p>
                        <Button
                          type="button"
                          onClick={() => {
                            setWaitlistConfirmed(null);
                            setWaitlistOpen(false);
                          }}
                          className="rounded-[10px] bg-[#111111] px-8 text-xs tracking-widest text-white uppercase hover:bg-[#ec1d25]"
                        >
                          Back
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="rounded-[10px] border border-[#e6e6e6] bg-white shadow-none ring-0">
                      <CardContent className="space-y-8 p-6 sm:p-8">
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                          {bookableBranches.length > 1 && (
                            <div className="space-y-2">
                              <Label className="text-xs uppercase">
                                Branch
                              </Label>
                              <Select
                                value={branchId}
                                onValueChange={(next) => {
                                  setBranchId(next);
                                  void refreshAvailability(
                                    date,
                                    partySize,
                                    next
                                  );
                                }}
                              >
                                <SelectTrigger className="h-12 rounded-[10px] border-2 border-[#d9d9d9]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {bookableBranches.map((b) => (
                                    <SelectItem key={b.id} value={b.id}>
                                      {b.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          <div className="space-y-2">
                            <Label
                              htmlFor="t6-res-date"
                              className="text-xs uppercase"
                            >
                              Date
                            </Label>
                            <Input
                              id="t6-res-date"
                              type="date"
                              value={date}
                              onChange={(e) => {
                                const next = e.target.value;
                                setDate(next);
                                if (next) {
                                  void refreshAvailability(
                                    next,
                                    partySize,
                                    selectedBranch.id
                                  );
                                }
                              }}
                              className="h-12 rounded-[10px] border-2 border-[#d9d9d9]"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label className="text-xs uppercase">People</Label>
                            <Select
                              value={String(partySize)}
                              onValueChange={(val) => {
                                const num = Number(val);
                                setPartySize(num);
                                void refreshAvailability(
                                  date,
                                  num,
                                  selectedBranch.id
                                );
                              }}
                            >
                              <SelectTrigger className="h-12 rounded-[10px] border-2 border-[#d9d9d9]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Array.from(
                                  { length: maxParty - minParty + 1 },
                                  (_, idx) => minParty + idx
                                ).map((count) => (
                                  <SelectItem key={count} value={String(count)}>
                                    {count} {count === 1 ? "Person" : "People"}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs uppercase">
                              Available Times
                            </Label>
                            {loadingSlots && (
                              <span className="text-xs text-[#666666]">
                                Checking...
                              </span>
                            )}
                          </div>

                          {slotError && (
                            <p className="text-sm text-[#ec1d25]">
                              {slotError}
                            </p>
                          )}

                          <div className="flex flex-wrap gap-2.5">
                            {slots.map((slot) => {
                              const active = selectedSlot === slot.startsAt;
                              return (
                                <Button
                                  key={slot.startsAt}
                                  type="button"
                                  disabled={!slot.available}
                                  variant={active ? "default" : "outline"}
                                  onClick={() => setSelectedSlot(slot.startsAt)}
                                  className={cn(
                                    "h-10 rounded-[10px] px-4 text-xs tabular-nums shadow-none",
                                    active
                                      ? "bg-[#ec1d25] text-white hover:bg-[#d61c22]"
                                      : "border-2 border-[#d9d9d9] text-[#222222] hover:border-[#ec1d25] hover:text-[#ec1d25]"
                                  )}
                                >
                                  {formatTimeInZone(
                                    slot.startsAt,
                                    selectedBranch.timezone
                                  )}
                                </Button>
                              );
                            })}
                          </div>

                          {selectedBranch.booking.waitlist && (
                            <button
                              type="button"
                              onClick={() => setWaitlistOpen((prev) => !prev)}
                              className="text-xs font-medium text-[#ec1d25] underline-offset-4 hover:underline"
                            >
                              {waitlistOpen
                                ? "Back to time slots"
                                : "Time unavailable? Join the waitlist"}
                            </button>
                          )}
                        </div>

                        <Separator />

                        <form
                          onSubmit={
                            waitlistOpen
                              ? handleWaitlistSubmit
                              : handleBookSubmit
                          }
                          className="space-y-5"
                        >
                          {waitlistOpen && (
                            <div className="space-y-2">
                              <Label
                                htmlFor="t6-waitlist-time"
                                className="text-xs uppercase"
                              >
                                Preferred Time
                              </Label>
                              <Input
                                id="t6-waitlist-time"
                                type="time"
                                value={waitlistTime}
                                onChange={(e) =>
                                  setWaitlistTime(e.target.value)
                                }
                                className="h-12 max-w-xs rounded-[10px] border-2 border-[#d9d9d9]"
                              />
                            </div>
                          )}

                          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div className="space-y-2">
                              <Label
                                htmlFor="t6-g-name"
                                className="text-xs uppercase"
                              >
                                Name
                              </Label>
                              <Input
                                id="t6-g-name"
                                required
                                value={guestName}
                                onChange={(e) => setGuestName(e.target.value)}
                                className="h-12 rounded-[10px] border-2 border-[#d9d9d9]"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label
                                htmlFor="t6-g-email"
                                className="text-xs uppercase"
                              >
                                Email
                              </Label>
                              <Input
                                id="t6-g-email"
                                type="email"
                                required
                                value={guestEmail}
                                onChange={(e) => setGuestEmail(e.target.value)}
                                className="h-12 rounded-[10px] border-2 border-[#d9d9d9]"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label
                              htmlFor="t6-g-phone"
                              className="text-xs uppercase"
                            >
                              Phone
                            </Label>
                            <Input
                              id="t6-g-phone"
                              type="tel"
                              required
                              value={guestPhone}
                              onChange={(e) => setGuestPhone(e.target.value)}
                              className="h-12 rounded-[10px] border-2 border-[#d9d9d9]"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label
                              htmlFor="t6-g-notes"
                              className="text-xs uppercase"
                            >
                              Notes
                            </Label>
                            <Textarea
                              id="t6-g-notes"
                              rows={3}
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              className="rounded-[10px] border-2 border-[#d9d9d9]"
                            />
                          </div>

                          {bookingError && (
                            <p role="alert" className="text-sm text-[#ec1d25]">
                              {bookingError}
                            </p>
                          )}

                          <Button
                            type="submit"
                            disabled={bookingLoading}
                            className="h-12 w-full rounded-[10px] bg-[#111111] text-xs tracking-widest text-white uppercase shadow-none hover:bg-[#ec1d25]"
                          >
                            <CalendarCheck className="mr-2 size-4" />
                            {bookingLoading
                              ? "Submitting..."
                              : waitlistOpen
                                ? "Join Waitlist"
                                : "Book Table"}
                          </Button>
                        </form>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="manage" className="mt-0">
                  <Card className="rounded-[10px] border border-[#e6e6e6] bg-white shadow-none ring-0">
                    <CardHeader>
                      <CardTitle className="t6-display text-xl font-medium tracking-wider text-[#222222] uppercase">
                        Manage Reservation
                      </CardTitle>
                      <CardDescription>
                        Enter your booking reference and manage token.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <form
                        onSubmit={handleLookupSubmit}
                        className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end"
                      >
                        <div className="space-y-2">
                          <Label
                            htmlFor="t6-m-ref"
                            className="text-xs uppercase"
                          >
                            Reference
                          </Label>
                          <Input
                            id="t6-m-ref"
                            required
                            value={lookupRef}
                            onChange={(e) => setLookupRef(e.target.value)}
                            className="h-11 rounded-[10px] border-2 border-[#d9d9d9]"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label
                            htmlFor="t6-m-token"
                            className="text-xs uppercase"
                          >
                            Manage Token
                          </Label>
                          <Input
                            id="t6-m-token"
                            required
                            value={lookupToken}
                            onChange={(e) => setLookupToken(e.target.value)}
                            className="h-11 rounded-[10px] border-2 border-[#d9d9d9]"
                          />
                        </div>
                        <Button
                          type="submit"
                          disabled={lookupLoading}
                          className="h-11 rounded-[10px] bg-[#111111] text-xs tracking-widest text-white uppercase hover:bg-[#ec1d25]"
                        >
                          {lookupLoading ? "Searching..." : "Find Booking"}
                        </Button>
                      </form>

                      {lookupError && (
                        <p className="text-sm text-[#ec1d25]">{lookupError}</p>
                      )}

                      {foundReservation && (
                        <div className="rounded-[10px] border-2 border-[#d9d9d9] bg-[#f6f4f0] p-6">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="t6-display text-lg font-medium tracking-wider text-[#222222] uppercase">
                              Booking {foundReservation.reference}
                            </h3>
                            <Badge className="bg-[#ec1d25] text-white">
                              {foundReservation.status}
                            </Badge>
                          </div>
                          <p className="mt-2 text-sm text-[#666666]">
                            {foundReservation.partySize} guests ·{" "}
                            {formatDateInZone(
                              foundReservation.startsAt,
                              selectedBranch.timezone
                            )}{" "}
                            at{" "}
                            {formatTimeInZone(
                              foundReservation.startsAt,
                              selectedBranch.timezone
                            )}
                          </p>
                          {foundReservation.status !== "CANCELLED" && (
                            <Button
                              type="button"
                              variant="destructive"
                              disabled={cancelLoading}
                              onClick={handleCancelReservation}
                              className="mt-4 rounded-[10px]"
                            >
                              {cancelLoading
                                ? "Cancelling..."
                                : "Cancel Reservation"}
                            </Button>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            <div className="lg:col-span-4">
              <Card className="rounded-[10px] border border-[#e6e6e6] bg-white shadow-none ring-0">
                <CardHeader>
                  <CardTitle className="t6-display text-lg font-medium tracking-wider text-[#222222] uppercase">
                    {selectedBranch.name}
                  </CardTitle>
                  <CardDescription>Location & Hours</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-[#666666]">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-[#ec1d25]" />
                    <div>
                      <p className="font-medium text-[#222222]">
                        {selectedBranch.address.line1}
                      </p>
                      <p>{selectedBranch.address.city}</p>
                    </div>
                  </div>
                  {branchHours.length > 0 && (
                    <div className="flex items-start gap-3">
                      <Clock className="mt-0.5 size-4 shrink-0 text-[#ec1d25]" />
                      <div className="space-y-1 text-xs">
                        {branchHours.map((row) => (
                          <p key={row.label}>
                            <strong className="text-[#222222]">
                              {row.label}:
                            </strong>{" "}
                            <span className="tabular-nums">{row.value}</span>
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                  {cleanPolicyHtml && (
                    <>
                      <Separator />
                      <div
                        className="text-xs leading-relaxed text-[#666666]"
                        dangerouslySetInnerHTML={{ __html: cleanPolicyHtml }}
                      />
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Template6Footer data={chrome} />
    </div>
  );
}
