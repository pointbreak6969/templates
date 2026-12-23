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
import { Template1PageHeader } from "./Template1PageHeader";
import { Template1PageMotion } from "./Template1PageMotion";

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
    <div id="top" className="template1-scope min-h-screen bg-[#f8f6f2] text-neutral-900">
      <Template1Header data={chrome} />

      <Template1PageMotion>
        {isBlockPage ? (
          <main className="flex w-full max-w-full flex-col gap-12 overflow-x-clip bg-white pt-10 pb-24 sm:gap-16 sm:pt-14 sm:pb-32">
            <h1 className="sr-only">{page.title}</h1>
            <Template1Blocks
              blocks={page.blocks}
              context={blockContext}
              topLevel
            />
          </main>
        ) : (
          <main className="w-full max-w-full overflow-x-clip">
            <Template1PageHeader
              eyebrow={chrome.brandName}
              title={displayTitle}
              description={page.excerpt ?? undefined}
              coverImage={
                page.coverUrl
                  ? { src: page.coverUrl, alt: page.title }
                  : null
              }
            />

            <section className="w-full bg-white py-16 sm:py-24 lg:py-28">
              <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-16 px-5 sm:gap-20 sm:px-8 lg:px-12">
                {cleanHtml &&
                  (isAboutPage ? (
                    <section
                      data-section-reveal
                      aria-labelledby="about-story-heading"
                      className="grid w-full grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14"
                    >
                      <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
                        <p className="text-sm font-medium text-[#3f5973]">
                          Our story
                        </p>
                        <h2
                          id="about-story-heading"
                          style={{ fontFamily: "var(--font-template1-serif)" }}
                          className="mt-2.5 text-4xl leading-[1.04] font-normal tracking-[-0.025em] text-neutral-950 sm:text-5xl"
                        >
                          {chrome.brandName}
                        </h2>
                      </div>

                      <div
                        className="flex flex-col gap-5 text-base leading-[1.85] text-neutral-700 sm:text-[18px] lg:col-span-8 [&_a]:text-[#3f5973] [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-4 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:font-normal [&_h2]:text-neutral-950 [&_h3]:mt-2 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:font-medium [&_h3]:text-neutral-950 [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-neutral-950"
                        dangerouslySetInnerHTML={{ __html: cleanHtml }}
                      />
                    </section>
                  ) : (
                    <div
                      data-section-reveal
                      className="mx-auto flex w-full max-w-[68ch] flex-col gap-5 text-base leading-[1.82] text-neutral-700 sm:text-[17px] [&_a]:text-[#3f5973] [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-5 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:font-normal [&_h2]:text-neutral-950 [&_h3]:mt-3 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:font-medium [&_h3]:text-neutral-950 [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-neutral-950"
                      dangerouslySetInnerHTML={{ __html: cleanHtml }}
                    />
                  ))}

                {extraBlocks.length > 0 && (
                  <div className="border-t border-neutral-900/10 pt-16">
                    <Template1Blocks blocks={extraBlocks} context={blockContext} />
                  </div>
                )}

                {isAboutPage && (
                  <section
                    data-section-reveal
                    aria-labelledby="about-policies-heading"
                    className="border-t border-neutral-900/10 pt-16 sm:pt-20"
                  >
                    <Card className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#111418] p-7 text-[#f5f2ec] shadow-[0_28px_80px_-42px_rgba(17,20,24,0.45)] ring-0 sm:p-10 lg:p-12">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_70%_at_0%_0%,rgba(139,177,212,0.18),transparent_65%)]"
                      />
                      <CardHeader className="relative p-0 pb-6">
                        <span className="text-sm font-medium text-[#8bb1d4]">
                          House information
                        </span>
                        <CardTitle
                          id="about-policies-heading"
                          style={{ fontFamily: "var(--font-template1-serif)" }}
                          className="mt-2 text-3xl font-normal tracking-[-0.02em] text-white sm:text-5xl"
                        >
                          Booking &amp; house policies
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="relative flex flex-col gap-8 p-0 text-sm text-[#f5f2ec]/78">
                        {safeCancellationHtml && (
                          <div
                            className="flex max-w-3xl flex-col gap-2 text-[15px] leading-relaxed [&_strong]:font-semibold [&_strong]:text-white"
                            dangerouslySetInnerHTML={{
                              __html: safeCancellationHtml,
                            }}
                          />
                        )}

                        <Separator className="bg-white/12" />

                        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                          <div>
                            <h3 className="mb-3.5 text-xs font-medium tracking-[0.08em] uppercase text-[#8bb1d4]">
                              Facilities
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              {blockContext.restaurant.facilities.map((facility) => (
                                <Badge
                                  key={facility}
                                  variant="outline"
                                  className="rounded-full border-white/20 bg-white/5 px-3.5 py-1 text-xs font-normal text-[#f5f2ec]/90"
                                >
                                  {formatTagLabel(facility)}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h3 className="mb-3.5 text-xs font-medium tracking-[0.08em] uppercase text-[#8bb1d4]">
                              Payment methods
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              {blockContext.restaurant.paymentMethods.map(
                                (method) => (
                                  <Badge
                                    key={method}
                                    variant="secondary"
                                    className="rounded-full border-0 bg-white/12 px-3.5 py-1 text-xs font-normal text-white"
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
              </div>
            </section>
          </main>
        )}
      </Template1PageMotion>

      <Template1Footer data={chrome} />
    </div>
  );
}
