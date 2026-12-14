import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  buildTemplatePreviewHref,
  type RestaurantShowcaseData,
  type ShowcaseImage,
} from "./restaurant-showcase";
import {
  showcaseTheme4FontClassName,
  showcaseTheme4FontFamily,
  showcaseTheme4ScriptFamily,
} from "./fonts";
import { imageAt, Stars } from "./ShowcaseAtoms";
import { SHOWCASE_THEMES } from "./theme-data";

export function Theme4Preview({ data }: { data: RestaurantShowcaseData }) {
  const theme = SHOWCASE_THEMES[3];
  const strip = [
    imageAt(data.images, 3, `${data.name} dining`),
    imageAt(data.images, 4, `${data.name} kitchen`),
    imageAt(data.images, 5, `${data.name} atmosphere`),
  ].filter((image): image is ShowcaseImage => Boolean(image));
  const review = data.reviews[3] ?? data.reviews[0];
  const previewHref = buildTemplatePreviewHref(theme.key, data);
  const fullAddress = data.address
    ? [
        data.address.line1,
        data.address.city,
        data.address.postalCode,
        data.address.countryCode,
      ]
        .filter(Boolean)
        .join(", ")
    : null;

  return (
    <section
      id={theme.id}
      aria-labelledby={`${theme.id}-title`}
      style={{ fontFamily: `${showcaseTheme4FontFamily}, sans-serif` }}
      className={cn(
        "showcase-anchor bg-white text-[#1a1a1a]",
        showcaseTheme4FontClassName
      )}
    >
      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5e5] pb-5">
          <div className="flex items-baseline gap-3">
            <span className="text-xs font-medium tabular-nums tracking-[0.2em] text-[#6f6f6f]">
              {theme.index}
            </span>
            <span className="text-sm font-bold tracking-[0.24em] text-[#1a1a1a] uppercase">
              {theme.name}
            </span>
          </div>
          <span className="text-xs font-medium tracking-[0.14em] text-[#6f6f6f] uppercase">
            {data.typeLabel}
          </span>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          <div className="relative overflow-hidden bg-[#c82028] p-7 text-white sm:p-10 lg:col-span-8">
            <p
              style={{ fontFamily: showcaseTheme4ScriptFamily }}
              className="text-3xl leading-none text-white/90 sm:text-4xl"
            >
              {data.typeLabel}
            </p>
            <h2
              id={`${theme.id}-title`}
              className="mt-3 text-4xl leading-[0.9] font-black tracking-[-0.045em] uppercase sm:text-6xl lg:text-7xl"
            >
              {data.name}
            </h2>
            {data.shortDescription && (
              <p className="mt-6 max-w-md text-sm leading-relaxed text-white/90 sm:text-base">
                {data.shortDescription}
              </p>
            )}
            {data.cuisines.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium tracking-[0.16em] text-white/90 uppercase">
                {data.cuisines.map((cuisine, index) => (
                  <span key={cuisine} className="inline-flex items-center gap-2">
                    {cuisine}
                    {index < data.cuisines.length - 1 && (
                      <span aria-hidden="true" className="text-white/35">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col border border-[#e5e5e5] border-t-4 border-t-[#e52b34] bg-[#fafafa] p-6 lg:col-span-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium tracking-[0.18em] text-[#6f6f6f] uppercase">
                  {data.rating !== null ? "Guest rating" : "Price tier"}
                </p>
                <p className="mt-1 text-4xl leading-none font-black">
                  {data.rating !== null
                    ? data.rating.toFixed(1)
                    : data.priceRangeLabel}
                </p>
              </div>
              {data.rating !== null && (
                <Stars rating={data.rating} className="mt-1 text-[#e52b34]" />
              )}
            </div>

            <div className="mt-5 space-y-2.5 border-t border-[#e5e5e5] pt-5 text-sm">
              <p className="flex items-start gap-2.5">
                <Clock
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-[#6f6f6f]"
                  strokeWidth={1.5}
                />
                <span>{data.hoursSummary}</span>
              </p>
              {data.address && (
                <p className="flex items-start gap-2.5 text-[#666]">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-[#6f6f6f]"
                    strokeWidth={1.5}
                  />
                  {[data.address.line1, data.address.city]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              )}
              {data.phone && (
                <a
                  href={`tel:${data.phone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-2.5 font-medium text-[#1a1a1a] hover:text-[#c82028]"
                >
                  <Phone
                    aria-hidden="true"
                    className="size-4 shrink-0 text-[#6f6f6f]"
                    strokeWidth={1.5}
                  />
                  {data.phone}
                </a>
              )}
            </div>

            <Button
              asChild
              className="mt-6 h-10 w-full rounded-none bg-[#c82028] px-5 text-sm font-medium text-white hover:bg-[#b81d25]"
            >
              <Link href={previewHref} className="inline-flex items-center justify-center gap-2">
                Preview {theme.name}
                <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={2} />
              </Link>
            </Button>
          </div>
        </div>

        {strip.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            {strip.map((image, idx) => (
              <div
                key={`${image.src}-${idx}`}
                className="group relative overflow-hidden bg-[#f0f0f0]"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={600}
                  height={450}
                  sizes="(max-width: 1024px) 33vw, 400px"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </div>
            ))}
          </div>
        )}

        <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-[#e5e5e5] py-6 sm:grid-cols-4">
          <Stat
            label="Rating"
            value={data.rating !== null ? `${data.rating.toFixed(1)} / 5` : "—"}
          />
          <Stat
            label="Booking"
            value={data.booking?.enabled ? "Online" : "Walk-in"}
          />
          <Stat
            label="Kitchens"
            value={`${data.cuisines.length} cuisines`}
          />
          <Stat label="Price" value={data.priceRangeLabel} />
        </dl>

        {review && (
          <div className="mt-14 grid gap-8 lg:grid-cols-12 lg:items-end">
            <blockquote className="lg:col-span-8">
              <p className="text-2xl leading-snug font-light text-[#1a1a1a] sm:text-3xl">
                &ldquo;{review.text}&rdquo;
              </p>
              <footer className="mt-4 flex items-center gap-3 text-sm text-[#666]">
                <Stars rating={review.rating} className="text-[#e52b34]" />
                <span className="font-medium text-[#1a1a1a]">{review.author}</span>
                <span aria-hidden="true">&middot;</span>
                <span>{review.source}</span>
              </footer>
            </blockquote>
            <div className="lg:col-span-4 lg:text-right">
              <p
                style={{ fontFamily: showcaseTheme4ScriptFamily }}
                className="text-3xl text-[#e52b34]"
              >
                {data.name}
              </p>
              <p className="mt-2 text-sm text-[#666]">{data.hoursSummary}</p>
            </div>
          </div>
        )}

        {(fullAddress || data.socials.length > 0) && (
          <div className="mt-14 flex flex-col gap-5 bg-[#1a1a1a] px-6 py-8 text-white sm:px-10 lg:flex-row lg:items-center lg:justify-between">
            {fullAddress ? (
              <p className="text-sm text-white/65">{fullAddress}</p>
            ) : (
              <p className="text-sm text-white/65">{data.name}</p>
            )}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              {data.socials.map((social) => (
                <a
                  key={social.href}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-white/75 transition-colors hover:text-white"
                >
                  <ExternalLink
                    aria-hidden="true"
                    className="size-3.5"
                    strokeWidth={1.75}
                  />
                  {social.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-medium tracking-[0.18em] text-[#6f6f6f] uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-lg font-bold text-[#1a1a1a]">{value}</dd>
    </div>
  );
}
