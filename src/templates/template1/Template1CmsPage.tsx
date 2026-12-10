import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatTagLabel, sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { UmarellaBlock, UmarellaPageDetail } from "@/shared/umarella-types";
import type {
  Template1ChromeData,
  Template1FeaturesSectionData,
} from "./data";
import {
  Template1Blocks,
  type Template1BlocksContext,
} from "./Template1Blocks";
import { Template1Footer } from "./Template1Footer";
import { Template1Header } from "./Template1Header";

interface Template1CmsPageProps {
  chrome: Template1ChromeData;
  page: UmarellaPageDetail;
  blockContext: Template1BlocksContext;
  extraBlocks?: UmarellaBlock[];
  featuresSection?: Template1FeaturesSectionData | null;
}

export function Template1CmsPage({
  chrome,
  page,
  blockContext,
  extraBlocks = [],
  featuresSection = null,
}: Template1CmsPageProps) {
  const isBlockPage = page.blocks.length > 0;
  const cleanHtml = sanitizeRichHtml(page.content);
  const displayTitle = page.slug === "about" ? "About Us" : page.title;
  const isAboutPage = page.slug === "about";
  const safeCancellationHtml = isAboutPage
    ? sanitizeRichHtml(blockContext.restaurant.cancellationPolicy)
    : "";

  return (
    <div id="top" className="min-h-screen bg-white text-neutral-900">
      <Template1Header data={chrome} />

      {isBlockPage ? (
        <main className="flex w-full flex-col gap-12 pt-4 pb-24 sm:pb-32">
          <h1 className="sr-only">{page.title}</h1>
          <Template1Blocks
            blocks={page.blocks}
            context={blockContext}
            topLevel
          />
        </main>
      ) : (
        <main className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 pt-10 pb-24 sm:px-10 sm:pb-32">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
            <header className="flex flex-col gap-3">
              <span className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">
                {chrome.brandName}
              </span>
              <h1
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className="text-5xl leading-[1.0] font-semibold tracking-[-0.02em] text-neutral-900 sm:text-6xl"
              >
                {displayTitle}
              </h1>
              {page.excerpt && (
                <p className="text-lg leading-relaxed text-neutral-600">
                  {page.excerpt}
                </p>
              )}
            </header>

            {page.coverUrl && (
              <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={page.coverUrl}
                  alt={page.title}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            )}

            <div
              className="flex flex-col gap-4 text-base leading-relaxed text-neutral-700 [&_a]:text-[#4b6a88] [&_a]:underline [&_h2]:mt-4 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:font-medium [&_h2]:text-neutral-900 [&_h3]:mt-2 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:font-medium [&_h3]:text-neutral-900 [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-neutral-900"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />
          </div>

          {featuresSection && (
            <section
              aria-label={featuresSection.title}
              className="w-full border-t border-neutral-200 pt-14"
            >
              <div className="flex flex-col items-center text-center">
                <span className="text-xs font-medium tracking-[0.18em] text-neutral-500 uppercase">
                  {featuresSection.eyebrow}
                </span>
                <h2
                  style={{ fontFamily: "var(--font-template1-serif)" }}
                  className="mt-2 text-4xl font-normal tracking-[-0.01em] text-neutral-900 sm:text-5xl"
                >
                  {featuresSection.title}
                </h2>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {featuresSection.items.map((item) => (
                  <div
                    key={item.title}
                    className="flex flex-col items-center rounded-2xl border border-neutral-200/80 bg-neutral-50/50 p-6 text-center"
                  >
                    {item.imageUrl && (
                      <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-neutral-900/90 p-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.imageUrl}
                          alt=""
                          className="size-full object-contain"
                        />
                      </div>
                    )}
                    <h3
                      style={{ fontFamily: "var(--font-template1-serif)" }}
                      className="text-2xl font-medium text-neutral-900"
                    >
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {extraBlocks.length > 0 && (
            <div className="border-t border-neutral-200 pt-14">
              <Template1Blocks blocks={extraBlocks} context={blockContext} />
            </div>
          )}

          {isAboutPage && (
            <section
              aria-labelledby="about-policies-heading"
              className="border-t border-neutral-200 pt-14"
            >
              <Card className="rounded-2xl border border-neutral-200 bg-white shadow-none ring-0">
                <CardHeader>
                  <span className="text-xs font-medium tracking-[0.16em] text-neutral-500 uppercase">
                    House Information
                  </span>
                  <CardTitle
                    id="about-policies-heading"
                    style={{ fontFamily: "var(--font-template1-serif)" }}
                    className="text-3xl font-normal tracking-[-0.01em] text-neutral-900 sm:text-4xl"
                  >
                    Booking & House Policies
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-6 text-sm text-neutral-600">
                  {safeCancellationHtml && (
                    <div
                      className="flex flex-col gap-2 leading-relaxed [&_strong]:font-semibold [&_strong]:text-neutral-900"
                      dangerouslySetInnerHTML={{
                        __html: safeCancellationHtml,
                      }}
                    />
                  )}

                  <Separator />

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <h3 className="mb-2 text-xs font-medium tracking-[0.14em] text-neutral-500 uppercase">
                        Facilities
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {blockContext.restaurant.facilities.map((facility) => (
                          <Badge
                            key={facility}
                            variant="outline"
                            className="text-xs font-normal"
                          >
                            {formatTagLabel(facility)}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="mb-2 text-xs font-medium tracking-[0.14em] text-neutral-500 uppercase">
                        Payment Methods
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {blockContext.restaurant.paymentMethods.map(
                          (method) => (
                            <Badge
                              key={method}
                              variant="secondary"
                              className="text-xs font-normal uppercase"
                            >
                              {formatTagLabel(method)}
                            </Badge>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>
          )}
        </main>
      )}

      <Template1Footer data={chrome} />
    </div>
  );
}
