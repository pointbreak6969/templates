import type { CSSProperties } from "react";
import Image from "next/image";
import { MapPin, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RestaurantShowcaseData } from "./restaurant-showcase";
import { SHOWCASE_THEMES } from "./theme-data";

export function ShowcaseIntro({ data }: { data: RestaurantShowcaseData }) {
  return (
    <header className="relative overflow-hidden bg-[#0e0e0f] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.07) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-white/[0.035] blur-3xl"
      />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col px-6 pt-10 pb-14 sm:px-10 sm:pt-14 lg:px-12 lg:pt-16 lg:pb-20">
        <div
          className="showcase-intro-rise flex flex-wrap items-center justify-between gap-4"
          style={{ "--i": 0 } as CSSProperties}
        >
          <div className="flex items-center gap-3">
            {data.logoUrl && (
              <span className="grid size-11 place-items-center overflow-hidden rounded-full bg-white/95">
                <Image
                  src={data.logoUrl}
                  alt={`${data.name} logo`}
                  width={44}
                  height={44}
                  className="size-9 object-contain"
                />
              </span>
            )}
            <div className="leading-tight">
              <p className="text-[11px] font-medium tracking-[0.22em] text-white/50 uppercase">
                Live API preview
              </p>
              <p className="text-sm font-medium text-white/85">{data.name}</p>
            </div>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs text-white/70">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            {data.sourceHost}
          </span>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div
            className="showcase-intro-rise lg:col-span-8"
            style={{ "--i": 1 } as CSSProperties}
          >
            <h1 className="max-w-3xl text-4xl leading-[1.02] font-semibold tracking-[-0.035em] text-balance sm:text-5xl lg:text-6xl">
              {data.name},{" "}
              <span className="text-white/40">four design languages.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/55 sm:text-lg">
              {data.shortDescription ||
                `Live data for ${data.name} from ${data.sourceHost}, rendered through four distinct template themes.`}
            </p>
          </div>

          <div
            className="showcase-intro-rise flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/60 lg:col-span-4 lg:justify-end"
            style={{ "--i": 2 } as CSSProperties}
          >
            {data.rating !== null && (
              <span className="inline-flex items-center gap-2 text-white">
                <Star
                  aria-hidden="true"
                  className="size-4 fill-[#f5b942] text-[#f5b942]"
                  strokeWidth={1.5}
                />
                {data.rating.toFixed(1)}
                {data.reviewCount !== null && (
                  <span className="text-white/50">
                    ({new Intl.NumberFormat("en-US").format(data.reviewCount)}{" "}
                    reviews)
                  </span>
                )}
              </span>
            )}
            {data.address?.city && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin aria-hidden="true" className="size-4" strokeWidth={1.5} />
                {data.address.city}
              </span>
            )}
          </div>
        </div>

        <nav
          aria-label="Theme previews"
          className="showcase-intro-rise mt-10 flex flex-wrap gap-2"
          style={{ "--i": 3 } as CSSProperties}
        >
          {SHOWCASE_THEMES.map((theme) => (
            <a
              key={theme.id}
              href={`#${theme.id}`}
              className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 text-sm text-white/70 transition-colors duration-200 hover:border-white/40 hover:bg-white hover:text-[#0e0e0f] focus-visible:border-white/60 focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none"
            >
              <span className="text-[11px] font-medium tracking-[0.16em] text-white/50 group-hover:text-[#0e0e0f]/45">
                {theme.index}
              </span>
              {theme.name}
            </a>
          ))}
        </nav>

        <dl
          className="showcase-intro-rise mt-12 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/10 pt-6 text-sm sm:grid-cols-4"
          style={{ "--i": 4 } as CSSProperties}
        >
          <Fact label="Style" value={data.typeLabel} />
          <Fact label="Price" value={data.priceRangeLabel} />
          <Fact label="Hours" value={data.hoursSummary} />
          <Fact
            label="Kitchen"
            value={
              data.cuisines.length > 0
                ? data.cuisines.slice(0, 2).join(" · ")
                : data.typeLabel
            }
          />
        </dl>
      </div>
    </header>
  );
}

function Fact({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-[11px] font-medium tracking-[0.18em] text-white/50 uppercase">
        {label}
      </dt>
      <dd className="mt-1 truncate text-white/75">{value}</dd>
    </div>
  );
}
