import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  buildTemplatePreviewHref,
  type RestaurantShowcaseData,
} from "./restaurant-showcase";
import { showcaseTheme1FontClassName, showcaseTheme1FontFamily } from "./fonts";
import { imageAt, Stars, ThemeLink } from "./ShowcaseAtoms";
import { SHOWCASE_THEMES } from "./theme-data";

export function Theme1Preview({ data }: { data: RestaurantShowcaseData }) {
  const theme = SHOWCASE_THEMES[0];
  const hero = imageAt(data.images, 0, `${data.name} dining room`);
  const review = data.reviews[0];
  const previewHref = buildTemplatePreviewHref(theme.key, data);
  const eyebrow = [data.typeLabel, data.address?.city]
    .filter(Boolean)
    .join(" · ");
  const addressText = data.address
    ? [data.address.line1, data.address.city].filter(Boolean).join(", ")
    : null;

  return (
    <section
      id={theme.id}
      aria-labelledby={`${theme.id}-title`}
      className={cn(
        "showcase-anchor relative overflow-hidden bg-white text-neutral-900",
        showcaseTheme1FontClassName
      )}
    >
      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-900/10 pb-5">
          <div className="flex items-baseline gap-3">
            <span className="text-xs tabular-nums tracking-[0.2em] text-neutral-500">
              {theme.index}
            </span>
            <span className="text-sm font-medium tracking-[0.24em] text-neutral-500 uppercase">
              {theme.name}
            </span>
          </div>
          <ThemeLink href={previewHref} className="text-[#3f5973]">
            Preview {theme.name}
          </ThemeLink>
        </div>

        <div className="mx-auto mt-16 max-w-4xl text-center sm:mt-20">
          {eyebrow && (
            <p className="text-xs font-medium tracking-[0.26em] text-[#3f5973] uppercase">
              {eyebrow}
            </p>
          )}
          <h2
            id={`${theme.id}-title`}
            style={{ fontFamily: showcaseTheme1FontFamily }}
            className="mt-5 text-5xl leading-[0.95] font-medium tracking-[-0.035em] text-neutral-950 sm:text-7xl lg:text-[88px]"
          >
            {data.name}
            {data.cuisines.length > 0 && (
              <span className="mt-2 block text-[0.48em] italic text-[#3f5973]">
                {data.cuisines.slice(0, 3).join(" · ")}
              </span>
            )}
          </h2>
          {data.shortDescription && (
            <p className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
              {data.shortDescription}
            </p>
          )}
          {data.rating !== null && (
            <div className="mt-6 flex items-center justify-center gap-3 text-sm text-neutral-500">
              <Stars rating={data.rating} className="text-[#3f5973]" />
              <span className="font-medium text-neutral-800">
                {data.rating.toFixed(1)}
              </span>
              {data.reviewCount !== null && (
                <span>
                  {new Intl.NumberFormat("en-US").format(data.reviewCount)} Google
                  reviews
                </span>
              )}
            </div>
          )}
        </div>

        {hero && (
          <div className="relative mt-12 overflow-hidden rounded-[20px] bg-neutral-100">
            <Image
              src={hero.src}
              alt={hero.alt}
              width={1600}
              height={900}
              sizes="(max-width: 1024px) 100vw, 1200px"
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        )}

        <div className="mt-12 grid gap-8 border-t border-neutral-900/10 pt-8 sm:grid-cols-3 sm:divide-x sm:divide-neutral-900/10">
          <Info
            label="Cuisines"
            value={
              data.cuisines.length > 0
                ? data.cuisines.join(", ")
                : data.typeLabel
            }
          />
          <Info
            label="Dietary"
            value={
              data.dietaryOptions.length > 0
                ? data.dietaryOptions.join(", ")
                : "Ask the team"
            }
            className="sm:pl-8"
          />
          <Info label="Open" value={data.hoursSummary} className="sm:pl-8" />
        </div>

        {review && (
          <figure className="mx-auto mt-16 max-w-3xl text-center">
            <blockquote
              style={{ fontFamily: showcaseTheme1FontFamily }}
              className="text-2xl leading-snug tracking-[-0.01em] text-neutral-800 italic sm:text-3xl"
            >
              &ldquo;{review.text}&rdquo;
            </blockquote>
            <figcaption className="mt-5 flex flex-wrap items-center justify-center gap-3 text-sm text-neutral-500">
              <Stars rating={review.rating} className="text-[#3f5973]" />
              <span className="font-medium text-neutral-700">{review.author}</span>
              <span aria-hidden="true" className="text-neutral-300">
                /
              </span>
              <span>{review.source}</span>
            </figcaption>
          </figure>
        )}

        {(addressText || data.phone) && (
          <div className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-900/10 pt-6 text-sm text-neutral-500">
            {addressText ? <p>{addressText}</p> : <span />}
            {data.phone && (
              <a
                href={`tel:${data.phone.replace(/\s+/g, "")}`}
                className="text-[#3f5973] hover:underline"
              >
                {data.phone}
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function Info({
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
      <p className="text-[11px] font-medium tracking-[0.18em] text-neutral-500 uppercase">
        {label}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-neutral-700">{value}</p>
    </div>
  );
}
