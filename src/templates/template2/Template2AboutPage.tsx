import Link from "next/link";
import { Calendar, UtensilsCrossed } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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

  return (
    <div className="flex min-h-screen w-full flex-col bg-white text-[#231E41]">
      <Template2Header data={data.chrome} />

      <Template2PageBanner
        title={data.title}
        homeHref={data.chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-10 sm:py-16 lg:px-12">
        {/* Story split section */}
        <section
          aria-label="Our story"
          className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12"
        >
          {/* Left portrait + overlapping experience badge */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-[460px] pb-10 sm:pr-10">
              <div className="relative overflow-hidden bg-[#F3F4F8] shadow-[0_24px_48px_rgba(35,30,65,0.12)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.image.src}
                  alt={data.image.alt}
                  className="block aspect-[4/5] w-full object-cover"
                />
              </div>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-3 left-10 z-20 size-7 rounded-full border-[5px] border-white shadow-[0_6px_16px_rgba(35,30,65,0.12)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[54%] right-8 z-20 size-3.5 rounded-full bg-[#F5C332]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-16 -left-5 z-20 size-11 rounded-full bg-[#F5C332] shadow-sm"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 left-12 z-20 size-16 rounded-full border-[11px] border-white shadow-[0_10px_24px_rgba(35,30,65,0.12)]"
              />

              <Card className="absolute right-0 bottom-0 z-30 w-44 rounded-none border-0 bg-white p-2.5 shadow-[0_20px_50px_rgba(35,30,65,0.12)] ring-0 sm:w-48">
                <CardContent className="flex flex-col items-center justify-center border border-dashed border-[#E2E5EE] px-4 py-6 text-center">
                  <span className="text-4xl leading-none font-extrabold tracking-tight text-[#231E41] tabular-nums sm:text-5xl">
                    {data.experience.value}
                  </span>
                  <span className="mt-2.5 text-sm leading-snug font-semibold whitespace-pre-line text-[#231E41]">
                    {data.experience.label}
                  </span>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right copy */}
          <div className="flex flex-col items-start lg:col-span-6">
            <Badge
              variant="secondary"
              className="h-auto rounded-sm bg-[#F3F4F8] px-3 py-1.5 text-xs font-medium text-[#231E41]"
            >
              {data.eyebrow}
            </Badge>

            <h2 className="mt-5 text-3xl leading-[1.12] font-extrabold tracking-[-0.02em] text-[#231E41] sm:text-4xl lg:text-[42px]">
              {data.heading}
            </h2>

            {data.excerpt && (
              <p className="mt-5 text-base font-semibold text-[#231E41]">
                {data.excerpt}
              </p>
            )}

            {cleanStoryHtml && (
              <div
                className="mt-4 flex flex-col gap-3 text-[15px] leading-relaxed text-[#6F6F87] [&_h2]:mt-3 [&_h2]:text-lg [&_h2]:font-extrabold [&_h2]:text-[#231E41] [&_h3]:mt-2 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-[#231E41] [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-[#231E41]"
                dangerouslySetInnerHTML={{ __html: cleanStoryHtml }}
              />
            )}

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button
                asChild
                className="h-12 rounded-none bg-[#F5C332] px-7 text-sm font-semibold text-[#231E41] shadow-none transition-colors hover:bg-[#e7b524]"
              >
                <Link
                  href={`${data.chrome.homeHref}/menu`}
                  className="inline-flex items-center gap-2.5"
                >
                  <UtensilsCrossed className="size-4 stroke-[2]" />
                  <span>Explore Menu</span>
                </Link>
              </Button>

              {data.chrome.reserveHref && (
                <Button
                  asChild
                  variant="outline"
                  className="h-12 rounded-none border-[#E2E5EE] bg-white px-6 text-sm font-semibold text-[#231E41] shadow-none hover:border-[#231E41] hover:bg-[#F3F4F8]"
                >
                  <Link
                    href={data.chrome.reserveHref}
                    className="inline-flex items-center gap-2"
                  >
                    <Calendar className="size-4 stroke-[2]" />
                    <span>{data.chrome.reserveLabel}</span>
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </section>

        {/* Features / Strengths */}
        {data.features && (
          <section
            aria-label={data.features.title}
            className="mt-20 flex flex-col gap-8"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-6 w-1.5 bg-[#F5C332]" />
                <h2 className="text-2xl font-extrabold tracking-tight text-[#231E41] sm:text-3xl">
                  {data.features.title}
                </h2>
              </div>
              <p className="text-sm text-[#6F6F87]">{data.features.eyebrow}</p>
              <Separator className="mt-2 bg-[#ECEEF4]" />
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {data.features.items.map((item) => (
                <Card
                  key={item.title}
                  className="group gap-0 rounded-none border border-[#ECEEF4] bg-white p-6 shadow-[0_12px_32px_rgba(35,30,65,0.04)] ring-0 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:border-[#F5C332] hover:shadow-[0_18px_40px_rgba(35,30,65,0.1)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  {item.imageUrl && (
                    <div className="mb-5 flex size-14 items-center justify-center bg-[#231E41] p-3 transition-colors duration-200 group-hover:bg-[#F5C332]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt=""
                        className="size-full object-contain"
                      />
                    </div>
                  )}
                  <h3 className="text-lg font-extrabold text-[#231E41]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6F6F87]">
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
            className="mt-20 flex flex-col gap-8"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-6 w-1.5 bg-[#F5C332]" />
                <h2 className="text-2xl font-extrabold tracking-tight text-[#231E41] sm:text-3xl">
                  {data.team.title}
                </h2>
              </div>
              <Separator className="mt-2 bg-[#ECEEF4]" />
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {data.team.members.map((member) => (
                <Card
                  key={member.name}
                  className="group rounded-none border border-[#ECEEF4] bg-white p-0 shadow-[0_12px_32px_rgba(35,30,65,0.04)] ring-0 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:border-[#F5C332] hover:shadow-[0_18px_40px_rgba(35,30,65,0.1)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <CardContent className="flex items-center gap-4 p-6">
                    <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#F5C332] bg-[#F3F4F8] text-lg font-extrabold text-[#231E41]">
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
                      <p className="truncate text-lg font-extrabold text-[#231E41]">
                        {member.name}
                      </p>
                      {member.role && (
                        <Badge
                          variant="secondary"
                          className="mt-1.5 rounded-none bg-[#F3F4F8] px-2.5 py-0.5 text-xs font-semibold text-[#6F6F87]"
                        >
                          {member.role}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* House info & policies */}
        <section
          aria-label="Booking and house policies"
          className="mt-20"
        >
          <Card className="gap-0 rounded-none border border-[#ECEEF4] bg-white p-0 shadow-[0_12px_32px_rgba(35,30,65,0.04)] ring-0">
            <CardHeader className="border-b border-[#ECEEF4] bg-[#F3F4F8] px-6 py-5">
              <span className="text-xs font-bold tracking-wide text-[#6F6F87] uppercase">
                House information
              </span>
              <CardTitle className="mt-1 text-2xl font-extrabold text-[#231E41]">
                Booking & House Policies
              </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col gap-6 p-6 sm:p-8">
              {cleanPolicyHtml && (
                <div
                  className="flex flex-col gap-2 text-sm leading-relaxed text-[#6F6F87] [&_strong]:font-semibold [&_strong]:text-[#231E41]"
                  dangerouslySetInnerHTML={{ __html: cleanPolicyHtml }}
                />
              )}

              <Separator className="bg-[#ECEEF4]" />

              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                <div>
                  <h3 className="mb-3 text-xs font-bold tracking-wide text-[#231E41] uppercase">
                    Cuisines & Dietary
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {[
                      ...data.houseInfo.cuisines,
                      ...data.houseInfo.dietaryOptions,
                    ].map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="rounded-none border-[#E2E5EE] px-2.5 py-1 text-xs font-medium text-[#231E41]"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-xs font-bold tracking-wide text-[#231E41] uppercase">
                    Facilities
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {data.houseInfo.facilities.map((facility) => (
                      <Badge
                        key={facility}
                        variant="secondary"
                        className="rounded-none bg-[#F3F4F8] px-2.5 py-1 text-xs font-medium text-[#231E41]"
                      >
                        {facility}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-xs font-bold tracking-wide text-[#231E41] uppercase">
                    Payment Methods
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {data.houseInfo.paymentMethods.map((method) => (
                      <Badge
                        key={method}
                        className="rounded-none bg-[#F5C332] px-2.5 py-1 text-xs font-semibold text-[#231E41]"
                      >
                        {method}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      <Template2Footer data={data.chrome} />
    </div>
  );
}
