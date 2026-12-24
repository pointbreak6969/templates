import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Template2HomeData } from "./data";
import { Template2ServiceStatus } from "./Template2ServiceStatus";

interface Template2HeroProps {
  data: Template2HomeData;
}

/**
 * Direct editorial hero: no eyebrow label, massive upright Fraunces headline,
 * concise 1-line subtitle, single explicit action button, and one big unboxed photo.
 */
export function Template2Hero({ data }: Template2HeroProps) {
  const leadImage = data.heroImage?.src
    ? data.heroImage
    : data.dishes[0]?.imageUrl
      ? { src: data.dishes[0].imageUrl, alt: data.dishes[0].alt }
      : null;

  return (
    <section
      aria-label="Hero"
      className="mx-auto w-full max-w-7xl px-6 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-20 lg:px-12 lg:pt-16 lg:pb-24"
    >
      <div className="flex flex-col items-start">
        <h1
          data-t2-hero-item
          className="template2-display max-w-5xl text-[clamp(3.25rem,8.4vw,6.75rem)] leading-[0.98] font-medium tracking-[-0.035em] text-[var(--t2-ink)]"
        >
          {data.headline}
        </h1>

        <div
          data-t2-hero-item
          className="mt-7 flex w-full flex-col items-start justify-between gap-6 border-t border-[var(--t2-border-subtle)] pt-6 md:flex-row md:items-center"
        >
          <p className="max-w-lg text-lg leading-[1.45] font-normal text-[var(--t2-ink-secondary)] sm:text-xl">
            {data.subtitle}
          </p>

          {data.primaryCta && (
            <Button
              asChild
              variant="outline"
              className="t2-btn-primary min-h-12 shrink-0 rounded-[6px] px-7 py-3 text-[15px] font-medium shadow-none"
            >
              <Link
                href={data.primaryCta.href}
                className="inline-flex items-center gap-2"
              >
                <span>{data.primaryCta.label}</span>
                <ArrowRight className="size-4 stroke-[1.75]" />
              </Link>
            </Button>
          )}
        </div>
      </div>

      {leadImage && (
        <figure data-t2-hero-media className="mt-10 sm:mt-12">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-[6px] bg-[var(--t2-surface)] sm:aspect-[16/9] lg:aspect-[21/10]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={leadImage.src}
              alt={leadImage.alt}
              fetchPriority="high"
              decoding="async"
              className="block size-full object-cover"
            />
          </div>
          {data.serviceHours && (
            <Template2ServiceStatus
              brandName={data.chrome.brandName}
              hours={data.serviceHours}
              contactHref={data.chrome.contactHref}
            />
          )}
        </figure>
      )}
    </section>
  );
}
