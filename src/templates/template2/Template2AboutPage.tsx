import Link from "next/link";
import { Calendar, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template2AboutPageData } from "./data";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2Motion } from "./Template2Motion";
import { Template2PageBanner } from "./Template2PageBanner";

interface Template2AboutPageProps {
  data: Template2AboutPageData;
}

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

      <Template2PageBanner
        title={data.title}
        homeHref={data.chrome.homeHref}
      />

      <Template2Motion>
        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-8 sm:py-16 lg:px-12"
        >
          {/* Story split section */}
          <section
            aria-label="Our story"
            data-t2-reveal
            className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16"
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
                      fetchPriority="high"
                      decoding="async"
                      className="block aspect-[4/5] w-full object-cover"
                    />
                  </div>
                  {data.experience && (
                    <figcaption className="flex items-center justify-between px-2 pt-3 pb-1 text-sm text-[var(--t2-ink-secondary)] tabular-nums">
                      <span className="font-medium text-[var(--t2-ink)]">
                        {data.experience.value}{" "}
                        {data.experience.label.toLowerCase()}
                      </span>
                      <span className="text-[var(--t2-ink-secondary)]">
                        {data.eyebrow}
                      </span>
                    </figcaption>
                  )}
                </figure>
              </div>
            )}

            {/* Right copy */}
            <div className="flex flex-col items-start lg:col-span-6">
              <h2 className="template2-display text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.1] font-normal tracking-[-0.025em] text-[var(--t2-ink)]">
                {data.heading}
              </h2>

              {data.excerpt && (
                <p className="mt-4 text-lg leading-[1.5] font-medium text-[var(--t2-ink)]">
                  {data.excerpt}
                </p>
              )}

              {cleanStoryHtml && (
                <div
                  className="mt-4 flex flex-col gap-3 text-base leading-[1.68] text-[var(--t2-ink-secondary)] sm:text-[17px] [&_h2]:mt-3 [&_h2]:font-[family-name:var(--font-template2-display)] [&_h2]:text-2xl [&_h2]:font-normal [&_h2]:text-[var(--t2-ink)] [&_h3]:mt-2 [&_h3]:text-lg [&_h3]:font-medium [&_h3]:text-[var(--t2-ink)] [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-medium [&_strong]:text-[var(--t2-ink)]"
                  dangerouslySetInnerHTML={{ __html: cleanStoryHtml }}
                />
              )}

              {(data.chrome.menuHref || data.chrome.reserveHref) && (
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  {data.chrome.menuHref && (
                    <Button
                      asChild
                      className="t2-btn-primary min-h-11 rounded-[8px] border-0 px-5 py-2.5 text-[15px] font-medium shadow-none"
                    >
                      <Link
                        href={data.chrome.menuHref}
                        className="inline-flex items-center gap-2"
                      >
                        <UtensilsCrossed className="size-4 stroke-[1.5]" />
                        <span>Explore menu</span>
                      </Link>
                    </Button>
                  )}

                  {data.chrome.reserveHref && (
                    <Button
                      asChild
                      variant="outline"
                      className="t2-btn-outline min-h-11 rounded-[8px] px-5 py-2.5 text-[15px] font-medium shadow-none"
                    >
                      <Link
                        href={data.chrome.reserveHref}
                        className="inline-flex items-center gap-2"
                      >
                        <Calendar className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
                        <span>{data.chrome.reserveLabel}</span>
                      </Link>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* House info & policies */}
          {hasHouseInfo && (
            <section
              aria-label="Booking and house policies"
              data-t2-reveal
              className="mt-20"
            >
              <Card className="t2-card gap-0 rounded-[16px] p-0 ring-0">
                <CardHeader className="border-b border-[var(--t2-border-subtle)] bg-[var(--t2-surface-soft)] px-6 py-5">
                  <span className="text-sm font-medium text-[var(--t2-ink-secondary)]">
                    House information
                  </span>
                  <CardTitle className="template2-display mt-1 text-2xl font-normal tracking-[-0.015em] text-[var(--t2-ink)]">
                    Booking & house policies
                  </CardTitle>
                </CardHeader>

                <CardContent className="flex flex-col gap-6 p-6">
                  {cleanPolicyHtml && (
                    <div
                      className="flex flex-col gap-2 text-base leading-[1.65] text-[var(--t2-ink-secondary)] [&_strong]:font-medium [&_strong]:text-[var(--t2-ink)]"
                      dangerouslySetInnerHTML={{ __html: cleanPolicyHtml }}
                    />
                  )}

                  {cleanPolicyHtml && hasHouseTags && (
                    <Separator className="bg-[var(--t2-border-subtle)]" />
                  )}

                  {hasHouseTags && (
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                      {cuisineTags.length > 0 && (
                        <div>
                          <h3 className="mb-3 text-sm font-medium text-[var(--t2-ink-secondary)]">
                            Cuisines & dietary
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {cuisineTags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-[6px] border border-[var(--t2-border-subtle)] bg-[var(--t2-bg)] px-3 py-1 text-sm font-normal text-[var(--t2-ink)]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {data.houseInfo.facilities.length > 0 && (
                        <div>
                          <h3 className="mb-3 text-sm font-medium text-[var(--t2-ink-secondary)]">
                            Facilities
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {data.houseInfo.facilities.map((facility) => (
                              <span
                                key={facility}
                                className="rounded-[6px] border border-[var(--t2-border-subtle)] bg-[var(--t2-bg)] px-3 py-1 text-sm font-normal text-[var(--t2-ink)]"
                              >
                                {facility}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {data.houseInfo.paymentMethods.length > 0 && (
                        <div>
                          <h3 className="mb-3 text-sm font-medium text-[var(--t2-ink-secondary)]">
                            Payment methods
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {data.houseInfo.paymentMethods.map((method) => (
                              <span
                                key={method}
                                className="rounded-[6px] border border-[var(--t2-border-subtle)] bg-[var(--t2-bg)] px-3 py-1 text-sm font-normal text-[var(--t2-ink)]"
                              >
                                {method}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          )}
        </main>
      </Template2Motion>

      <Template2Footer data={data.chrome} />
    </div>
  );
}
