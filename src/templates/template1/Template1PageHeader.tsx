import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Template1PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  meta?: ReactNode;
  coverImage?: { src: string; alt: string } | null;
  leading?: ReactNode;
  align?: "left" | "center";
  ariaLabel?: string;
}

/**
 * Editorial subpage header on warm alabaster with subtle ambient slate glow
 * and grain texture, mirroring the home page typography and generous spacing.
 */
export function Template1PageHeader({
  eyebrow,
  title,
  description,
  actions,
  meta,
  coverImage,
  leading,
  align = "center",
  ariaLabel,
}: Template1PageHeaderProps) {
  const hasCover = Boolean(coverImage?.src);
  const isCentered = !hasCover && align === "center";

  return (
    <section
      aria-label={ariaLabel ?? title}
      className="relative w-full border-b border-neutral-900/8 bg-[#f8f6f2] pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(58%_60%_at_18%_18%,rgba(139,177,212,0.16),transparent_65%),radial-gradient(48%_50%_at_86%_82%,rgba(63,89,115,0.08),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="template1-grain pointer-events-none absolute inset-0 opacity-[0.03]"
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div
          className={cn(
            hasCover
              ? "grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16"
              : cn(
                  "flex flex-col",
                  isCentered
                    ? "items-center text-center"
                    : "items-start text-left"
                )
          )}
        >
          <div
            className={cn(
              "flex flex-col",
              hasCover
                ? "items-start text-left lg:col-span-6"
                : isCentered
                  ? "items-center text-center"
                  : "items-start text-left"
            )}
          >
            {leading && (
              <div data-page-reveal className="mb-6">
                {leading}
              </div>
            )}

            {eyebrow && (
              <p
                data-page-reveal
                className="text-sm font-medium tracking-[0.02em] text-[#3f5973] sm:text-[15px]"
              >
                {eyebrow}
              </p>
            )}

            <h1
              data-page-reveal
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className={cn(
                "mt-3 w-full text-[clamp(2.85rem,5.8vw,5.5rem)] leading-[0.98] font-medium tracking-[-0.03em] text-neutral-950 text-balance",
                hasCover ? "max-w-4xl" : "max-w-5xl"
              )}
            >
              {title}
            </h1>

            {description && (
              <p
                data-page-reveal
                className={cn(
                  "mt-5 text-[15px] leading-relaxed text-neutral-600 sm:mt-6 sm:text-base lg:text-[17px]",
                  hasCover ? "max-w-lg" : "max-w-2xl"
                )}
              >
                {description}
              </p>
            )}

            {meta && (
              <div
                data-page-reveal
                className={cn(
                  "mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-neutral-600",
                  isCentered && "justify-center"
                )}
              >
                {meta}
              </div>
            )}

            {actions && (
              <div
                data-page-reveal
                className={cn(
                  "mt-8 flex flex-wrap items-center gap-3.5",
                  isCentered && "justify-center"
                )}
              >
                {actions}
              </div>
            )}
          </div>

          {hasCover && coverImage && (
            <div data-page-reveal className="lg:col-span-6">
              <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border border-neutral-900/10 bg-neutral-200 shadow-[0_28px_80px_-40px_rgba(17,20,24,0.34)] sm:aspect-[16/11]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverImage.src}
                  alt={coverImage.alt}
                  className="block size-full object-cover contrast-[1.04] saturate-[0.96] transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
