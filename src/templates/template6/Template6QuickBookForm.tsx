"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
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

interface Template6QuickBookFormProps {
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse;
  reserveHref: string;
}

export function Template6QuickBookForm({
  restaurant,
  initialAvailability,
  reserveHref,
}: Template6QuickBookFormProps) {
  const bookableBranches = useMemo(
    () => restaurant.branches.filter((b) => b.onWebsite && b.booking.enabled),
    [restaurant.branches]
  );
  const mainBranch = bookableBranches[0] ?? getMainBranch(restaurant);
  const availableSlots = useMemo(
    () => initialAvailability.slots.filter((slot) => slot.available),
    [initialAvailability.slots]
  );

  const minParty = mainBranch.booking.minPartySize ?? 1;
  const maxParty = mainBranch.booking.maxPartySize ?? 12;

  const [date, setDate] = useState(initialAvailability.date);
  const [selectedStart, setSelectedStart] = useState(
    availableSlots[0]?.startsAt ?? ""
  );
  const [partySize, setPartySize] = useState(
    String(
      Math.min(Math.max(initialAvailability.partySize, minParty), maxParty)
    )
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<UmarellaBookingResponse | null>(
    null
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedStart) {
      setError("Please select an available time slot.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const result = await umarella<UmarellaBookingResponse>(
        `/v1/public/restaurants/${encodeURIComponent(restaurant.slug)}/reservations`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            branchId: mainBranch.id,
            startsAt: selectedStart,
            partySize: Number(partySize),
            customer: {
              name: name.trim(),
              phone: phone.trim(),
              email: email.trim(),
            },
          }),
        }
      );
      setConfirmed(result);
    } catch (err) {
      const apiErr = err as Partial<UmarellaApiError>;
      setError(apiErr?.message ?? "Unable to complete booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <div className="rounded-[10px] border-2 border-[#d9d9d9] bg-white p-8 text-center">
        <CheckCircle2 className="mx-auto mb-3 size-10 text-[#ec1d25]" />
        <h3 className="t6-display text-xl font-bold tracking-wider text-[#222222] uppercase">
          Table Confirmed
        </h3>
        <p className="mt-2 text-sm text-[#666666]">
          Reference:{" "}
          <strong className="font-mono text-[#222222]">
            {confirmed.reference}
          </strong>
        </p>
        <p className="mt-1 text-sm text-[#666666]">
          {formatDateInZone(confirmed.startsAt, mainBranch.timezone)} at{" "}
          {formatTimeInZone(confirmed.startsAt, mainBranch.timezone)} for{" "}
          {confirmed.partySize} guests.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            onClick={() => setConfirmed(null)}
            className="h-10 rounded-[10px] bg-[#111111] px-6 text-xs tracking-widest text-white uppercase hover:bg-[#ec1d25]"
          >
            Book Another
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-10 rounded-[10px] border-[#d9d9d9] px-6 text-xs tracking-widest text-[#222222] uppercase"
          >
            <Link href={reserveHref}>Manage Booking</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="t6-qb-date" className="text-sm font-normal text-[#555555]">
            Date
          </Label>
          <Input
            id="t6-qb-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-12 rounded-[10px] border-2 border-[#d9d9d9] bg-white px-4 text-sm text-[#666666]"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="t6-qb-name" className="text-sm font-normal text-[#555555]">
            Name
          </Label>
          <Input
            id="t6-qb-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            className="h-12 rounded-[10px] border-2 border-[#d9d9d9] bg-white px-4 text-sm text-[#666666]"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-normal text-[#555555]">Time</Label>
          <Select value={selectedStart} onValueChange={setSelectedStart}>
            <SelectTrigger className="h-12 w-full rounded-[10px] border-2 border-[#d9d9d9] bg-white px-4 text-sm text-[#666666]">
              <SelectValue placeholder="Time" />
            </SelectTrigger>
            <SelectContent>
              {availableSlots.map((slot) => (
                <SelectItem key={slot.startsAt} value={slot.startsAt}>
                  {formatTimeInZone(slot.startsAt, mainBranch.timezone)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="t6-qb-phone" className="text-sm font-normal text-[#555555]">
            Phone
          </Label>
          <Input
            id="t6-qb-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone"
            className="h-12 rounded-[10px] border-2 border-[#d9d9d9] bg-white px-4 text-sm text-[#666666]"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-normal text-[#555555]">People</Label>
          <Select value={partySize} onValueChange={setPartySize}>
            <SelectTrigger className="h-12 w-full rounded-[10px] border-2 border-[#d9d9d9] bg-white px-4 text-sm text-[#666666]">
              <SelectValue placeholder="People" />
            </SelectTrigger>
            <SelectContent>
              {Array.from(
                { length: maxParty - minParty + 1 },
                (_, idx) => minParty + idx
              ).map((count) => (
                <SelectItem key={count} value={String(count)}>
                  {count} {count === 1 ? "person" : "people"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="t6-qb-email" className="text-sm font-normal text-[#555555]">
            Email
          </Label>
          <Input
            id="t6-qb-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="h-12 rounded-[10px] border-2 border-[#d9d9d9] bg-white px-4 text-sm text-[#666666]"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-center text-sm text-[#ec1d25]">
          {error}
        </p>
      )}

      <div className="flex justify-center pt-2">
        <Button
          type="submit"
          disabled={submitting}
          className="h-11 rounded-[10px] bg-[#111111] px-10 text-xs font-normal tracking-widest text-white uppercase shadow-none transition-colors hover:bg-[#ec1d25]"
        >
          {submitting ? "Booking..." : "Book Table"}
        </Button>
      </div>
    </form>
  );
}
