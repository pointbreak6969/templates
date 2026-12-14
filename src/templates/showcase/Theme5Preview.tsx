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
  showcaseTheme5BodyFamily,
  showcaseTheme5FontClassName,
  showcaseTheme5HeadingFamily,
} from "./fonts";
import { imageAt, Stars } from "./ShowcaseAtoms";
import { SHOWCASE_THEMES } from "./theme-data";

export function Theme5Preview({ data }: { data: RestaurantShowcaseData }) {
  const theme = SHOWCASE_THEMES[4];
  const mosaic = [
    imageAt(data.images, 0, `${data.name} signature dish`),
    imageAt(data.images, 1, `${data.name} dining`),
    imageAt(data.images, 2, `${data.name} interior`),
    imageAt(data.images, 3, `${data.name} kitchen`),
  ].filter((image): image is ShowcaseImage => Boolean(image));
  const review = data.reviews[0];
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
      style={{ fontFamily: `${showcaseTheme5BodyFamily}, sans-serif` }}
      className={cn(
        "showcase-anchor bg-[#f7f7fd] text-[#212025]",
        showcaseTheme5FontClassName
      )}
    >
      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#212025]/10 pb-5">
          <div className="flex items-baseline gap-3">
            <span className="text-xs font-medium tabular-nums tracking-[0.2em] text-[#7e7e7e]">
              {theme.index}
            </span>
            <span
              style={{ fontFamily: showcaseTheme5HeadingFamily }}
              className="text-sm font-bold tracking-[0.2em] text-[#ff5600] uppercase"
            >
              {theme.name}
            </span>
          </div>
          <span className="text-xs font-medium tracking-[0.14em] text-[#7e7e7e] uppercase">
            {data.typeLabel}
          </span>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          <div className="relative overflow-hidden rounded-[8px] bg-[#16161a] p-8 text-white sm:p-12 lg:col-span-8">
            <p className="text-sm font-medium tracking-wide text-[#ff5600]">
              {data.typeLabel}
            </p>
            <h2
              id={`${theme.id}-title`}
              style={{ fontFamily: showcaseTheme5HeadingFamily }}
              className="mt-4 text-4xl leading-[1.08] font-bold sm:text-6xl"
            >
              {data.name}
            </h2>
            {data.shortDescription && (
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                {data.shortDescription}
              </p>
            )}
            {data.cuisines.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">
                {data.cuisines.map((cuisine) => (
                  <span
                    key={cuisine}
                    className="rounded-[4px] bg-white/10 px-3 py-1 text-xs font-medium text-white/90"
                  >
                    {cuisine}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-[8px] bg-white p-6 shadow-[0_8px_79px_rgba(0,0,0,0.08)] lg:col-span-4">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium tracking-wider text-[#7e7e7e] uppercase">
                    {data.rating !== null ? "Guest Rating" : "Price Tier"}
                  </p>
                  <p
                    style={{ fontFamily: showcaseTheme5HeadingFamily }}
                    className="mt-1 text-4xl font-bold text-[#212025]"
                  >
                    {data.rating !== null
                      ? data.rating.toFixed(1)
                      : data.priceRangeLabel}
                  </p>
                </div>
                {data.rating !== null && (
                  <Stars rating={data.rating} className="mt-1 text-[#ff5600]" />
                )}
              </div>

              <div className="space-y-2.5 border-t border-neutral-200 pt-4 text-sm text-[#5c5c5c]">
                <p className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 size-4 shrink-0 text-[#ff5600]" />
                  <span>{data.hoursSummary}</span>
                </p>
                {data.address && (
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-[#ff5600]" />
                    <span>
                      {[data.address.line1, data.address.city]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </p>
                )}
                {data.phone && (
                  <a
                    href={`tel:${data.phone.replace(/\s+/g, "")}`}
                    className="flex items-center gap-2.5 font-medium text-[#212025] hover:text-[#ff5600]"
                  >
                    <Phone className="size-4 shrink-0 text-[#ff5600]" />
                    <span>{data.phone}</span>
                  </a>
                )}
              </div>
            </div>

            <Button
              asChild
              className="mt-6 h-12 w-full rounded-[6px] bg-[#ff5600] text-sm font-medium text-white hover:bg-[#e74d00]"
            >
              <Link
                href={previewHref}
                className="inline-flex items-center justify-center gap-2"
              >
                Preview {theme.name}
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>

        {mosaic.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {mosaic.map((image, idx) => (
              <div
                key={`${image.src}-${idx}`}
                className="overflow-hidden rounded-[6px] bg-white"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={600}
                  height={450}
                  sizes="(max-width: 1024px) 50vw, 300px"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            ))}
          </div>
        )}

        {(review || fullAddress || data.socials.length > 0) && (
          <div className="mt-10 flex flex-col gap-5 rounded-[8px] bg-[#16161a] px-6 py-7 text-white sm:px-10 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-sm text-white/75">
              {fullAddress ?? data.name}
            </p>
            <div className="flex flex-wrap items-center gap-5 text-sm">
              {data.socials.map((social) => (
                <a
                  key={social.href}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-white/80 hover:text-[#ff5600]"
                >
                  <ExternalLink className="size-3.5" />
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
