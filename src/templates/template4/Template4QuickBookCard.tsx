"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { umarella } from "@/shared/umarella-demo";
import {
  formatDateInZone,
  formatTimeInZone,
  getMainBranch,
} from "@/shared/umarella-helpers";
import type {
  UmarellaApiError,
  UmarellaAvailabilityResponse,
  UmarellaBookingResponse,
  UmarellaRestaurant,
} from "@/shared/umarella-types";
import { TEMPLATE4_BASE_PATH } from "./data";

interface Template4QuickBookCardProps {
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  reserveHref?: string;
}

export function Template4QuickBookCard({
  restaurant,
  initialAvailability,
  reserveHref = `${TEMPLATE4_BASE_PATH}/reserve`,
}: Template4QuickBookCardProps) {
  const bookableBranches = useMemo(
    () => restaurant.branches.filter((b) => b.onWebsite && b.booking.enabled),
    [restaurant.branches]
  );
  const mainBranch = getMainBranch(restaurant);
  const defaultBranch = bookableBranches[0] ?? mainBranch;

  const [branchId, setBranchId] = useState(defaultBranch.id);
  const selectedBranch = useMemo(
    () =>
      bookableBranches.find((b) => b.id === branchId) ?? defaultBranch,
    [bookableBranches, branchId, defaultBranch]
  );

  const availableSlots = useMemo(
    () => initialAvailability.slots.filter((slot) => slot.available),
    [initialAvailability.slots]
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState(initialAvailability.date);
  const [selectedStart, setSelectedStart] = useState(
    availableSlots[0]?.startsAt ?? ""
  );
  const [partySize, setPartySize] = useState(
    String(
      Math.min(
        Math.max(
          initialAvailability.partySize,
          selectedBranch.booking.minPartySize ?? 1
        ),
        selectedBranch.booking.maxPartySize ?? 10
      )
    )
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<UmarellaBookingResponse | null>(
    null
  );

  const minParty = selectedBranch.booking.minPartySize ?? 1;
  const maxParty = selectedBranch.booking.maxPartySize ?? 10;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedStart) {
      setError("Please select a time.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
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
            startsAt: selectedStart,
            partySize: Number(partySize),
            branchId: selectedBranch.id,
            guest: { name, email, phone },
          }),
        }
      );
      setConfirmed(result);
    } catch (err) {
      const apiErr = err as UmarellaApiError;
      setError(apiErr?.message ?? "Unable to submit reservation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <div className="flex h-full flex-col justify-center bg-[#e52b34] p-7 text-white sm:p-10">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 size-6 shrink-0 text-white" />
          <div>
            <h3 className="text-[22px] font-bold tracking-wider uppercase">
              Table Reserved
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/90">
              Reference{" "}
              <span className="font-bold text-white tabular-nums">
                {confirmed.reference}
              </span>{" "}
              at {selectedBranch.name} on{" "}
              {formatDateInZone(confirmed.startsAt, selectedBranch.timezone)} at{" "}
              {formatTimeInZone(confirmed.startsAt, selectedBranch.timezone)}{" "}
              for {confirmed.partySize}{" "}
              {confirmed.partySize === 1 ? "guest" : "guests"}.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <Button
            asChild
            className="h-12 w-full rounded-[2px] border border-white bg-white text-sm font-medium text-black shadow-none hover:bg-white/90 hover:text-[#e52b34]"
          >
            <Link href={reserveHref}>
              Manage or view all times
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setConfirmed(null)}
            className="h-11 w-full rounded-[2px] border-white/60 bg-transparent text-sm font-medium text-white shadow-none hover:bg-white/10 hover:text-white"
          >
            Book another table
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-full flex-col justify-center bg-[#e52b34] p-7 text-white sm:p-10"
    >
      <h3 className="mb-5 text-[22px] font-bold tracking-wider text-white uppercase">
        Book your Table
      </h3>

      <div className="flex flex-col gap-3.5">
        <Input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          aria-label="Guest name"
          className="h-12 rounded-[2px] border-white/30 bg-transparent text-sm text-white placeholder:text-white/85 focus-visible:border-white focus-visible:ring-0"
        />

        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          aria-label="Email address"
          className="h-12 rounded-[2px] border-white/30 bg-transparent text-sm text-white placeholder:text-white/85 focus-visible:border-white focus-visible:ring-0"
        />

        <Input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone"
          aria-label="Phone number"
          className="h-12 rounded-[2px] border-white/30 bg-transparent text-sm text-white tabular-nums placeholder:text-white/85 focus-visible:border-white focus-visible:ring-0"
        />

        {bookableBranches.length > 1 && (
          <Select value={selectedBranch.id} onValueChange={setBranchId}>
            <SelectTrigger
              aria-label="Select branch"
              className="w-full rounded-[2px] border-white/30 bg-transparent text-sm text-white shadow-none focus-visible:border-white focus-visible:ring-0 data-[size=default]:h-12 [&_svg]:text-white/80"
            >
              <SelectValue placeholder="Branch" />
            </SelectTrigger>
            <SelectContent className="rounded-[2px] border border-black/10 bg-white text-black">
              {bookableBranches.map((branch) => (
                <SelectItem key={branch.id} value={branch.id}>
                  {branch.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <Input
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Check-in date"
          className="h-12 rounded-[2px] border-white/30 bg-transparent text-sm text-white tabular-nums [color-scheme:dark] focus-visible:border-white focus-visible:ring-0"
        />

        <div className="grid grid-cols-2 gap-3">
          <Select value={selectedStart} onValueChange={setSelectedStart}>
            <SelectTrigger
              aria-label="Select arrival time"
              className="w-full rounded-[2px] border-white/30 bg-transparent text-sm text-white tabular-nums shadow-none focus-visible:border-white focus-visible:ring-0 data-[size=default]:h-12 [&_svg]:text-white/80"
            >
              <SelectValue placeholder="Time" />
            </SelectTrigger>
            <SelectContent className="rounded-[2px] border border-black/10 bg-white text-black">
              {availableSlots.map((slot) => (
                <SelectItem key={slot.startsAt} value={slot.startsAt}>
                  {formatTimeInZone(slot.startsAt, selectedBranch.timezone)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={partySize} onValueChange={setPartySize}>
            <SelectTrigger
              aria-label="Select number of guests"
              className="w-full rounded-[2px] border-white/30 bg-transparent text-sm text-white tabular-nums shadow-none focus-visible:border-white focus-visible:ring-0 data-[size=default]:h-12 [&_svg]:text-white/80"
            >
              <SelectValue placeholder="Guest" />
            </SelectTrigger>
            <SelectContent className="rounded-[2px] border border-black/10 bg-white text-black">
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

        {error && (
          <p role="alert" className="text-xs font-medium text-white underline">
            {error}
          </p>
        )}

        <Button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 h-12 w-full rounded-[2px] border border-white bg-white text-sm font-medium text-black shadow-none transition-colors hover:bg-white/90 hover:text-[#e52b34]"
        >
          {isSubmitting ? "Booking..." : "Book Your Table Now"}
        </Button>

        <Link
          href={`${reserveHref}?branch=${selectedBranch.slug}`}
          className="text-center text-xs font-medium text-white/85 underline-offset-4 hover:text-white hover:underline"
        >
          Need waitlist or manage an existing booking?
        </Link>
      </div>
    </form>
  );
}
