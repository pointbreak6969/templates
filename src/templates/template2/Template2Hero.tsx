import Link from "next/link";
import { Calendar, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Template2HomeData } from "./data";
import { Template2HeroCollage } from "./Template2HeroCollage";
import { Template2ServiceStatus } from "./Template2ServiceStatus";

interface Template2HeroProps {
  data: Template2HomeData;
}

export function Template2Hero({ data }: Template2HeroProps) {
  return (
    <section
      aria-label="Hero"
      className="mx-auto w-full max-w-7xl px-6 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24 lg:px-12 lg:pt-16 lg:pb-28"
    >
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left copy & actions */}
        <div
          data-t2-hero-copy
          className="flex flex-col items-start lg:col-span-5"
        >
          <p
            data-t2-hero-item
            className="text-sm font-medium tracking-[0.01em] text-[var(--t2-ink-secondary)] tabular-nums"
          >
            {data.eyebrow}
          </p>

          <h1
            data-t2-hero-item
            className="template2-display mt-3 max-w-lg text-[clamp(2.75rem,5.2vw,4.375rem)] leading-[1.08] font-normal tracking-[-0.025em] text-[var(--t2-ink)]"
          >
            {data.headline}
          </h1>

          <p
            data-t2-hero-item
            className="mt-5 max-w-md text-[clamp(1.0625rem,1.6vw,1.25rem)] leading-[1.55] font-normal text-[var(--t2-ink-secondary)]"
          >
            {data.subtitle}
          </p>

          <div
            data-t2-hero-item
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            {data.primaryCta && (
              <Button
                asChild
                className="t2-btn-primary min-h-12 rounded-[8px] border-0 px-6 py-2.5 text-[15px] font-medium shadow-none"
              >
                <Link
                  href={data.primaryCta.href}
                  className="inline-flex items-center gap-2"
                >
                  <UtensilsCrossed className="size-4 stroke-[1.5]" />
                  <span>{data.primaryCta.label}</span>
                </Link>
              </Button>
            )}

            {data.chrome.reserveHref && (
              <Button
                asChild
                variant="outline"
                className="t2-btn-outline min-h-12 rounded-[8px] px-6 py-2.5 text-[15px] font-medium shadow-none"
              >
                <Link
                  href={data.chrome.reserveHref}
                  className="inline-flex items-center gap-2"
                >
                  <Calendar className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
                  <span>{data.chrome.reserveLabel}</span>
                </Link>
              </Button>
            )}
          </div>

          {data.serviceHours && (
            <Template2ServiceStatus
              hours={data.serviceHours}
              contactHref={data.chrome.contactHref}
            />
          )}
        </div>

        {/* Right framed dining-room scene + live menu preview */}
        <div className="lg:col-span-7">
          <Template2HeroCollage
            heroImage={data.heroImage}
            dishes={data.dishes}
            menuHref={data.chrome.menuHref}
            reserveHref={data.chrome.reserveHref}
            reserveLabel={data.chrome.reserveLabel}
            previewHeading={data.previewHeading}
          />
        </div>
      </div>
    </section>
  );
}
