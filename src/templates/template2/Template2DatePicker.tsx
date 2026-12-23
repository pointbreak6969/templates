"use client";

import { useMemo, useState } from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

function parseIsoDate(value: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return undefined;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined;
  }
  return date;
}

function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

interface Template2DatePickerProps {
  id: string;
  value: string;
  onChange: (isoDate: string) => void;
  disabled?: boolean;
  disablePast?: boolean;
  placeholder?: string;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
  className?: string;
}

/**
 * Editorial date picker composed strictly from shadcn/ui Popover + Calendar.
 */
export function Template2DatePicker({
  id,
  value,
  onChange,
  disabled = false,
  disablePast = true,
  placeholder = "Choose a date",
  ariaInvalid,
  ariaDescribedBy,
  className,
}: Template2DatePickerProps) {
  const [open, setOpen] = useState(false);

  const selectedDate = useMemo(() => parseIsoDate(value), [value]);

  const startOfToday = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          className={cn(
            "t2-btn-outline min-h-10 w-full justify-start gap-2 rounded-[8px] px-3 py-2 text-left text-[15px] font-normal tabular-nums shadow-none",
            !selectedDate && "text-[var(--t2-ink-secondary)]",
            ariaInvalid && "border-[var(--t2-negative)]/60",
            className
          )}
        >
          <CalendarIcon className="size-4 shrink-0 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
          <span className="truncate">
            {selectedDate ? formatDisplayDate(selectedDate) : placeholder}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={6}
        className="t2-popover template2-portal w-auto rounded-[14px] border border-[var(--t2-border)] bg-[var(--t2-surface)] p-2 text-[var(--t2-ink)] ring-0"
      >
        <Calendar
          mode="single"
          selected={selectedDate}
          defaultMonth={selectedDate ?? startOfToday}
          disabled={disablePast ? { before: startOfToday } : undefined}
          onSelect={(nextDate) => {
            if (!nextDate) return;
            onChange(formatIsoDate(nextDate));
            setOpen(false);
          }}
          className="bg-transparent [--cell-radius:8px] [--cell-size:2.25rem]"
          classNames={{
            weekday:
              "flex-1 text-[0.78rem] font-medium text-[var(--t2-ink-secondary)] select-none",
            caption_label:
              "template2-display text-base font-medium text-[var(--t2-ink)] select-none",
            today:
              "rounded-[8px] bg-[var(--t2-raised)] font-medium text-[var(--t2-ink)] data-[selected=true]:bg-[var(--t2-primary)] data-[selected=true]:text-[var(--t2-primary-fg)]",
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
