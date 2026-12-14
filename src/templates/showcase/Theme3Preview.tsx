import Image from "next/image";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  buildTemplatePreviewHref,
  type RestaurantShowcaseData,
} from "./restaurant-showcase";
import { showcaseTheme3FontClassName, showcaseTheme3FontFamily } from "./fonts";
import { imageAt, Stars, ThemeLink } from "./ShowcaseAtoms";
import { SHOWCASE_THEMES } from "./theme-data";

export function Theme3Preview({ data }: { data: RestaurantShowcaseData }) {
  const theme = SHOWCASE_THEMES[2];
  const hero = imageAt(data.images, 2, `${data.name} dining space`);
  const review = data.reviews[2] ?? data.reviews[0];
  const previewHref = buildTemplatePreviewHref(theme.key, data);
  const addressText = data.address
    ? [data.address.line1, data.address.city].filter(Boolean).join(", ")
    : null;
  const panelHeading =
    data.cuisines.length > 0
      ? data.cuisines.slice(0, 2).join(" & ")
      : data.typeLabel;

  return (
    <section
      id={theme.id}
      aria-labelledby={`${theme.id}-title`}
      className={cn(
        "showcase-anchor overflow-hidden bg-[#F4EBDD] text-[#183D32]",
        showcaseTheme3FontClassName
      )}
    >
      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#183D32]/15 pb-5">
          <div className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="grid size-7 rotate-45 place-items-center border border-[#C6A15B] text-[10px] font-medium text-[#6f5525]"
            >
              <span className="-rotate-45">{theme.index}</span>
            </span>
            <span className="text-sm font-medium tracking-[0.24em] text-[#285C46] uppercase">
              {theme.name}
            </span>
          </div>
          <ThemeLink href={previewHref} className="text-[#6f5525]">
            Preview {theme.name}
          </ThemeLink>
        </div>

        <div className="mt-12 grid border border-[#C6A15B]/35 lg:grid-cols-12">
          <div className="relative overflow-hidden bg-[#EDE2CF] lg:col-span-7">
            {hero && (
              <Image
                src={hero.src}
                alt={hero.alt}
                width={1200}
                height={1400}
                sizes="(max-width: 1024px) 100vw, 700px"
                className="aspect-[4/3] w-full object-cover lg:aspect-[4/5]"
              />
            )}
            <div className="absolute inset-x-0 bottom-0 bg-[#183D32]/90 px-6 py-5 text-[#F4EBDD]">
              <p
                style={{ fontFamily: showcaseTheme3FontFamily }}
                className="text-2xl leading-tight"
              >
                {data.name}
              </p>
              {addressText && (
                <p className="mt-1 text-xs tracking-[0.18em] text-[#F4EBDD]/65 uppercase">
                  {addressText}
                </p>
              )}
            </div>
          </div>

          <div className="bg-[#FAF5EC] p-7 sm:p-10 lg:col-span-5">
            <span aria-hidden="true" className="block h-px w-14 bg-[#C6A15B]" />
            <h2
              id={`${theme.id}-title`}
              style={{ fontFamily: showcaseTheme3FontFamily }}
              className="mt-5 text-4xl leading-[1.05] tracking-[-0.02em] text-[#183D32] sm:text-5xl"
            >
              {panelHeading}
            </h2>
            {data.shortDescription && (
              <p className="mt-5 text-sm leading-[1.7] text-[#285C46] sm:text-base">
                {data.shortDescription}
              </p>
            )}

            <div className="mt-7">
              <p className="text-[11px] font-medium tracking-[0.18em] text-[#6f5525] uppercase">
                Opening hours
              </p>
              {data.hours.length > 0 ? (
                <dl className="mt-3 divide-y divide-[#183D32]/10 border-y border-[#183D32]/10">
                  {data.hours.map((entry) => (
                    <div
                      key={entry.label}
                      className="flex items-center justify-between gap-4 py-2.5 text-sm"
                    >
                      <dt className="text-[#285C46]">{entry.label}</dt>
                      <dd className="font-medium tabular-nums text-[#183D32]">
                        {entry.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-3 border-y border-[#183D32]/10 py-2.5 text-sm text-[#285C46]">
                  {data.hoursSummary}
                </p>
              )}
            </div>

            {data.facilities.length > 0 && (
              <div className="mt-6">
                <p className="text-[11px] font-medium tracking-[0.18em] text-[#6f5525] uppercase">
                  The house
                </p>
                <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm text-[#285C46] sm:grid-cols-2">
                  {data.facilities.slice(0, 6).map((facility) => (
                    <li key={facility} className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="size-1.5 rotate-45 bg-[#C6A15B]"
                      />
                      {facility}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#285C46]">
              {data.address?.city && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin aria-hidden="true" className="size-4" strokeWidth={1.5} />
                  {data.address.city}
                </span>
              )}
              {data.phone && (
                <a
                  href={`tel:${data.phone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-1.5 font-medium text-[#183D32] hover:underline"
                >
                  <Phone aria-hidden="true" className="size-4" strokeWidth={1.5} />
                  {data.phone}
                </a>
              )}
              {data.mapsUrl && (
                <a
                  href={data.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#6f5525] hover:underline"
                >
                  Map
                  <ArrowUpRight aria-hidden="true" className="size-3.5" strokeWidth={2} />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {review && (
        <div className="bg-[#183D32] px-6 py-12 text-[#F4EBDD] sm:px-10 lg:py-16">
          <figure className="mx-auto max-w-4xl text-center">
            <Stars rating={review.rating} className="text-[#C6A15B]" />
            <blockquote
              style={{ fontFamily: showcaseTheme3FontFamily }}
              className="mx-auto mt-5 max-w-3xl text-2xl leading-snug text-[#F4EBDD] italic sm:text-3xl"
            >
              &ldquo;{review.text}&rdquo;
            </blockquote>
            <figcaption className="mt-5 text-xs tracking-[0.2em] text-[#C6A15B] uppercase">
              {review.author} &middot; {review.source}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}
