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
import type { Template5ChromeData } from "./data";
import { Template5Footer } from "./Template5Footer";
import { Template5Header } from "./Template5Header";
import { Template5PageBanner } from "./Template5PageBanner";

interface Template5ReservePageProps {
  chrome: Template5ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  bannerImage: string;
  initialBranchSlug?: string;
  initialDate?: string;
  initialPartySize?: number;
  initialStartsAt?: string;
}

export function Template5ReservePage({
  chrome,
  restaurant,
  initialAvailability,
  bannerImage,
  initialBranchSlug,
  initialDate,
  initialPartySize,
  initialStartsAt,
}: Template5ReservePageProps) {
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

  const [date, setDate] = useState(initialDate || initialAvailability.date);
  const [partySize, setPartySize] = useState(() =>
    Math.min(
      Math.max(initialPartySize ?? initialAvailability.partySize, minParty),
      maxParty
    )
  );
  const [slots, setSlots] = useState<UmarellaAvailabilitySlot[]>(
    initialAvailability.slots
  );
  const [selectedSlot, setSelectedSlot] = useState<string | null>(() => {
    if (
      initialStartsAt &&
      initialAvailability.slots.some(
        (s) => s.startsAt === initialStartsAt && s.available
      )
    ) {
      return initialStartsAt;
    }
    return initialAvailability.slots.find((s) => s.available)?.startsAt ?? null;
  });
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
    <div id="top" className="t5-root flex min-h-screen w-full flex-col bg-white">
      <Template5Header data={chrome} />

      <Template5PageBanner
        eyebrow="Table Booking"
        title="Book a Table"
        subtitle={`Reserve your table at ${restaurant.name}.`}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-16 sm:px-10 sm:py-20 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Tabs defaultValue="book" className="w-full">
              <TabsList className="mb-8 h-auto gap-2 bg-[#f7f7fd] p-1.5">
                <TabsTrigger
                  value="book"
                  className="rounded-[5px] px-5 py-2.5 text-sm font-medium data-[state=active]:bg-[#ff5600] data-[state=active]:text-white"
                >
                  Reserve a Table
                </TabsTrigger>
                <TabsTrigger
                  value="manage"
                  className="rounded-[5px] px-5 py-2.5 text-sm font-medium data-[state=active]:bg-[#ff5600] data-[state=active]:text-white"
                >
                  Manage Booking
                </TabsTrigger>
              </TabsList>

              <TabsContent value="book" className="mt-0">
                {confirmed ? (
                  <Card className="rounded-[10px] border border-[#ff5600]/30 bg-[#f7f7fd] shadow-none ring-0">
                    <CardContent className="space-y-4 p-8">
                      <CheckCircle2 className="size-10 text-[#ff5600]" />
                      <h2 className="t5-heading text-3xl font-bold text-[#212025]">
                        Reservation Confirmed
                      </h2>
                      <p className="text-sm text-[#5c5c5c]">
                        Reference:{" "}
                        <strong className="font-mono text-[#212025]">
                          {confirmed.reference}
                        </strong>{" "}
                        · Manage token:{" "}
                        <strong className="font-mono text-[#212025]">
                          {confirmed.manageToken}
                        </strong>
                      </p>
                      <p className="text-sm text-[#5c5c5c]">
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
                        className="rounded-[6px] bg-[#ff5600] text-white hover:bg-[#e74d00]"
                      >
                        Book Another Table
                      </Button>
                    </CardContent>
                  </Card>
                ) : waitlistConfirmed ? (
                  <Card className="rounded-[10px] border border-[#ff5600]/30 bg-[#f7f7fd] shadow-none ring-0">
                    <CardContent className="space-y-4 p-8">
                      <CheckCircle2 className="size-10 text-[#ff5600]" />
                      <h2 className="t5-heading text-3xl font-bold text-[#212025]">
                        Added to Waitlist
                      </h2>
                      <p className="text-sm text-[#5c5c5c]">
                        We will reach out if a table opens on {date} around{" "}
                        {waitlistTime}. Status:{" "}
                        <strong className="text-[#212025]">
                          {waitlistConfirmed.status}
                        </strong>
                        .
                      </p>
                      <Button
                        type="button"
                        onClick={() => {
                          setWaitlistConfirmed(null);
                          setWaitlistOpen(false);
                        }}
                        className="rounded-[6px] bg-[#ff5600] text-white hover:bg-[#e74d00]"
                      >
                        Back to Availability
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="rounded-[10px] border border-neutral-200 bg-white shadow-none ring-0">
                    <CardContent className="space-y-8 p-6 sm:p-8">
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                        {bookableBranches.length > 1 && (
                          <div className="space-y-2">
                            <Label>Location</Label>
                            <Select
                              value={branchId}
                              onValueChange={(next) => {
                                setBranchId(next);
                                void refreshAvailability(date, partySize, next);
                              }}
                            >
                              <SelectTrigger className="h-12 bg-[#f9f9f9]">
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
                          <Label htmlFor="t5-res-date">Date</Label>
                          <Input
                            id="t5-res-date"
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
                            className="h-12 bg-[#f9f9f9]"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Guests</Label>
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
                            <SelectTrigger className="h-12 bg-[#f9f9f9]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.from(
                                { length: maxParty - minParty + 1 },
                                (_, idx) => minParty + idx
                              ).map((count) => (
                                <SelectItem key={count} value={String(count)}>
                                  {count} {count === 1 ? "Guest" : "Guests"}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label>Available Times</Label>
                          {loadingSlots && (
                            <span className="text-xs text-[#7e7e7e]">
                              Checking availability...
                            </span>
                          )}
                        </div>

                        {slotError && (
                          <p className="text-sm text-destructive">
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
                                  "h-10 rounded-[5px] px-4 text-sm tabular-nums shadow-none",
                                  active
                                    ? "bg-[#ff5600] text-white hover:bg-[#e74d00]"
                                    : "border-neutral-200 text-[#212025] hover:border-[#ff5600] hover:text-[#ff5600]"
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
                            className="text-xs font-medium text-[#ff5600] underline-offset-4 hover:underline"
                          >
                            {waitlistOpen
                              ? "Hide waitlist form"
                              : "Don't see your preferred time? Join waitlist"}
                          </button>
                        )}
                      </div>

                      <Separator />

                      <form
                        onSubmit={
                          waitlistOpen ? handleWaitlistSubmit : handleBookSubmit
                        }
                        className="space-y-5"
                      >
                        {waitlistOpen && (
                          <div className="space-y-2">
                            <Label htmlFor="t5-waitlist-time">
                              Preferred Time (Waitlist)
                            </Label>
                            <Input
                              id="t5-waitlist-time"
                              type="time"
                              value={waitlistTime}
                              onChange={(e) => setWaitlistTime(e.target.value)}
                              className="h-12 max-w-xs bg-[#f9f9f9]"
                            />
                          </div>
                        )}

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor="t5-guest-name">Full Name</Label>
                            <Input
                              id="t5-guest-name"
                              required
                              value={guestName}
                              onChange={(e) => setGuestName(e.target.value)}
                              className="h-12 bg-[#f9f9f9]"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="t5-guest-email">Email</Label>
                            <Input
                              id="t5-guest-email"
                              type="email"
                              required
                              value={guestEmail}
                              onChange={(e) => setGuestEmail(e.target.value)}
                              className="h-12 bg-[#f9f9f9]"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="t5-guest-phone">Phone Number</Label>
                          <Input
                            id="t5-guest-phone"
                            type="tel"
                            required
                            value={guestPhone}
                            onChange={(e) => setGuestPhone(e.target.value)}
                            className="h-12 bg-[#f9f9f9]"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="t5-guest-notes">
                            Special Requests (Optional)
                          </Label>
                          <Textarea
                            id="t5-guest-notes"
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="bg-[#f9f9f9]"
                          />
                        </div>

                        {bookingError && (
                          <p role="alert" className="text-sm text-destructive">
                            {bookingError}
                          </p>
                        )}

                        <Button
                          type="submit"
                          disabled={bookingLoading}
                          className="h-13 w-full rounded-[6px] bg-[#ff5600] text-base font-medium text-white hover:bg-[#e74d00]"
                        >
                          <CalendarCheck className="mr-2 size-4" />
                          {bookingLoading
                            ? "Submitting..."
                            : waitlistOpen
                              ? "Join Waitlist"
                              : "Confirm Reservation"}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="manage" className="mt-0">
                <Card className="rounded-[10px] border border-neutral-200 bg-white shadow-none ring-0">
                  <CardHeader>
                    <CardTitle className="t5-heading text-2xl font-bold text-[#212025]">
                      Find or Cancel Reservation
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
                        <Label htmlFor="t5-ref">Reference</Label>
                        <Input
                          id="t5-ref"
                          required
                          value={lookupRef}
                          onChange={(e) => setLookupRef(e.target.value)}
                          placeholder="RES-123456"
                          className="h-11 bg-[#f9f9f9]"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="t5-token">Manage Token</Label>
                        <Input
                          id="t5-token"
                          required
                          value={lookupToken}
                          onChange={(e) => setLookupToken(e.target.value)}
                          className="h-11 bg-[#f9f9f9]"
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={lookupLoading}
                        className="h-11 rounded-[6px] bg-[#ff5600] text-white hover:bg-[#e74d00]"
                      >
                        {lookupLoading ? "Looking up..." : "Find Booking"}
                      </Button>
                    </form>

                    {lookupError && (
                      <p className="text-sm text-destructive">{lookupError}</p>
                    )}

                    {foundReservation && (
                      <div className="rounded-[8px] border border-neutral-200 bg-[#f7f7fd] p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="t5-heading text-xl font-bold text-[#212025]">
                            Booking {foundReservation.reference}
                          </h3>
                          <Badge className="bg-[#ff5600] text-white">
                            {foundReservation.status}
                          </Badge>
                        </div>
                        <p className="mt-2 text-sm text-[#5c5c5c]">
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
                            className="mt-4"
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

          {/* Sidebar Info */}
          <div className="space-y-6 lg:col-span-4">
            <Card className="rounded-[10px] border border-neutral-200 bg-[#f7f7fd] shadow-none ring-0">
              <CardHeader>
                <CardTitle className="t5-heading text-xl font-bold text-[#212025]">
                  {selectedBranch.name}
                </CardTitle>
                <CardDescription>Location & Hours</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-[#5c5c5c]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-[#ff5600]" />
                  <div>
                    <p className="font-medium text-[#212025]">
                      {selectedBranch.address.line1}
                    </p>
                    <p>{selectedBranch.address.city}</p>
                  </div>
                </div>
                {branchHours.length > 0 && (
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 size-4 shrink-0 text-[#ff5600]" />
                    <div className="space-y-1 text-xs">
                      {branchHours.map((row) => (
                        <p key={row.label}>
                          <strong className="text-[#212025]">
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
                      className="text-xs leading-relaxed text-[#7e7e7e]"
                      dangerouslySetInnerHTML={{ __html: cleanPolicyHtml }}
                    />
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Template5Footer data={chrome} />
    </div>
  );
}
