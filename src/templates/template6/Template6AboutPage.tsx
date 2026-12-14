"use client";

import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template6AboutData } from "./data";
import { Template6Footer } from "./Template6Footer";
import { Template6Header } from "./Template6Header";
import { Template6PageBanner } from "./Template6PageBanner";
import { Template6SectionHeading } from "./Template6SectionHeading";

interface Template6AboutPageProps {
  data: Template6AboutData;
}

export function Template6AboutPage({ data }: Template6AboutPageProps) {
  const cleanStoryHtml = sanitizeRichHtml(data.story.contentHtml);

  return (
    <div id="top" className="t6-root flex min-h-screen w-full flex-col bg-white">
      <Template6Header data={data.chrome} />

      <Template6PageBanner
        scriptEyebrow={data.story.eyebrow}
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="flex w-full flex-1 flex-col">
        {/* Our Story Section */}
        <section className="t6-pattern-light px-6 py-24 sm:px-10 lg:px-12">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {data.story.imageUrl && (
              <div className="lg:col-span-6">
                <div className="t6-zoom-frame overflow-hidden rounded-[10px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.story.imageUrl}
                    alt={data.story.title}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            )}

            <div
              className={
                data.story.imageUrl ? "lg:col-span-6 lg:pl-6" : "lg:col-span-12"
              }
            >
              <Template6SectionHeading
                scriptEyebrow={data.story.eyebrow}
                title={data.story.title}
                align="left"
              />
              {data.story.excerpt && (
                <p className="mt-5 text-base font-medium text-[#222222]">
                  {data.story.excerpt}
                </p>
              )}
              {cleanStoryHtml && (
                <div
                  className="mt-4 space-y-3 text-[15px] leading-[1.8] text-[#666666]"
                  dangerouslySetInnerHTML={{ __html: cleanStoryHtml }}
                />
              )}
              {data.cta && (
                <div className="mt-8">
                  <Button
                    asChild
                    className="h-11 rounded-[10px] bg-[#111111] px-8 text-xs font-normal tracking-widest text-white uppercase shadow-none hover:bg-[#ec1d25]"
                  >
                    <Link
                      href={data.cta.href}
                      className="inline-flex items-center gap-2"
                    >
                      <span>{data.cta.label}</span>
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Stats Band */}
        {data.story.stats.length > 0 && (
          <section className="w-full bg-[#222222] px-6 py-16 text-white sm:px-10 lg:px-12">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 text-center md:grid-cols-4">
              {data.story.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-4xl font-bold text-[#ec1d25] tabular-nums sm:text-5xl">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-xs font-bold tracking-widest text-[#999999] uppercase">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Team / Chef Section */}
        {data.team.members.length > 0 && (
          <section className="mx-auto w-full max-w-7xl px-6 py-24 sm:px-10 lg:px-12">
            <Template6SectionHeading
              scriptEyebrow={data.team.eyebrow}
              title={data.team.title}
              align="center"
              className="mb-16"
            />

            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {data.team.members.map((member) => (
                <div
                  key={member.name}
                  className="relative mt-12 rounded-[10px] border-2 border-[#e6e6e6] bg-white px-8 pt-20 pb-10 text-center"
                >
                  <div className="absolute -top-12 left-1/2 flex size-24 -translate-x-1/2 items-center justify-center overflow-hidden rounded-full border-4 border-[#ec1d25] bg-[#f6f4f0]">
                    {member.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={member.imageUrl}
                        alt={member.name}
                        loading="lazy"
                        className="size-full object-cover"
                      />
                    ) : (
                      <span className="t6-display text-2xl font-bold text-[#ec1d25]">
                        {member.initials}
                      </span>
                    )}
                  </div>

                  <h3 className="t6-display text-lg font-bold tracking-widest text-[#333333] uppercase">
                    {member.name}
                  </h3>
                  {member.role && (
                    <p className="mt-1 text-xs tracking-wider text-[#666666] uppercase">
                      {member.role}
                    </p>
                  )}
                  {member.bio && (
                    <p className="mt-5 text-sm leading-relaxed text-[#666666]">
                      {member.bio}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Testimonials */}
        {data.testimonials.items.length > 0 && (
          <section className="t6-pattern-light w-full px-6 py-24 sm:px-10 lg:px-12">
            <div className="mx-auto max-w-4xl text-center">
              <Template6SectionHeading
                scriptEyebrow={data.testimonials.eyebrow}
                title={data.testimonials.title}
                align="center"
                className="mb-12"
              />
              <Carousel opts={{ loop: data.testimonials.items.length > 1 }}>
                <CarouselContent>
                  {data.testimonials.items.map((item) => (
                    <CarouselItem key={item.id}>
                      <div className="flex flex-col items-center px-4 py-2">
                        <p className="max-w-2xl text-base leading-relaxed text-[#666666] sm:text-lg">
                          &ldquo;{item.quote}&rdquo;
                        </p>
                        <div className="mt-4 flex items-center gap-1 text-[#ec1d25]">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className="size-4 fill-[#ec1d25] text-[#ec1d25]"
                            />
                          ))}
                        </div>
                        <p className="mt-5 text-xs tracking-wider text-[#222222] uppercase">
                          {item.name} — {item.role}
                        </p>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                {data.testimonials.items.length > 1 && (
                  <div className="mt-6 flex justify-center gap-3">
                    <CarouselPrevious className="static translate-y-0 border-[#d9d9d9] bg-white text-[#222222] hover:border-[#ec1d25] hover:bg-[#ec1d25] hover:text-white" />
                    <CarouselNext className="static translate-y-0 border-[#d9d9d9] bg-white text-[#222222] hover:border-[#ec1d25] hover:bg-[#ec1d25] hover:text-white" />
                  </div>
                )}
              </Carousel>
            </div>
          </section>
        )}

        {/* Gallery Strip */}
        {data.gallery.length > 0 && (
          <section className="mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 lg:px-12">
            <Template6SectionHeading
              scriptEyebrow="Atmosphere"
              title="Gallery"
              align="center"
              className="mb-12"
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.gallery.map((item, idx) => (
                <div
                  key={`${item.src}-${idx}`}
                  className="t6-zoom-frame overflow-hidden rounded-[10px] bg-neutral-100"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <Template6Footer data={data.chrome} />
    </div>
  );
}
