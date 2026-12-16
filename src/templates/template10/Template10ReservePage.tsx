"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { CalendarCheck, CheckCircle2, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
} from "@/shared/umarella-types";
import type { Template10ChromeData } from "./data";
import { Template10Footer } from "./Template10Footer";
import { Template10Header } from "./Template10Header";
import { Template10PageBanner } from "./Template10PageBanner";

interface Template10ReservePageProps {
  chrome: Template10ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  bannerImage: string;
  initialBranchSlug?: string;
}

export function Template10ReservePage({
  chrome,
  restaurant,
  initialAvailability,
  bannerImage,
  initialBranchSlug,
}: Template10ReservePageProps) {
  const bookableBranches = useMemo(
    () =>
      restaurant.branches.filter(
        (branch) => branch.onWebsite && branch.booking.enabled
      ),
    [restaurant.branches]
  );
  const mainBranch = bookableBranches[0] ?? getMainBranch(restaurant);
  const initialBranch =
    bookableBranches.find((branch) => branch.slug === initialBranchSlug) ??
    mainBranch;

  const [branchId, setBranchId] = useState(initialBranch.id);
  const selectedBranch = useMemo(
    () =>
      bookableBranches.find((branch) => branch.id === branchId) ?? initialBranch,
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
    () =>
      initialAvailability.slots.find((slot) => slot.available)?.startsAt ?? null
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
        const response = await umarella<UmarellaAvailabilityResponse>(
          `/v1/public/restaurants/${encodeURIComponent(restaurant.slug)}/availability?date=${encodeURIComponent(nextDate)}&partySize=${nextPartySize}&branchId=${encodeURIComponent(nextBranchId)}`
        );
        setSlots(response.slots);
        setSelectedSlot(
          response.slots.find((slot) => slot.available)?.startsAt ?? null
        );
      } catch (error) {
        const apiError = error as Partial<UmarellaApiError>;
        setSlotError(apiError?.message ?? "Could not load time slots.");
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
    } catch (error) {
      const apiError = error as Partial<UmarellaApiError>;
      setBookingError(apiError?.message ?? "Unable to complete reservation.");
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
      const response = await umarella<UmarellaReservationDetail>(
        `/v1/public/restaurants/${encodeURIComponent(restaurant.slug)}/reservations/${encodeURIComponent(lookupRef.trim())}?token=${encodeURIComponent(lookupToken.trim())}`
      );
      setFoundReservation(response);
    } catch (error) {
      const apiError = error as Partial<UmarellaApiError>;
      setLookupError(apiError?.message ?? "Reservation not found.");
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
    } catch (error) {
      const apiError = error as Partial<UmarellaApiError>;
      setLookupError(apiError?.message ?? "Unable to cancel reservation.");
    } finally {
      setCancelLoading(false);
    }
  };

  const branchHours = formatBranchHours(selectedBranch);
  const cleanPolicyHtml = sanitizeRichHtml(
    selectedBranch.booking.policy ?? restaurant.cancellationPolicy ?? ""
  );

  return (
    <div
      id="top"
      className="t10-root flex min-h-screen w-full flex-col bg-[#f2efe7]"
    >
      <Template10Header data={chrome} transparent />

      <Template10PageBanner
        eyebrow="Reservations"
        title="Book a Table"
        subtitle={`Reserve your seat at ${restaurant.name}.`}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-6 py-20 sm:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Tabs defaultValue="book" className="w-full">
                <TabsList className="mb-8 flex h-auto flex-wrap gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
                  <TabsTrigger
                    value="book"
                    className="h-auto flex-none rounded-[2px] border border-[#ddd6c8] bg-transparent px-5 py-2.5 text-[13px] font-medium tracking-[0.16em] text-[#4a433b] uppercase shadow-none data-[state=active]:border-[#3b332c] data-[state=active]:bg-[#3b332c] data-[state=active]:text-[#f9f7f2]"
                  >
                    Reserve Table
                  </TabsTrigger>
                  <TabsTrigger
                    value="manage"
                    className="h-auto flex-none rounded-[2px] border border-[#ddd6c8] bg-transparent px-5 py-2.5 text-[13px] font-medium tracking-[0.16em] text-[#4a433b] uppercase shadow-none data-[state=active]:border-[#3b332c] data-[state=active]:bg-[#3b332c] data-[state=active]:text-[#f9f7f2]"
                  >
                    Manage Booking
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="book" className="mt-0">
                  {confirmed ? (
                    <div className="border border-[#ddd6c8] bg-[#eae4d7]/55 p-8 text-center">
                      <CheckCircle2 className="mx-auto size-10 text-[#5c7382]" />
                      <h2 className="t10-serif mt-4 text-3xl font-normal text-[#1e1b18]">
                        Reservation Confirmed
                      </h2>
                      <p className="mt-3 text-[15px] text-[#4a433b]">
                        Reference:{" "}
                        <strong className="font-mono text-[#1e1b18]">
                          {confirmed.reference}
                        </strong>{" "}
                        · Manage token:{" "}
                        <strong className="font-mono text-[#1e1b18]">
                          {confirmed.manageToken}
                        </strong>
                      </p>
                      <p className="mt-1.5 text-[15px] text-[#4a433b]">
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
                        className="t10-btn-espresso mt-6 h-9 px-6 shadow-none"
                      >
                        Book Another Table
                      </Button>
                    </div>
                  ) : (
                    <div className="border border-[#ddd6c8] bg-[#eae4d7]/35 p-6 sm:p-8">
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                        {bookableBranches.length > 1 && (
                          <div className="space-y-1.5">
                            <Label className="t10-eyebrow text-[#1e1b18]">
                              Branch
                            </Label>
                            <Select
                              value={branchId}
                              onValueChange={(next) => {
                                setBranchId(next);
                                void refreshAvailability(date, partySize, next);
                              }}
                            >
                              <SelectTrigger className="h-12 rounded-[2px] border-[#ddd6c8] bg-[#f2efe7] text-[17px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {bookableBranches.map((branch) => (
                                  <SelectItem key={branch.id} value={branch.id}>
                                    {branch.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <Label
                            htmlFor="t10-res-date"
                            className="t10-eyebrow text-[#1e1b18]"
                          >
                            Date
                          </Label>
                          <Input
                            id="t10-res-date"
                            type="date"
                            value={date}
                            onChange={(event) => {
                              const next = event.target.value;
                              setDate(next);
                              if (next) {
                                void refreshAvailability(
                                  next,
                                  partySize,
                                  selectedBranch.id
                                );
                              }
                            }}
                            className="h-12 rounded-[2px] border-[#ddd6c8] bg-[#f2efe7] text-[17px] focus-visible:border-[#3b332c] focus-visible:ring-0"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label className="t10-eyebrow text-[#1e1b18]">
                            Guests
                          </Label>
                          <Select
                            value={String(partySize)}
                            onValueChange={(value) => {
                              const next = Number(value);
                              setPartySize(next);
                              void refreshAvailability(
                                date,
                                next,
                                selectedBranch.id
                              );
                            }}
                          >
                            <SelectTrigger className="h-11 rounded-[2px] border-[#ddd6c8] bg-[#f2efe7] text-[15px]">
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

                      <div className="mt-7 space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="t10-eyebrow text-[#1e1b18]">
                            Available Times
                          </Label>
                          {loadingSlots && (
                            <span className="text-[13px] text-[#7a7065]">
                              Checking...
                            </span>
                          )}
                        </div>

                        {slotError && (
                          <p className="text-[13px] text-[#9e4836]">{slotError}</p>
                        )}

                        <div className="flex flex-wrap gap-2">
                          {slots.map((slot) => {
                            const active = selectedSlot === slot.startsAt;
                            return (
                              <Button
                                key={slot.startsAt}
                                type="button"
                                disabled={!slot.available}
                                onClick={() => setSelectedSlot(slot.startsAt)}
                                className={cn(
                                  "h-10 rounded-[2px] px-4 text-[15px] tabular-nums shadow-none",
                                  active
                                    ? "bg-[#3b332c] text-[#f9f7f2] hover:bg-[#241f1b]"
                                    : "border border-[#ddd6c8] bg-[#f2efe7] text-[#1e1b18] hover:border-[#3b332c]"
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
                      </div>

                      <Separator className="my-7 bg-[#ddd6c8]" />

                      <form onSubmit={handleBookSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label
                              htmlFor="t10-g-name"
                              className="t10-eyebrow text-[#1e1b18]"
                            >
                              Name
                            </Label>
                            <Input
                              id="t10-g-name"
                              required
                              value={guestName}
                              onChange={(event) =>
                                setGuestName(event.target.value)
                              }
                              className="h-12 rounded-[2px] border-[#ddd6c8] bg-[#f2efe7] text-[17px] focus-visible:border-[#3b332c] focus-visible:ring-0"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label
                              htmlFor="t10-g-email"
                              className="t10-eyebrow text-[#1e1b18]"
                            >
                              Email
                            </Label>
                            <Input
                              id="t10-g-email"
                              type="email"
                              required
                              value={guestEmail}
                              onChange={(event) =>
                                setGuestEmail(event.target.value)
                              }
                              className="h-12 rounded-[2px] border-[#ddd6c8] bg-[#f2efe7] text-[17px] focus-visible:border-[#3b332c] focus-visible:ring-0"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <Label
                            htmlFor="t10-g-phone"
                            className="t10-eyebrow text-[#1e1b18]"
                          >
                            Phone
                          </Label>
                          <Input
                            id="t10-g-phone"
                            type="tel"
                            required
                            value={guestPhone}
                            onChange={(event) =>
                              setGuestPhone(event.target.value)
                            }
                            className="h-12 rounded-[2px] border-[#ddd6c8] bg-[#f2efe7] text-[17px] focus-visible:border-[#3b332c] focus-visible:ring-0"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label
                            htmlFor="t10-g-notes"
                            className="t10-eyebrow text-[#1e1b18]"
                          >
                            Special Requests
                          </Label>
                          <Textarea
                            id="t10-g-notes"
                            rows={3}
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                            className="rounded-[2px] border-[#ddd6c8] bg-[#f2efe7] text-[17px] focus-visible:border-[#3b332c] focus-visible:ring-0"
                          />
                        </div>

                        {bookingError && (
                          <p className="text-[13px] text-[#9e4836]">
                            {bookingError}
                          </p>
                        )}

                        <Button
                          type="submit"
                          disabled={bookingLoading}
                          className="t10-btn-espresso h-10 px-7 shadow-none"
                        >
                          {bookingLoading
                            ? "Confirming..."
                            : "Confirm Reservation"}
                        </Button>
                      </form>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="manage" className="mt-0">
                  <div className="border border-[#ddd6c8] bg-[#eae4d7]/35 p-6 sm:p-8">
                    <form onSubmit={handleLookupSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="t10-lookup-ref"
                            className="t10-eyebrow text-[#1e1b18]"
                          >
                            Booking Reference
                          </Label>
                          <Input
                            id="t10-lookup-ref"
                            required
                            value={lookupRef}
                            onChange={(e) => setLookupRef(e.target.value)}
                            className="h-12 rounded-[2px] border-[#ddd6c8] bg-[#f2efe7] text-[17px] focus-visible:border-[#3b332c] focus-visible:ring-0"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="t10-lookup-token"
                            className="t10-eyebrow text-[#1e1b18]"
                          >
                            Manage Token
                          </Label>
                          <Input
                            id="t10-lookup-token"
                            required
                            value={lookupToken}
                            onChange={(e) => setLookupToken(e.target.value)}
                            className="h-12 rounded-[2px] border-[#ddd6c8] bg-[#f2efe7] text-[17px] focus-visible:border-[#3b332c] focus-visible:ring-0"
                          />
                        </div>
                      </div>

                      {lookupError && (
                        <p className="text-[13px] text-[#9e4836]">{lookupError}</p>
                      )}

                      <Button
                        type="submit"
                        disabled={lookupLoading}
                        className="t10-btn-espresso h-10 px-6 shadow-none"
                      >
                        {lookupLoading ? "Looking up..." : "Find Reservation"}
                      </Button>
                    </form>

                    {foundReservation && (
                      <div className="mt-7 border-t border-[#ddd6c8] pt-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="t10-serif text-2xl text-[#1e1b18]">
                              {foundReservation.reference}
                            </p>
                            <p className="mt-1 text-[13px] text-[#4a433b]">
                              {formatDateInZone(
                                foundReservation.startsAt,
                                selectedBranch.timezone
                              )}{" "}
                              at{" "}
                              {formatTimeInZone(
                                foundReservation.startsAt,
                                selectedBranch.timezone
                              )}{" "}
                              · {foundReservation.partySize} guests
                            </p>
                          </div>
                          <Badge className="rounded-[2px] bg-[#3b332c] text-[10px] tracking-widest text-[#f9f7f2] uppercase shadow-none">
                            {foundReservation.status}
                          </Badge>
                        </div>

                        {foundReservation.status !== "CANCELLED" && (
                          <Button
                            type="button"
                            onClick={handleCancelReservation}
                            disabled={cancelLoading}
                            className="t10-btn-slate mt-5 h-9 px-5 shadow-none"
                          >
                            {cancelLoading
                              ? "Cancelling..."
                              : "Cancel Reservation"}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar Details */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="border border-[#ddd6c8] bg-[#eae4d7]/40 p-6">
                <div className="flex items-center gap-2 text-[#1e1b18]">
                  <CalendarCheck className="size-4 text-[#7a7065]" />
                  <h3 className="t10-serif text-xl font-normal">
                    {selectedBranch.name}
                  </h3>
                </div>

                <div className="mt-4 space-y-3 text-[15px] text-[#4a433b]">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-[#7a7065]" />
                    <span>
                      {selectedBranch.address.line1},{" "}
                      {selectedBranch.address.city}
                    </span>
                  </p>
                  <div className="flex items-start gap-2">
                    <Clock className="mt-0.5 size-4 shrink-0 text-[#7a7065]" />
                    <dl className="space-y-1">
                      {branchHours.slice(0, 4).map((row) => (
                        <div key={row.label} className="flex gap-2">
                          <dt className="w-24 font-medium text-[#1e1b18]">
                            {row.label}
                          </dt>
                          <dd className="tabular-nums">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>

              {cleanPolicyHtml && (
                <div className="border border-[#ddd6c8] bg-[#eae4d7]/40 p-6">
                  <p className="t10-eyebrow text-[#1e1b18]">Booking Policy</p>
                  <div
                    className="mt-3 space-y-2 text-[15px] leading-relaxed text-[#4a433b]"
                    dangerouslySetInnerHTML={{ __html: cleanPolicyHtml }}
                  />
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>

      <Template10Footer data={chrome} />
    </div>
  );
}
