"use client";

import { useState, type FormEvent } from "react";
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
import type { Template7BranchSummary } from "./data";

interface Template7BookFormProps {
  branches: Template7BranchSummary[];
  restaurantName: string;
}

const EVENT_TYPES = [
  "Wedding",
  "Corporate Event",
  "Cocktail Reception",
  "Private Party",
  "Buffet Catering",
];

const GUEST_RANGES = [
  "100-200",
  "200-400",
  "400-600",
  "600-800",
  "800-1000",
  "1000+",
];

/** CaterServ's "Book Us" inquiry form, kept as a local confirmation flow. */
export function Template7BookForm({
  branches,
  restaurantName,
}: Template7BookFormProps) {
  const [branchSlug, setBranchSlug] = useState(branches[0]?.slug ?? "");
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [guests, setGuests] = useState(GUEST_RANGES[0]);
  const [date, setDate] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center rounded-lg bg-white px-8 py-14 text-center">
        <CheckCircle2 className="mb-4 size-12 text-[#d4a762]" />
        <h3 className="t7-script text-3xl text-[#050709]">Request Received</h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#7d7468]">
          Thank you. {restaurantName} will confirm availability for your{" "}
          {eventType.toLowerCase()} on {date || "your preferred date"}.
        </p>
        <Button
          type="button"
          onClick={() => setSubmitted(false)}
          className="t7-btn mt-7 h-11 px-7 text-xs tracking-wider uppercase shadow-none"
        >
          Send Another
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-[#050709] uppercase">
          Select Location
        </Label>
        <Select value={branchSlug} onValueChange={setBranchSlug}>
          <SelectTrigger className="h-12 w-full rounded-md border-[#d4a762] bg-white text-sm">
            <SelectValue placeholder="Select location" />
          </SelectTrigger>
          <SelectContent>
            {branches.map((branch) => (
              <SelectItem key={branch.slug} value={branch.slug}>
                {branch.name} — {branch.city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-[#050709] uppercase">
          Event Type
        </Label>
        <Select value={eventType} onValueChange={setEventType}>
          <SelectTrigger className="h-12 w-full rounded-md border-[#d4a762] bg-white text-sm">
            <SelectValue placeholder="Event type" />
          </SelectTrigger>
          <SelectContent>
            {EVENT_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-[#050709] uppercase">
          No. Of Guests
        </Label>
        <Select value={guests} onValueChange={setGuests}>
          <SelectTrigger className="h-12 w-full rounded-md border-[#d4a762] bg-white text-sm">
            <SelectValue placeholder="Guests" />
          </SelectTrigger>
          <SelectContent>
            {GUEST_RANGES.map((range) => (
              <SelectItem key={range} value={range}>
                {range}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="t7-book-date"
          className="text-xs font-semibold text-[#050709] uppercase"
        >
          Select Date
        </Label>
        <Input
          id="t7-book-date"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="h-12 rounded-md border-[#d4a762] bg-white text-sm"
        />
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="t7-book-phone"
          className="text-xs font-semibold text-[#050709] uppercase"
        >
          Contact No.
        </Label>
        <Input
          id="t7-book-phone"
          type="tel"
          required
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="Your contact number"
          className="h-12 rounded-md border-[#d4a762] bg-white text-sm"
        />
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="t7-book-email"
          className="text-xs font-semibold text-[#050709] uppercase"
        >
          Email
        </Label>
        <Input
          id="t7-book-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Enter your email"
          className="h-12 rounded-md border-[#d4a762] bg-white text-sm"
        />
      </div>

      <div className="sm:col-span-3 flex justify-center pt-2">
        <Button
          type="submit"
          className="t7-btn h-12 px-10 text-sm shadow-none"
        >
          Submit Now
        </Button>
      </div>
    </form>
  );
}
