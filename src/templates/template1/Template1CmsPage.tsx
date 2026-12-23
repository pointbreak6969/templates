import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatTagLabel, sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { UmarellaBlock, UmarellaPageDetail } from "@/shared/umarella-types";
import type { Template1ChromeData } from "./data";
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
}

export function Template1CmsPage({
  chrome,
  page,
  blockContext,
  extraBlocks = [],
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
        <main className="flex w-full flex-col gap-12 pt-8 pb-24 sm:pb-32">
          <h1 className="sr-only">{page.title}</h1>
          <Template1Blocks
            blocks={page.blocks}
            context={blockContext}
            topLevel
          />
        </main>
      ) : (
        <main className="mx-auto flex w-full max-w-7xl flex-col gap-16 px-6 pb-24 sm:px-10 sm:pb-32 lg:px-12">
          <div className="flex w-full flex-col gap-12 sm:gap-16">
            <header className="flex w-full flex-col items-center py-16 text-center sm:py-20">
              <span className="text-xs font-medium text-neutral-500 sm:text-sm">
                {chrome.brandName}
              </span>
              <h1
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className={
                  isAboutPage
                    ? "mt-3 text-6xl leading-[0.98] font-medium tracking-[-0.02em] text-neutral-900 sm:text-8xl lg:text-9xl"
                    : "mt-3 text-5xl leading-[1.02] font-medium tracking-[-0.02em] text-neutral-900 sm:text-6xl lg:text-7xl"
                }
              >
                {displayTitle}
              </h1>
              {page.excerpt && (
                <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
                  {page.excerpt}
                </p>
              )}
            </header>

            {page.coverUrl && (
              <div className="overflow-hidden rounded-2xl border border-neutral-900/8 bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={page.coverUrl}
                  alt={page.title}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            )}

            {cleanHtml &&
              (isAboutPage ? (
                <section
                  aria-labelledby="about-story-heading"
                  className="grid w-full grid-cols-1 gap-8 pt-2 lg:grid-cols-12 lg:gap-12"
                >
                  <div className="lg:col-span-4">
                    <span className="text-xs font-medium text-neutral-500">
                      Our story
                    </span>
                    <h2
                      id="about-story-heading"
                      style={{ fontFamily: "var(--font-template1-serif)" }}
                      className="mt-2 text-3xl font-normal tracking-[-0.015em] text-neutral-900 sm:text-4xl"
                    >
                      {chrome.brandName}
                    </h2>
                  </div>

                  <div
                    className="flex flex-col gap-5 text-base leading-[1.8] text-neutral-700 sm:text-[17px] lg:col-span-8 [&_a]:text-[#3f5973] [&_a]:underline [&_h2]:mt-4 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:font-medium [&_h2]:text-neutral-900 [&_h3]:mt-2 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:font-medium [&_h3]:text-neutral-900 [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-neutral-900"
                    dangerouslySetInnerHTML={{ __html: cleanHtml }}
                  />
                </section>
              ) : (
                <div
                  className="mx-auto flex w-full max-w-3xl flex-col gap-4 text-base leading-relaxed text-neutral-700 [&_a]:text-[#3f5973] [&_a]:underline [&_h2]:mt-4 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:font-medium [&_h2]:text-neutral-900 [&_h3]:mt-2 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:font-medium [&_h3]:text-neutral-900 [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-neutral-900"
                  dangerouslySetInnerHTML={{ __html: cleanHtml }}
                />
              ))}
          </div>

          {extraBlocks.length > 0 && (
            <div className="border-t border-neutral-900/8 pt-16">
              <Template1Blocks blocks={extraBlocks} context={blockContext} />
            </div>
          )}

          {isAboutPage && (
            <section
              aria-labelledby="about-policies-heading"
              className="border-t border-neutral-900/8 pt-16"
            >
              <Card className="rounded-2xl border border-neutral-900/8 bg-white shadow-none ring-0">
                <CardHeader>
                  <span className="text-xs font-medium text-neutral-500">
                    House information
                  </span>
                  <CardTitle
                    id="about-policies-heading"
                    style={{ fontFamily: "var(--font-template1-serif)" }}
                    className="text-3xl font-normal text-neutral-900 sm:text-4xl"
                  >
                    Booking & house policies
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

                  <Separator className="bg-neutral-900/8" />

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <h3 className="mb-3 text-xs font-medium text-neutral-500">
                        Facilities
                      </h3>
                      <div className="flex flex-wrap gap-2">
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
                      <h3 className="mb-3 text-xs font-medium text-neutral-500">
                        Payment methods
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {blockContext.restaurant.paymentMethods.map(
                          (method) => (
                            <Badge
                              key={method}
                              variant="secondary"
                              className="text-xs font-normal"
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
