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
import {
  TEMPLATE9_DEMO_IMAGES,
  type Template9ChromeData,
} from "./data";
import { Template9Footer } from "./Template9Footer";
import { Template9Header } from "./Template9Header";
import { Template9PageBanner } from "./Template9PageBanner";
import { Template9SectionHeading } from "./Template9SectionHeading";

interface Template9ReservePageProps {
  chrome: Template9ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  bannerImage: string;
  initialBranchSlug?: string;
}

export function Template9ReservePage({
  chrome,
  restaurant,
  initialAvailability,
  bannerImage,
  initialBranchSlug,
}: Template9ReservePageProps) {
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
    <div id="top" className="t9-root flex min-h-screen w-full flex-col bg-white">
      <Template9Header data={chrome} />

      <Template9PageBanner
        eyebrow="Reservation"
        title="Reserve a Table"
        subtitle={`Book your table at ${restaurant.name}.`}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="flex-1 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-10 lg:py-24">
          <Template9SectionHeading
            title="Book Your Table"
            iconUrl={TEMPLATE9_DEMO_IMAGES.icons.contactCoffee}
            tone="light"
            className="mb-12"
          />

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Tabs defaultValue="book" className="w-full">
                <TabsList className="mb-8 flex h-auto flex-wrap gap-2 bg-[#f5f5f5] p-1.5 group-data-horizontal/tabs:h-auto">
                  <TabsTrigger
                    value="book"
                    className="t9-serif h-auto flex-none rounded px-5 py-2.5 text-xs font-bold tracking-[1.5px] text-black uppercase data-[state=active]:bg-[#fb6e14] data-[state=active]:text-white"
                  >
                    Reserve Table
                  </TabsTrigger>
                  <TabsTrigger
                    value="manage"
                    className="t9-serif h-auto flex-none rounded px-5 py-2.5 text-xs font-bold tracking-[1.5px] text-black uppercase data-[state=active]:bg-[#fb6e14] data-[state=active]:text-white"
                  >
                    Manage Booking
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="book" className="mt-0">
                  {confirmed ? (
                    <div className="border-2 border-[#fb6e14]/40 bg-[#faebcd]/45 p-8 text-center">
                      <CheckCircle2 className="mx-auto size-12 text-[#fb6e14]" />
                      <h3 className="t9-serif mt-4 text-3xl italic text-black">
                        Reservation Confirmed
                      </h3>
                      <p className="t9-body mt-3 text-sm font-light text-[#5e493a]">
                        Reference:{" "}
                        <strong className="font-mono text-black">
                          {confirmed.reference}
                        </strong>{" "}
                        · Manage token:{" "}
                        <strong className="font-mono text-black">
                          {confirmed.manageToken}
                        </strong>
                      </p>
                      <p className="t9-body mt-1 text-sm font-light text-[#5e493a]">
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
                        className="t9-btn mt-6 h-auto px-8 py-3.5 shadow-none"
                      >
                        Book Another Table
                      </Button>
                    </div>
                  ) : (
                    <div className="border border-[#e6e6e6] bg-white p-6 sm:p-8">
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                        {bookableBranches.length > 1 && (
                          <div className="space-y-2">
                            <Label className="text-xs font-bold tracking-[1.5px] text-black uppercase">
                              Branch
                            </Label>
                            <Select
                              value={branchId}
                              onValueChange={(next) => {
                                setBranchId(next);
                                void refreshAvailability(date, partySize, next);
                              }}
                            >
                              <SelectTrigger className="t9-body h-[54px] rounded border-2 border-black/10">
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
                            htmlFor="t9-res-page-date"
                            className="text-xs font-bold tracking-[1.5px] text-black uppercase"
                          >
                            Date
                          </Label>
                          <Input
                            id="t9-res-page-date"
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
                            className="t9-body h-[54px] rounded border-2 border-black/10 focus-visible:border-[#fb6e14] focus-visible:ring-0"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs font-bold tracking-[1.5px] text-black uppercase">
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
                            <SelectTrigger className="t9-body h-[54px] rounded border-2 border-black/10">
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
                          <Label className="text-xs font-bold tracking-[1.5px] text-black uppercase">
                            Available Times
                          </Label>
                          {loadingSlots && (
                            <span className="text-xs text-[#808080]">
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
                                  "h-10 rounded px-4 text-xs tabular-nums shadow-none",
                                  active
                                    ? "bg-[#fb6e14] text-white hover:bg-[#e05a05]"
                                    : "border border-[#e6e6e6] bg-white text-black hover:border-[#fb6e14] hover:text-[#fb6e14]"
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

                      <Separator className="my-7 bg-[#e6e6e6]" />

                      <form onSubmit={handleBookSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label
                              htmlFor="t9-g-name"
                              className="text-xs font-bold tracking-[1.5px] text-black uppercase"
                            >
                              Name
                            </Label>
                            <Input
                              id="t9-g-name"
                              required
                              value={guestName}
                              onChange={(event) =>
                                setGuestName(event.target.value)
                              }
                              className="t9-body h-[54px] rounded border-2 border-black/10 focus-visible:border-[#fb6e14] focus-visible:ring-0"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label
                              htmlFor="t9-g-email"
                              className="text-xs font-bold tracking-[1.5px] text-black uppercase"
                            >
                              Email
                            </Label>
                            <Input
                              id="t9-g-email"
                              type="email"
                              required
                              value={guestEmail}
                              onChange={(event) =>
                                setGuestEmail(event.target.value)
                              }
                              className="t9-body h-[54px] rounded border-2 border-black/10 focus-visible:border-[#fb6e14] focus-visible:ring-0"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label
                            htmlFor="t9-g-phone"
                            className="text-xs font-bold tracking-[1.5px] text-black uppercase"
                          >
                            Phone
                          </Label>
                          <Input
                            id="t9-g-phone"
                            type="tel"
                            required
                            value={guestPhone}
                            onChange={(event) =>
                              setGuestPhone(event.target.value)
                            }
                            className="t9-body h-[54px] rounded border-2 border-black/10 focus-visible:border-[#fb6e14] focus-visible:ring-0"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label
                            htmlFor="t9-g-notes"
                            className="text-xs font-bold tracking-[1.5px] text-black uppercase"
                          >
                            Notes
                          </Label>
                          <Textarea
                            id="t9-g-notes"
                            rows={3}
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                            className="t9-body rounded border-2 border-black/10 focus-visible:border-[#fb6e14] focus-visible:ring-0"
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
                          className="t9-btn h-auto w-full py-4 shadow-none"
                        >
                          <CalendarCheck className="mr-2 size-4" />
                          {bookingLoading ? "Submitting..." : "Reserve Table"}
                        </Button>
                      </form>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="manage" className="mt-0">
                  <div className="border border-[#e6e6e6] bg-white p-6 sm:p-8">
                    <h3 className="t9-serif text-2xl font-normal italic text-black">
                      Manage Reservation
                    </h3>
                    <p className="t9-body mt-1 text-sm font-light text-[#5e493a]">
                      Enter your booking reference and manage token.
                    </p>

                    <form
                      onSubmit={handleLookupSubmit}
                      className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end"
                    >
                      <div className="space-y-2">
                        <Label
                          htmlFor="t9-m-ref"
                          className="text-xs font-bold tracking-[1.5px] text-black uppercase"
                        >
                          Reference
                        </Label>
                        <Input
                          id="t9-m-ref"
                          required
                          value={lookupRef}
                          onChange={(event) => setLookupRef(event.target.value)}
                          className="t9-body h-12 rounded border-2 border-black/10 focus-visible:border-[#fb6e14] focus-visible:ring-0"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label
                          htmlFor="t9-m-token"
                          className="text-xs font-bold tracking-[1.5px] text-black uppercase"
                        >
                          Manage Token
                        </Label>
                        <Input
                          id="t9-m-token"
                          required
                          value={lookupToken}
                          onChange={(event) =>
                            setLookupToken(event.target.value)
                          }
                          className="t9-body h-12 rounded border-2 border-black/10 focus-visible:border-[#fb6e14] focus-visible:ring-0"
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={lookupLoading}
                        className="t9-btn h-12 shadow-none"
                      >
                        {lookupLoading ? "Searching..." : "Find Booking"}
                      </Button>
                    </form>

                    {lookupError && (
                      <p className="mt-4 text-sm text-red-600">{lookupError}</p>
                    )}

                    {foundReservation && (
                      <div className="mt-6 border border-[#e6e6e6] bg-[#faebcd]/45 p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="t9-serif text-lg font-normal text-black">
                            Booking {foundReservation.reference}
                          </h3>
                          <Badge className="rounded bg-[#fb6e14] text-white">
                            {foundReservation.status}
                          </Badge>
                        </div>
                        <p className="t9-body mt-2 text-sm font-light text-[#5e493a]">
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
                            className="mt-4 rounded"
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
              <div className="t9-event-card border border-[#e6e6e6] p-9">
                <div className="relative z-10">
                  <h3 className="t9-serif text-2xl font-normal italic text-black">
                    {selectedBranch.name}
                  </h3>
                  <p className="mt-1 text-xs tracking-[1.5px] text-[#808080] uppercase">
                    Location &amp; Hours
                  </p>

                  <div className="t9-body mt-6 space-y-4 text-sm font-light text-[#5e493a]">
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-[#fb6e14]" />
                      <div>
                        <p className="font-normal text-black">
                          {selectedBranch.address.line1}
                        </p>
                        <p>{selectedBranch.address.city}</p>
                      </div>
                    </div>

                    {branchHours.length > 0 && (
                      <div className="flex items-start gap-3">
                        <Clock className="mt-0.5 size-4 shrink-0 text-[#fb6e14]" />
                        <div className="space-y-1 text-xs">
                          {branchHours.map((row) => (
                            <p key={row.label}>
                              <strong className="font-normal text-black">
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
                        <Separator className="bg-[#e6e6e6]" />
                        <div
                          className="text-xs leading-relaxed text-[#5e493a]"
                          dangerouslySetInnerHTML={{ __html: cleanPolicyHtml }}
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Template9Footer data={chrome} />
    </div>
  );
}
