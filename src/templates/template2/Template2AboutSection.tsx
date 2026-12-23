import { cn } from "@/lib/utils";
import type { Template2AboutData } from "./data";

interface Template2AboutSectionProps {
  data: Template2AboutData;
}

/**
 * Unboxed editorial story split: no card borders, no fabricated year stats,
 * no italics, concise single paragraph + restaurant name sign-off.
 */
export function Template2AboutSection({ data }: Template2AboutSectionProps) {
  const hasFigure = Boolean(data.image);
  const leadParagraph = data.paragraphs[0];

  return (
    <section
      id="about"
      aria-label="About us"
      data-t2-reveal
      className="mx-auto w-full max-w-7xl border-t border-[var(--t2-border-subtle)] px-6 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
    >
      <div
        className={cn(
          "grid grid-cols-1 items-center gap-10",
          hasFigure && "lg:grid-cols-12 lg:gap-16"
        )}
      >
        {data.image && (
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-[6px] bg-[var(--t2-surface)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.image.src}
                alt={data.image.alt}
                loading="lazy"
                decoding="async"
                className="block aspect-[4/5] w-full object-cover"
              />
            </div>
          </div>
        )}

        <div
          className={cn(
            "flex flex-col items-start",
            hasFigure ? "lg:col-span-7" : "w-full max-w-2xl"
          )}
        >
          <h2 className="template2-display max-w-xl text-[clamp(2.25rem,4vw,3.25rem)] leading-[1.06] font-medium tracking-[-0.025em] text-[var(--t2-ink)]">
            {data.heading}
          </h2>

          {leadParagraph && (
            <p className="mt-6 max-w-xl text-lg leading-[1.6] text-[var(--t2-ink-secondary)]">
              {leadParagraph}
            </p>
          )}

          <p className="template2-display mt-8 flex items-center gap-3 text-lg font-medium text-[var(--t2-ink)]">
            <span
              aria-hidden="true"
              className="h-px w-8 bg-[var(--t2-accent)]"
            />
            <span>{data.signOff}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
