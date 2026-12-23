import { cn } from "@/lib/utils";
import type { Template2AboutData } from "./data";

interface Template2AboutSectionProps {
  data: Template2AboutData;
}

/**
 * About section below the hero: framed kitchen/counter photograph on the left
 * with an integrated caption bar, and editorial story copy on the right.
 */
export function Template2AboutSection({ data }: Template2AboutSectionProps) {
  const hasFigure = Boolean(data.image);
  const hasCaption = Boolean(data.experience || data.locationLabel);

  return (
    <section
      id="about"
      aria-label="About us"
      data-t2-reveal
      className="mx-auto w-full max-w-7xl border-t border-[var(--t2-border-subtle)] px-6 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28"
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
            <figure className="t2-card-elevated mx-auto max-w-md rounded-[16px] p-2">
              <div className="overflow-hidden rounded-[8px] bg-[var(--t2-raised)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.image.src}
                  alt={data.image.alt}
                  loading="lazy"
                  decoding="async"
                  className="block aspect-[4/5] w-full object-cover"
                />
              </div>
              {hasCaption && (
                <figcaption className="flex items-center justify-between px-2 pt-3 pb-1 text-sm text-[var(--t2-ink-secondary)] tabular-nums">
                  <span className="font-medium text-[var(--t2-ink)]">
                    {data.experience
                      ? `${data.experience.value} ${data.experience.label.toLowerCase()}`
                      : data.locationLabel}
                  </span>
                  {data.locationLabel && data.experience && (
                    <span className="text-[var(--t2-ink-secondary)]">
                      {data.locationLabel}
                    </span>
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
          <h2 className="template2-display max-w-md text-[clamp(2rem,3.6vw,2.875rem)] leading-[1.1] font-normal tracking-[-0.025em] text-[var(--t2-ink)]">
            {data.heading}
          </h2>

          <div className="mt-6 flex max-w-lg flex-col gap-4 text-base leading-[1.68] text-[var(--t2-ink-secondary)] sm:text-[17px]">
            {data.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <p className="template2-display mt-8 flex items-center gap-3 text-lg italic text-[var(--t2-ink-soft)]">
            <span
              aria-hidden="true"
              className="h-px w-6 bg-[var(--t2-accent-line)]"
            />
            <span>{data.signOff}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
