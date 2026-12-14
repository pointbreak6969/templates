"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatTimeInZone, getMainBranch } from "@/shared/umarella-helpers";
import type {
  UmarellaAvailabilityResponse,
  UmarellaRestaurant,
} from "@/shared/umarella-types";
import { Template5SectionHeading } from "./Template5SectionHeading";

interface Template5QuickBookStripProps {
  eyebrow: string;
  title: string;
  backgroundImageUrl: string;
  reserveHref: string;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse | null;
}

export function Template5QuickBookStrip({
  eyebrow,
  title,
  backgroundImageUrl,
  reserveHref,
  restaurant,
  initialAvailability,
}: Template5QuickBookStripProps) {
  const router = useRouter();
  const bookableBranches = useMemo(
    () => restaurant.branches.filter((b) => b.onWebsite && b.booking.enabled),
    [restaurant.branches]
  );
  const mainBranch = bookableBranches[0] ?? getMainBranch(restaurant);
  const minParty = mainBranch.booking.minPartySize ?? 1;
  const maxParty = mainBranch.booking.maxPartySize ?? 10;

  const availableSlots = useMemo(
    () => (initialAvailability?.slots ?? []).filter((slot) => slot.available),
    [initialAvailability]
  );

  const [partySize, setPartySize] = useState(
    String(
      Math.min(
        Math.max(initialAvailability?.partySize ?? 2, minParty),
        maxParty
      )
    )
  );
  const [date, setDate] = useState(initialAvailability?.date ?? "2026-12-18");
  const [selectedStart, setSelectedStart] = useState(
    availableSlots[0]?.startsAt ?? ""
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    params.set("partySize", partySize);
    if (date) params.set("date", date);
    if (selectedStart) params.set("startsAt", selectedStart);
    params.set("branch", mainBranch.slug);
    router.push(`${reserveHref}?${params.toString()}`);
  };

  return (
    <section
      aria-label={title}
      className="relative isolate w-full overflow-hidden bg-[#16161a] px-6 py-24 sm:px-10 lg:px-12 lg:py-28"
    >
      {backgroundImageUrl && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={backgroundImageUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 size-full object-cover"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-black/55"
      />

      <div className="mx-auto w-full max-w-7xl">
        <Template5SectionHeading
          eyebrow={eyebrow}
          title={title}
          align="center"
          tone="light"
          className="mb-10"
        />

        <form
          onSubmit={handleSubmit}
          className="t5-booking-card mx-auto grid w-full max-w-5xl grid-cols-1 gap-4 rounded-[10px] bg-white p-6 sm:grid-cols-2 sm:p-10 lg:grid-cols-4 lg:gap-5 lg:px-14 lg:py-12"
        >
          <div className="relative flex items-center">
            <Users
              aria-hidden="true"
              className="pointer-events-none absolute left-4 z-10 size-5 text-[#9d9d9d]"
            />
            <Select value={partySize} onValueChange={setPartySize}>
              <SelectTrigger
                aria-label="Guests"
                className="h-16 w-full rounded-[5px] border-0 bg-[#f9f9f9] pl-12 pr-4 text-sm text-[#666666] shadow-none"
              >
                <SelectValue placeholder="Person" />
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

          <div className="relative flex items-center">
            <Calendar
              aria-hidden="true"
              className="pointer-events-none absolute left-4 z-10 size-5 text-[#9d9d9d]"
            />
            <Input
              type="date"
              aria-label="Reservation date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="h-16 w-full rounded-[5px] border-0 bg-[#f9f9f9] pl-12 pr-4 text-sm text-[#666666] shadow-none"
            />
          </div>

          <div className="relative flex items-center">
            <Clock
              aria-hidden="true"
              className="pointer-events-none absolute left-4 z-10 size-5 text-[#9d9d9d]"
            />
            <Select value={selectedStart} onValueChange={setSelectedStart}>
              <SelectTrigger
                aria-label="Preferred time"
                className="h-16 w-full rounded-[5px] border-0 bg-[#f9f9f9] pl-12 pr-4 text-sm text-[#666666] shadow-none"
              >
                <SelectValue placeholder="Time" />
              </SelectTrigger>
              <SelectContent>
                {availableSlots.length > 0 ? (
                  availableSlots.map((slot) => (
                    <SelectItem key={slot.startsAt} value={slot.startsAt}>
                      {formatTimeInZone(slot.startsAt, mainBranch.timezone)}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="evening">Evening seating</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            className="h-16 w-full rounded-[6px] border-0 bg-[#ff5600] text-base font-medium tracking-wide text-white shadow-none transition-colors hover:bg-[#e74d00]"
          >
            Book Now
          </Button>
        </form>
      </div>
    </section>
  );
}
