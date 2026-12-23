"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Template2ServiceHoursInfo } from "./data";

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface LiveStatus {
  isOpen: boolean;
  label: string;
  detail: string;
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function getBranchLocalNow(timezone: string): { weekday: number; minutes: number } {
  const now = new Date();
  const safeZone = timezone || "UTC";
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: safeZone,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);

    const wdText = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
    const weekday = Math.max(0, WEEKDAY_SHORT.indexOf(wdText));
    const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
    const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
    return { weekday, minutes: hour * 60 + minute };
  } catch {
    return {
      weekday: now.getDay(),
      minutes: now.getHours() * 60 + now.getMinutes(),
    };
  }
}

function computeLiveStatus(info: Template2ServiceHoursInfo): LiveStatus | null {
  if (!info.days.length) return null;
  const { weekday, minutes } = getBranchLocalNow(info.timezone);
  const today = info.days.find((d) => d.weekday === weekday);

  if (today && today.shifts.length > 0) {
    for (const shift of today.shifts) {
      const openMin = parseMinutes(shift.opens);
      const closeMin = parseMinutes(shift.closes);
      const wrapsMidnight = closeMin <= openMin;
      const inShift = wrapsMidnight
        ? minutes >= openMin || minutes < closeMin
        : minutes >= openMin && minutes < closeMin;
      if (inShift) {
        return {
          isOpen: true,
          label: "Open now",
          detail: `Until ${shift.closes}`,
        };
      }
    }

    const nextToday = today.shifts.find((s) => parseMinutes(s.opens) > minutes);
    if (nextToday) {
      return {
        isOpen: false,
        label: "Closed now",
        detail: `Opens today ${nextToday.opens}`,
      };
    }
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const candidateDay = (weekday + offset) % 7;
    const entry = info.days.find((d) => d.weekday === candidateDay);
    if (entry && entry.shifts.length > 0) {
      const dayLabel = offset === 1 ? "tomorrow" : WEEKDAY_SHORT[candidateDay];
      return {
        isOpen: false,
        label: "Closed now",
        detail: `Opens ${dayLabel} ${entry.shifts[0].opens}`,
      };
    }
  }

  return null;
}

interface Template2ServiceStatusProps {
  brandName: string;
  hours: Template2ServiceHoursInfo;
  contactHref?: string | null;
}

/**
 * Quiet caption strip below the hero photo showing restaurant ownership + live service hours.
 */
export function Template2ServiceStatus({
  brandName,
  hours,
  contactHref,
}: Template2ServiceStatusProps) {
  const [live, setLive] = useState<LiveStatus | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setLive(computeLiveStatus(hours));
    });
    const timer = window.setInterval(() => {
      setLive(computeLiveStatus(hours));
    }, 60_000);
    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(timer);
    };
  }, [hours]);

  if (!live && !hours.fallbackSchedule) return null;

  return (
    <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--t2-ink-secondary)]">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-medium text-[var(--t2-ink)]">{brandName}</span>
        <span aria-hidden="true" className="text-[var(--t2-border-strong)]">
          /
        </span>
        <span className="inline-flex items-center gap-2 tabular-nums">
          {live && (
            <span
              aria-hidden="true"
              className={
                live.isOpen
                  ? "size-1.5 shrink-0 rounded-full bg-[var(--t2-positive)]"
                  : "size-1.5 shrink-0 rounded-full bg-[var(--t2-accent)]"
              }
            />
          )}
          <span className="text-[var(--t2-ink)]">
            {live ? live.label : "Hours"}
          </span>
          <span aria-hidden="true" className="text-[var(--t2-border-strong)]">
            ·
          </span>
          <span>{live ? live.detail : hours.fallbackSchedule}</span>
        </span>
      </div>

      {contactHref && (
        <Link
          href={contactHref}
          className="t2-press group inline-flex items-center gap-1 rounded-[4px] font-medium text-[var(--t2-ink)] hover:text-[var(--t2-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
        >
          <span>Directions & hours</span>
          <ArrowUpRight className="size-3.5 stroke-[1.5] transition-transform duration-150 ease-[var(--t2-ease)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      )}
    </figcaption>
  );
}
