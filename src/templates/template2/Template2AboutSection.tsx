import { cn } from "@/lib/utils";
import type { Template2AboutData } from "./data";

interface Template2AboutSectionProps {
  data: Template2AboutData;
}

/**
 * About section below the hero: framed kitchen/counter photograph on the left
 * with an integrated caption bar, and story copy on the right.
 */
export function Template2AboutSection({ data }: Template2AboutSectionProps) {
  const hasFigure = Boolean(data.image);
  const hasCaption = Boolean(data.experience || data.locationLabel);

  return (
    <section
      id="about"
      aria-label="About us"
      className="mx-auto w-full max-w-7xl border-t border-[#30262D]/8 px-6 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28"
    >
      <div
        className={cn(
          "grid grid-cols-1 items-center gap-12",
          hasFigure && "lg:grid-cols-12 lg:gap-16"
        )}
      >
        {/* Left framed portrait */}
        {data.image && (
          <div className="lg:col-span-6">
            <figure className="mx-auto max-w-md rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-2 shadow-[0_1px_2px_rgba(48,38,45,0.05)]">
              <div className="overflow-hidden rounded-[8px] bg-[#EFE4DF]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.image.src}
                  alt={data.image.alt}
                  loading="lazy"
                  className="block aspect-[4/5] w-full object-cover"
                />
              </div>
              {hasCaption && (
                <figcaption className="flex items-center justify-between px-2 pt-3 pb-1 text-sm text-[#79576D] tabular-nums">
                  <span className="font-medium text-[#30262D]">
                    {data.experience
                      ? `${data.experience.value} ${data.experience.label.toLowerCase()}`
                      : data.locationLabel}
                  </span>
                  {data.locationLabel && data.experience && (
                    <span className="text-[#79576D]">{data.locationLabel}</span>
                  )}
                </figcaption>
              )}
            </figure>
          </div>
        )}

        {/* Right heading + story copy */}
        <div
          className={cn(
            "flex flex-col items-start",
            hasFigure ? "lg:col-span-6" : "w-full max-w-2xl"
          )}
        >
          <h2 className="max-w-md text-3xl leading-[1.15] font-medium tracking-[-0.02em] text-[#30262D] sm:text-4xl lg:text-[44px]">
            {data.heading}
          </h2>

          <div className="mt-6 flex max-w-lg flex-col gap-4 text-base leading-[1.65] text-[#79576D] sm:text-lg">
            {data.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <p className="mt-8 flex items-center gap-3 text-base font-medium text-[#79576D]">
            <span aria-hidden="true" className="h-px w-6 bg-[#C9A6A8]" />
            <span>{data.signOff}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
