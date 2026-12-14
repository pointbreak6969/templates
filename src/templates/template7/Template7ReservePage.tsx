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
import type { Template7ChromeData } from "./data";
import { Template7Footer } from "./Template7Footer";
import { Template7Header } from "./Template7Header";
import { Template7PageBanner } from "./Template7PageBanner";
import { Template7Reveal } from "./Template7Reveal";
import { Template7SectionHeading } from "./Template7SectionHeading";

interface Template7ReservePageProps {
  chrome: Template7ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  bannerImage: string;
  initialBranchSlug?: string;
}

export function Template7ReservePage({
  chrome,
  restaurant,
  initialAvailability,
  bannerImage,
  initialBranchSlug,
}: Template7ReservePageProps) {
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
    () => initialAvailability.slots.find((slot) => slot.available)?.startsAt ?? null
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
      setBookingError(
        apiError?.message ?? "Unable to complete reservation."
      );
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
      setLookupError(
        apiError?.message ?? "Unable to cancel reservation."
      );
    } finally {
      setCancelLoading(false);
    }
  };

  const branchHours = formatBranchHours(selectedBranch);
  const cleanPolicyHtml = sanitizeRichHtml(
    selectedBranch.booking.policy ?? restaurant.cancellationPolicy ?? ""
  );

  return (
    <div id="top" className="t7-root flex min-h-screen w-full flex-col bg-white">
      <Template7Header data={chrome} />

      <Template7PageBanner
        eyebrow="Reservation"
        title="Book Us"
        subtitle={`Reserve your table or event with ${restaurant.name}.`}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="flex-1 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-12">
          <Template7Reveal variant="up">
            <Template7SectionHeading
              eyebrow="Reservation"
              title="Book Your Table"
              className="mb-12"
            />
          </Template7Reveal>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Tabs defaultValue="book" className="w-full">
                <TabsList className="mb-8 h-auto flex-wrap gap-2 bg-[#FFFCF8] p-1.5 group-data-horizontal/tabs:h-auto">
                  <TabsTrigger
                    value="book"
                    className="h-auto flex-none rounded-full px-5 py-2.5 text-xs tracking-wider uppercase data-[state=active]:bg-[#d4a762] data-[state=active]:text-white"
                  >
                    Reserve Table
                  </TabsTrigger>
                  <TabsTrigger
                    value="manage"
                    className="h-auto flex-none rounded-full px-5 py-2.5 text-xs tracking-wider uppercase data-[state=active]:bg-[#d4a762] data-[state=active]:text-white"
                  >
                    Manage Booking
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="book" className="mt-0">
                  {confirmed ? (
                    <div className="rounded-lg border border-[#e9e2d6] bg-[#FFFCF8] p-8 text-center">
                      <CheckCircle2 className="mx-auto size-12 text-[#d4a762]" />
                      <h3 className="t7-script mt-3 text-3xl text-[#050709]">
                        Reservation Confirmed
                      </h3>
                      <p className="mt-3 text-sm text-[#7d7468]">
                        Reference:{" "}
                        <strong className="font-mono text-[#050709]">
                          {confirmed.reference}
                        </strong>{" "}
                        · Manage token:{" "}
                        <strong className="font-mono text-[#050709]">
                          {confirmed.manageToken}
                        </strong>
                      </p>
                      <p className="mt-1 text-sm text-[#7d7468]">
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
                        className="t7-btn mt-6 h-11 px-7 text-xs tracking-wider uppercase shadow-none"
                      >
                        Book Another Table
                      </Button>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-[#e9e2d6] bg-white p-6 sm:p-8">
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                        {bookableBranches.length > 1 && (
                          <div className="space-y-2">
                            <Label className="text-xs font-semibold uppercase">
                              Branch
                            </Label>
                            <Select
                              value={branchId}
                              onValueChange={(next) => {
                                setBranchId(next);
                                void refreshAvailability(date, partySize, next);
                              }}
                            >
                              <SelectTrigger className="h-12 rounded-md border-[#d4a762]">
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

                        <div className="space-y-2">
                          <Label
                            htmlFor="t7-res-date"
                            className="text-xs font-semibold uppercase"
                          >
                            Date
                          </Label>
                          <Input
                            id="t7-res-date"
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
                            className="h-12 rounded-md border-[#d4a762]"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs font-semibold uppercase">
                            People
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
                            <SelectTrigger className="h-12 rounded-md border-[#d4a762]">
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

                      <div className="mt-7 space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-semibold uppercase">
                            Available Times
                          </Label>
                          {loadingSlots && (
                            <span className="text-xs text-[#a2988a]">
                              Checking...
                            </span>
                          )}
                        </div>

                        {slotError && (
                          <p className="text-sm text-red-600">{slotError}</p>
                        )}

                        <div className="flex flex-wrap gap-2.5">
                          {slots.map((slot) => {
                            const active = selectedSlot === slot.startsAt;
                            return (
                              <Button
                                key={slot.startsAt}
                                type="button"
                                disabled={!slot.available}
                                onClick={() => setSelectedSlot(slot.startsAt)}
                                className={cn(
                                  "h-10 rounded-full px-4 text-xs tabular-nums shadow-none",
                                  active
                                    ? "bg-[#d4a762] text-white hover:bg-[#b98f4d]"
                                    : "border border-[#e9e2d6] bg-white text-[#050709] hover:border-[#d4a762] hover:text-[#d4a762]"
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

                      <Separator className="my-7" />

                      <form onSubmit={handleBookSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label
                              htmlFor="t7-g-name"
                              className="text-xs font-semibold uppercase"
                            >
                              Name
                            </Label>
                            <Input
                              id="t7-g-name"
                              required
                              value={guestName}
                              onChange={(event) =>
                                setGuestName(event.target.value)
                              }
                              className="h-12 rounded-md border-[#d4a762]"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label
                              htmlFor="t7-g-email"
                              className="text-xs font-semibold uppercase"
                            >
                              Email
                            </Label>
                            <Input
                              id="t7-g-email"
                              type="email"
                              required
                              value={guestEmail}
                              onChange={(event) =>
                                setGuestEmail(event.target.value)
                              }
                              className="h-12 rounded-md border-[#d4a762]"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label
                            htmlFor="t7-g-phone"
                            className="text-xs font-semibold uppercase"
                          >
                            Phone
                          </Label>
                          <Input
                            id="t7-g-phone"
                            type="tel"
                            required
                            value={guestPhone}
                            onChange={(event) =>
                              setGuestPhone(event.target.value)
                            }
                            className="h-12 rounded-md border-[#d4a762]"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label
                            htmlFor="t7-g-notes"
                            className="text-xs font-semibold uppercase"
                          >
                            Notes
                          </Label>
                          <Textarea
                            id="t7-g-notes"
                            rows={3}
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                            className="rounded-md border-[#d4a762]"
                          />
                        </div>

                        {bookingError && (
                          <p role="alert" className="text-sm text-red-600">
                            {bookingError}
                          </p>
                        )}

                        <Button
                          type="submit"
                          disabled={bookingLoading}
                          className="t7-btn h-12 w-full text-sm shadow-none"
                        >
                          <CalendarCheck className="mr-2 size-4" />
                          {bookingLoading ? "Submitting..." : "Book Table"}
                        </Button>
                      </form>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="manage" className="mt-0">
                  <div className="rounded-lg border border-[#e9e2d6] bg-white p-6 sm:p-8">
                    <h3 className="t7-script text-2xl text-[#050709]">
                      Manage Reservation
                    </h3>
                    <p className="mt-1 text-sm text-[#7d7468]">
                      Enter your booking reference and manage token.
                    </p>

                    <form
                      onSubmit={handleLookupSubmit}
                      className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end"
                    >
                      <div className="space-y-2">
                        <Label
                          htmlFor="t7-m-ref"
                          className="text-xs font-semibold uppercase"
                        >
                          Reference
                        </Label>
                        <Input
                          id="t7-m-ref"
                          required
                          value={lookupRef}
                          onChange={(event) => setLookupRef(event.target.value)}
                          className="h-11 rounded-md border-[#d4a762]"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label
                          htmlFor="t7-m-token"
                          className="text-xs font-semibold uppercase"
                        >
                          Manage Token
                        </Label>
                        <Input
                          id="t7-m-token"
                          required
                          value={lookupToken}
                          onChange={(event) =>
                            setLookupToken(event.target.value)
                          }
                          className="h-11 rounded-md border-[#d4a762]"
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={lookupLoading}
                        className="t7-btn h-11 text-xs tracking-wider uppercase shadow-none"
                      >
                        {lookupLoading ? "Searching..." : "Find Booking"}
                      </Button>
                    </form>

                    {lookupError && (
                      <p className="mt-4 text-sm text-red-600">{lookupError}</p>
                    )}

                    {foundReservation && (
                      <div className="mt-6 rounded-lg border border-[#e9e2d6] bg-[#FFFCF8] p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-lg font-bold text-[#050709]">
                            Booking {foundReservation.reference}
                          </h3>
                          <Badge className="bg-[#d4a762] text-white">
                            {foundReservation.status}
                          </Badge>
                        </div>
                        <p className="mt-2 text-sm text-[#7d7468]">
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
                            className="mt-4 rounded-full"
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

            <div className="lg:col-span-4">
              <Template7Reveal variant="right">
                <div className="rounded-lg border border-[#e9e2d6] bg-[#FFFCF8] p-6">
                  <h3 className="t7-script text-2xl text-[#050709]">
                    {selectedBranch.name}
                  </h3>
                  <p className="mt-1 text-xs tracking-wider text-[#a2988a] uppercase">
                    Location & Hours
                  </p>

                  <div className="mt-5 space-y-4 text-sm text-[#7d7468]">
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-[#d4a762]" />
                      <div>
                        <p className="font-semibold text-[#050709]">
                          {selectedBranch.address.line1}
                        </p>
                        <p>{selectedBranch.address.city}</p>
                      </div>
                    </div>

                    {branchHours.length > 0 && (
                      <div className="flex items-start gap-3">
                        <Clock className="mt-0.5 size-4 shrink-0 text-[#d4a762]" />
                        <div className="space-y-1 text-xs">
                          {branchHours.map((row) => (
                            <p key={row.label}>
                              <strong className="text-[#050709]">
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
                          className="text-xs leading-relaxed text-[#7d7468]"
                          dangerouslySetInnerHTML={{ __html: cleanPolicyHtml }}
                        />
                      </>
                    )}
                  </div>
                </div>
              </Template7Reveal>
            </div>
          </div>
        </div>
      </main>

      <Template7Footer data={chrome} />
    </div>
  );
}
