import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template2AboutPageData } from "./data";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2Motion } from "./Template2Motion";

interface Template2AboutPageProps {
  data: Template2AboutPageData;
}

/**
 * Unboxed editorial About page: no fabricated year captions, no matching cards.
 */
export function Template2AboutPage({ data }: Template2AboutPageProps) {
  const cleanStoryHtml = sanitizeRichHtml(data.contentHtml);
  const cleanPolicyHtml = sanitizeRichHtml(
    data.houseInfo.cancellationPolicyHtml
  );
  const cuisineTags = [
    ...data.houseInfo.cuisines,
    ...data.houseInfo.dietaryOptions,
  ];
  const hasHouseTags =
    cuisineTags.length > 0 ||
    data.houseInfo.facilities.length > 0 ||
    data.houseInfo.paymentMethods.length > 0;
  const hasHouseInfo = Boolean(cleanPolicyHtml) || hasHouseTags;

  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--t2-bg)] text-[var(--t2-ink)]">
      <Template2Header data={data.chrome} />

      <Template2Motion>
        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 sm:px-8 sm:py-14 lg:px-12"
        >
          {/* Open story split */}
          <section
            aria-label="Our story"
            data-t2-reveal
            className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16"
          >
            {data.image && (
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-[6px] bg-[var(--t2-surface)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.image.src}
                    alt={data.image.alt}
                    fetchPriority="high"
                    decoding="async"
                    className="block aspect-[4/5] w-full object-cover"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col items-start lg:col-span-7">
              <h1 className="template2-display text-[clamp(2.5rem,5.5vw,4.25rem)] leading-[1.02] font-medium tracking-[-0.03em] text-[var(--t2-ink)]">
                {data.heading}
              </h1>

              {data.excerpt && (
                <p className="mt-5 max-w-xl text-lg leading-[1.55] font-medium text-[var(--t2-ink)]">
                  {data.excerpt}
                </p>
              )}

              {cleanStoryHtml && (
                <div
                  className="mt-4 flex max-w-xl flex-col gap-3 text-base leading-[1.65] text-[var(--t2-ink-secondary)] [&_h2]:mt-4 [&_h2]:font-[family-name:var(--font-template2-display)] [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:text-[var(--t2-ink)] [&_h3]:mt-2 [&_h3]:text-lg [&_h3]:font-medium [&_h3]:text-[var(--t2-ink)] [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-medium [&_strong]:text-[var(--t2-ink)]"
                  dangerouslySetInnerHTML={{ __html: cleanStoryHtml }}
                />
              )}

              {data.chrome.reserveHref && (
                <Button
                  asChild
                  variant="outline"
                  className="t2-btn-primary mt-8 min-h-12 rounded-[6px] px-7 py-3 text-[15px] font-medium shadow-none"
                >
                  <Link
                    href={data.chrome.reserveHref}
                    className="inline-flex items-center gap-2"
                  >
                    <span>Book a table online</span>
                    <ArrowRight className="size-4 stroke-[1.75]" />
                  </Link>
                </Button>
              )}
            </div>
          </section>

          {/* Open hairline house info */}
          {hasHouseInfo && (
            <section
              aria-label="House information"
              data-t2-reveal
              className="mt-20 border-t border-[var(--t2-border-subtle)] pt-14"
            >
              <h2 className="template2-display text-[clamp(1.875rem,3vw,2.5rem)] leading-[1.08] font-medium tracking-[-0.02em] text-[var(--t2-ink)]">
                Good to know
              </h2>

              {cleanPolicyHtml && (
                <div
                  className="mt-5 max-w-2xl flex flex-col gap-2 text-base leading-[1.6] text-[var(--t2-ink-secondary)] [&_strong]:font-medium [&_strong]:text-[var(--t2-ink)]"
                  dangerouslySetInnerHTML={{ __html: cleanPolicyHtml }}
                />
              )}

              {cleanPolicyHtml && hasHouseTags && (
                <Separator className="my-8 bg-[var(--t2-border-subtle)]" />
              )}

              {hasHouseTags && (
                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                  {cuisineTags.length > 0 && (
                    <div>
                      <h3 className="mb-3 text-sm font-medium text-[var(--t2-accent)]">
                        Kitchen & dietary
                      </h3>
                      <p className="text-sm leading-[1.7] text-[var(--t2-ink-secondary)]">
                        {cuisineTags.join(" · ")}
                      </p>
                    </div>
                  )}

                  {data.houseInfo.facilities.length > 0 && (
                    <div>
                      <h3 className="mb-3 text-sm font-medium text-[var(--t2-accent)]">
                        Facilities
                      </h3>
                      <p className="text-sm leading-[1.7] text-[var(--t2-ink-secondary)]">
                        {data.houseInfo.facilities.join(" · ")}
                      </p>
                    </div>
                  )}

                  {data.houseInfo.paymentMethods.length > 0 && (
                    <div>
                      <h3 className="mb-3 text-sm font-medium text-[var(--t2-accent)]">
                        Payment
                      </h3>
                      <p className="text-sm leading-[1.7] text-[var(--t2-ink-secondary)]">
                        {data.houseInfo.paymentMethods.join(" · ")}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}
        </main>
      </Template2Motion>

      <Template2Footer data={data.chrome} />
    </div>
  );
}
