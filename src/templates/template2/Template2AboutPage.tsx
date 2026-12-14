import Link from "next/link";
import { Calendar, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template2AboutPageData } from "./data";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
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
    <div className="flex min-h-screen w-full flex-col bg-[#F7F0ED] text-[#30262D]">
      <Template2Header data={data.chrome} />

      <Template2PageBanner
        title={data.title}
        homeHref={data.chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-8 sm:py-16 lg:px-12">
        {/* Story split section */}
        <section
          aria-label="Our story"
          className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16"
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
                    className="block aspect-[4/5] w-full object-cover"
                  />
                </div>
                {data.experience && (
                  <figcaption className="flex items-center justify-between px-2 pt-3 pb-1 text-sm text-[#79576D] tabular-nums">
                    <span className="font-medium text-[#30262D]">
                      {data.experience.value}{" "}
                      {data.experience.label.toLowerCase()}
                    </span>
                    <span className="text-[#79576D]">{data.eyebrow}</span>
                  </figcaption>
                )}
              </figure>
            </div>
          )}

          {/* Right copy */}
          <div className="flex flex-col items-start lg:col-span-6">
            <h2 className="text-3xl leading-[1.15] font-medium tracking-[-0.02em] text-[#30262D] sm:text-4xl lg:text-[44px]">
              {data.heading}
            </h2>

            {data.excerpt && (
              <p className="mt-4 text-lg font-medium text-[#30262D]">
                {data.excerpt}
              </p>
            )}

            {cleanStoryHtml && (
              <div
                className="mt-4 flex flex-col gap-3 text-base leading-[1.65] text-[#79576D] sm:text-lg [&_h2]:mt-3 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:text-[#30262D] [&_h3]:mt-2 [&_h3]:text-lg [&_h3]:font-medium [&_h3]:text-[#30262D] [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-medium [&_strong]:text-[#30262D]"
                dangerouslySetInnerHTML={{ __html: cleanStoryHtml }}
              />
            )}

            {(data.chrome.menuHref || data.chrome.reserveHref) && (
              <div className="mt-8 flex flex-wrap items-center gap-3">
              {data.chrome.menuHref && (
                <Button
                  asChild
                  className="h-11 rounded-[8px] bg-[#513449] px-5 text-base font-medium text-[#FCF9F7] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#79576D]"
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
                    className="h-11 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] px-5 text-base font-medium text-[#30262D] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#EFE4DF]"
                  >
                    <Link
                      href={data.chrome.reserveHref}
                      className="inline-flex items-center gap-2"
                    >
                      <Calendar className="size-4 stroke-[1.5] text-[#79576D]" />
                      <span>{data.chrome.reserveLabel}</span>
                    </Link>
                  </Button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Strengths */}
        {data.features && (
          <section
            aria-label={data.features.title}
            className="mt-20 flex flex-col gap-6"
          >
            <div className="flex flex-col gap-2">
              <h2 className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#30262D]">
                {data.features.title}
              </h2>
              <p className="text-base text-[#79576D]">{data.features.eyebrow}</p>
              <Separator className="mt-2 bg-[#513449]/8" />
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {data.features.items.map((item) => (
                <Card
                  key={item.title}
                  className="gap-0 rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-6 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0"
                >
                  <h3 className="text-lg font-medium text-[#30262D]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-base leading-[1.55] text-[#79576D]">
                    {item.text}
                  </p>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Team section */}
        {data.team && (
          <section
            aria-label={data.team.title}
            className="mt-20 flex flex-col gap-6"
          >
            <div className="flex flex-col gap-2">
              <h2 className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#30262D]">
                {data.team.title}
              </h2>
              <Separator className="mt-2 bg-[#513449]/8" />
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {data.team.members.map((member) => (
                <Card
                  key={member.name}
                  className="rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-0 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0"
                >
                  <CardContent className="flex items-center gap-4 p-5">
                    <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#30262D]/10 bg-[#EFE4DF] text-lg font-medium text-[#30262D]">
                      {member.imageUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={member.imageUrl}
                          alt={member.name}
                          className="size-full object-cover"
                        />
                      ) : (
                        <span>{member.name.slice(0, 1)}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-lg font-medium text-[#30262D]">
                        {member.name}
                      </p>
                      {member.role && (
                        <p className="mt-0.5 text-base text-[#79576D]">
                          {member.role}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* House info & policies */}
        {hasHouseInfo && (
          <section
            aria-label="Booking and house policies"
            className="mt-20"
          >
          <Card className="gap-0 rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-0 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0">
            <CardHeader className="border-b border-[#30262D]/8 bg-[#EFE4DF]/45 px-6 py-5">
              <span className="text-sm font-medium text-[#79576D]">
                House information
              </span>
              <CardTitle className="mt-1 text-2xl font-medium text-[#30262D]">
                Booking & house policies
              </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col gap-6 p-6">
              {cleanPolicyHtml && (
                <div
                  className="flex flex-col gap-2 text-base leading-[1.6] text-[#79576D] [&_strong]:font-medium [&_strong]:text-[#30262D]"
                  dangerouslySetInnerHTML={{ __html: cleanPolicyHtml }}
                />
              )}

              {cleanPolicyHtml && hasHouseTags && (
                <Separator className="bg-[#513449]/8" />
              )}

              {hasHouseTags && (
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {cuisineTags.length > 0 && (
                    <div>
                      <h3 className="mb-3 text-sm font-medium text-[#79576D]">
                        Cuisines & dietary
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {cuisineTags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-[6px] border border-[#30262D]/10 bg-[#F7F0ED] px-3 py-1 text-sm font-normal text-[#30262D]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.houseInfo.facilities.length > 0 && (
                    <div>
                      <h3 className="mb-3 text-sm font-medium text-[#79576D]">
                        Facilities
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {data.houseInfo.facilities.map((facility) => (
                          <span
                            key={facility}
                            className="rounded-[6px] border border-[#30262D]/10 bg-[#F7F0ED] px-3 py-1 text-sm font-normal text-[#30262D]"
                          >
                            {facility}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.houseInfo.paymentMethods.length > 0 && (
                    <div>
                      <h3 className="mb-3 text-sm font-medium text-[#79576D]">
                        Payment methods
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {data.houseInfo.paymentMethods.map((method) => (
                          <span
                            key={method}
                            className="rounded-[6px] border border-[#30262D]/10 bg-[#F7F0ED] px-3 py-1 text-sm font-normal text-[#30262D]"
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

      <Template2Footer data={data.chrome} />
    </div>
  );
}
