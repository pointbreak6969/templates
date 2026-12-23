"use client";

import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template5AboutData } from "./data";
import { Template5Footer } from "./Template5Footer";
import { Template5Header } from "./Template5Header";
import { Template5PageBanner } from "./Template5PageBanner";
import { Template5SectionHeading } from "./Template5SectionHeading";

interface Template5AboutPageProps {
  data: Template5AboutData;
}

export function Template5AboutPage({ data }: Template5AboutPageProps) {
  const cleanStoryHtml = sanitizeRichHtml(data.story.contentHtml);

  return (
    <div id="top" className="t5-root flex min-h-screen w-full flex-col bg-white">
      <Template5Header data={data.chrome} />

      <Template5PageBanner
        eyebrow={data.story.eyebrow}
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="flex w-full flex-1 flex-col">
        {/* Story Split */}
        <section className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 sm:px-10 lg:grid-cols-12 lg:px-12">
          {data.story.imageUrl && (
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[8px] bg-[#f7f7fd]">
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
            <Template5SectionHeading
              eyebrow={data.story.eyebrow}
              title={data.story.title}
              align="left"
            />
            {data.story.excerpt && (
              <p className="mt-5 text-base font-medium text-[#212025]">
                {data.story.excerpt}
              </p>
            )}
            {cleanStoryHtml && (
              <div
                className="mt-4 space-y-3 text-base leading-[1.8] font-light text-[#5c5c5c]"
                dangerouslySetInnerHTML={{ __html: cleanStoryHtml }}
              />
            )}
            {data.cta && (
              <div className="mt-8">
                <Button
                  asChild
                  className="h-12 rounded-[6px] bg-[#ff5600] px-8 text-sm font-medium text-white shadow-none hover:bg-[#e74d00]"
                >
                  <Link href={data.cta.href} className="inline-flex items-center gap-2">
                    <span>{data.cta.label}</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* Stats Band */}
        {data.story.stats.length > 0 && (
          <section className="w-full bg-[#16161a] px-6 py-16 text-white sm:px-10 lg:px-12">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 text-center md:grid-cols-4">
              {data.story.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="t5-heading text-4xl font-bold text-[#ff5600] tabular-nums sm:text-5xl">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-xs tracking-widest text-white/75 uppercase">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Guest Testimonials */}
        {data.testimonials.items.length > 0 && (
          <section className="mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 lg:px-12">
            <Template5SectionHeading
              eyebrow={data.testimonials.eyebrow}
              title={data.testimonials.title}
              align="center"
              className="mb-12"
            />

            <Carousel opts={{ loop: true }} className="mx-auto max-w-4xl">
              <CarouselContent>
                {data.testimonials.items.map((item) => (
                  <CarouselItem key={item.id}>
                    <Card className="rounded-[10px] border border-neutral-200 bg-[#f7f7fd] shadow-none ring-0">
                      <CardContent className="flex flex-col items-center px-8 py-12 text-center sm:px-14">
                        <Quote className="mb-5 size-8 text-[#ff5600]" />
                        <p className="text-base leading-relaxed text-[#212025] sm:text-lg">
                          &ldquo;{item.quote}&rdquo;
                        </p>
                        <div className="mt-6">
                          <p className="t5-heading text-lg font-bold text-[#212025]">
                            {item.name}
                          </p>
                          <p className="text-xs font-medium text-[#7e7e7e]">
                            {item.role}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </CarouselItem>
                ))}
              </CarouselContent>
              {data.testimonials.items.length > 1 && (
                <div className="mt-6 flex justify-center gap-3">
                  <CarouselPrevious className="static translate-y-0 border-neutral-300 text-[#212025] hover:border-[#ff5600] hover:bg-[#ff5600] hover:text-white" />
                  <CarouselNext className="static translate-y-0 border-neutral-300 text-[#212025] hover:border-[#ff5600] hover:bg-[#ff5600] hover:text-white" />
                </div>
              )}
            </Carousel>
          </section>
        )}
      </main>

      <Template5Footer data={data.chrome} />
    </div>
  );
}
