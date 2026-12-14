import Image from "next/image";
import { ArrowUpRight, Clock, MapPin, Star, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  buildTemplatePreviewHref,
  type RestaurantShowcaseData,
} from "./restaurant-showcase";
import {
  showcaseTheme2DisplayFamily,
  showcaseTheme2FontClassName,
} from "./fonts";
import { imageAt, Stars } from "./ShowcaseAtoms";
import { SHOWCASE_THEMES } from "./theme-data";

export function Theme2Preview({ data }: { data: RestaurantShowcaseData }) {
  const theme = SHOWCASE_THEMES[1];
  const hero = imageAt(data.images, 1, `${data.name} table setting`);
  const review = data.reviews[1] ?? data.reviews[0];
  const previewHref = buildTemplatePreviewHref(theme.key, data);
  const eyebrow = [data.address?.city, data.typeLabel]
    .filter(Boolean)
    .join(" · ");
  const addressText = data.address
    ? [data.address.line1, data.address.city, data.address.postalCode]
        .filter(Boolean)
        .join(", ")
    : null;
  const highlights =
    data.facilities.length > 0 ? data.facilities.slice(0, 4) : data.dietaryOptions.slice(0, 4);

  return (
    <section
      id={theme.id}
      aria-labelledby={`${theme.id}-title`}
      className={cn(
        "showcase-anchor relative overflow-hidden bg-[#F7F0ED] text-[#30262D]",
        showcaseTheme2FontClassName
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -right-40 hidden h-[560px] w-[760px] -rotate-12 rounded-[80px] bg-[#EFE4DF] lg:block"
      />
      <div className="relative mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#30262D]/10 pb-5">
          <div className="flex items-baseline gap-3">
            <span className="text-xs tabular-nums tracking-[0.2em] text-[#79576D]">
              {theme.index}
            </span>
            <span className="text-sm font-medium tracking-[0.24em] text-[#79576D] uppercase">
              {theme.name}
            </span>
          </div>
          <span className="text-xs font-medium tracking-[0.14em] text-[#79576D] uppercase">
            {data.priceRangeLabel}
          </span>
        </div>

        <div className="mt-14 grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            {eyebrow && (
              <p className="text-sm font-medium text-[#79576D]">{eyebrow}</p>
            )}
            <h2
              id={`${theme.id}-title`}
              style={{ fontFamily: showcaseTheme2DisplayFamily }}
              className="mt-3 max-w-xl text-5xl leading-[1.05] tracking-[-0.02em] text-[#30262D] sm:text-6xl"
            >
              {data.name}
            </h2>
            {(data.descriptionParagraphs[1] ?? data.shortDescription) && (
              <p className="mt-5 max-w-lg text-base leading-[1.65] text-[#79576D] sm:text-lg">
                {data.descriptionParagraphs[1] ?? data.shortDescription}
              </p>
            )}

            {data.cuisines.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {data.cuisines.map((cuisine) => (
                  <Badge
                    key={cuisine}
                    variant="outline"
                    className="h-7 rounded-full border-[#30262D]/12 bg-[#FCF9F7] px-3 text-xs font-medium text-[#513449]"
                  >
                    {cuisine}
                  </Badge>
                ))}
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-[#79576D]">
              {data.rating !== null && (
                <span className="inline-flex items-center gap-2">
                  <Stars rating={data.rating} className="text-[#C9A6A8]" />
                  <span className="font-medium text-[#30262D]">
                    {data.rating.toFixed(1)}
                  </span>
                  {data.reviewCount !== null && (
                    <span>
                      {new Intl.NumberFormat("en-US").format(data.reviewCount)}{" "}
                      reviews
                    </span>
                  )}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <UtensilsCrossed aria-hidden="true" className="size-4" strokeWidth={1.5} />
                {data.priceRangeLabel}
              </span>
            </div>

            <Button
              asChild
              className="mt-8 h-10 rounded-[8px] bg-[#513449] px-5 text-sm font-medium text-[#FCF9F7] shadow-none hover:bg-[#79576D]"
            >
              <Link
                href={previewHref}
                className="inline-flex items-center gap-2"
              >
                Preview {theme.name}
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={1.75}
                />
              </Link>
            </Button>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-md">
              <div
                aria-hidden="true"
                className="absolute top-10 -left-5 h-[78%] w-[70%] rotate-3 rounded-[20px] bg-[#C9A6A8]/35"
              />
              {hero && (
                <div className="relative overflow-hidden rounded-[20px] border border-[#30262D]/10 bg-[#EFE4DF]">
                  <Image
                    src={hero.src}
                    alt={hero.alt}
                    width={900}
                    height={1125}
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="aspect-[4/5] w-full object-cover"
                  />
                </div>
              )}
              {data.rating !== null && (
                <div className="absolute -bottom-6 -left-5 w-52 rounded-[16px] border border-[#30262D]/10 bg-[#FCF9F7] p-4 shadow-[0_18px_40px_-24px_rgba(48,38,45,0.5)] sm:-left-8">
                  <div className="flex items-end gap-2">
                    <span
                      style={{ fontFamily: showcaseTheme2DisplayFamily }}
                      className="text-4xl leading-none text-[#30262D]"
                    >
                      {data.rating.toFixed(1)}
                    </span>
                    <Star
                      aria-hidden="true"
                      className="mb-1 size-4 fill-[#C9A6A8] text-[#C9A6A8]"
                      strokeWidth={1.5}
                    />
                  </div>
                  <Stars rating={data.rating} className="mt-2 text-[#C9A6A8]" />
                  <p className="mt-2 text-xs text-[#79576D]">
                    {data.reviewCount !== null
                      ? `${new Intl.NumberFormat("en-US").format(data.reviewCount)} Google reviews`
                      : "Guest rated"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-20 grid gap-4 sm:grid-cols-3">
          <div className="rounded-[14px] border border-[#30262D]/10 bg-[#FCF9F7] p-5">
            <p className="flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#79576D] uppercase">
              <Clock aria-hidden="true" className="size-4" strokeWidth={1.5} />
              Hours
            </p>
            {data.hours.length > 0 ? (
              <dl className="mt-4 space-y-2 text-sm">
                {data.hours.map((entry) => (
                  <div key={entry.label} className="flex justify-between gap-3">
                    <dt className="text-[#79576D]">{entry.label}</dt>
                    <dd className="text-right font-medium text-[#30262D]">
                      {entry.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-4 text-sm text-[#79576D]">{data.hoursSummary}</p>
            )}
          </div>

          <div className="rounded-[14px] border border-[#30262D]/10 bg-[#FCF9F7] p-5">
            <p className="flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#79576D] uppercase">
              <MapPin aria-hidden="true" className="size-4" strokeWidth={1.5} />
              Find us
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#30262D]">
              {addressText ?? "Location details not listed"}
            </p>
            {data.mapsUrl && (
              <a
                href={data.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-[#513449] hover:underline"
              >
                Directions
                <ArrowUpRight aria-hidden="true" className="size-3.5" strokeWidth={2} />
              </a>
            )}
          </div>

          <div className="rounded-[14px] border border-[#30262D]/10 bg-[#FCF9F7] p-5">
            <p className="text-xs font-medium tracking-[0.16em] text-[#79576D] uppercase">
              Good to know
            </p>
            {highlights.length > 0 ? (
              <ul className="mt-4 space-y-2 text-sm text-[#30262D]">
                {highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-[#C9A6A8]"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-[#79576D]">{data.typeLabel}</p>
            )}
          </div>
        </div>

        {review && (
          <figure className="mt-16 grid gap-6 border-t border-[#30262D]/10 pt-10 lg:grid-cols-12 lg:items-center">
            <blockquote
              style={{ fontFamily: showcaseTheme2DisplayFamily }}
              className="line-clamp-3 text-2xl leading-snug text-[#30262D] lg:col-span-8 lg:text-3xl"
            >
              &ldquo;{review.text}&rdquo;
            </blockquote>
            <figcaption className="flex items-center gap-3 text-sm text-[#79576D] lg:col-span-4 lg:justify-end">
              <Stars rating={review.rating} className="text-[#C9A6A8]" />
              <span className="font-medium text-[#30262D]">{review.author}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{review.source}</span>
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
