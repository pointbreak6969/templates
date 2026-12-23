"use client";

import { Quote } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template4AboutData } from "./data";
import { Template4CtaBanner } from "./Template4CtaBanner";
import { Template4Footer } from "./Template4Footer";
import { Template4Header } from "./Template4Header";
import { Template4PageBanner } from "./Template4PageBanner";
import { Template4SectionHeading } from "./Template4SectionHeading";

interface Template4AboutPageProps {
  data: Template4AboutData;
}

export function Template4AboutPage({ data }: Template4AboutPageProps) {
  const cleanStoryHtml = sanitizeRichHtml(data.story.contentHtml);

  return (
    <div id="top" className="min-h-screen w-full bg-white text-[#666666]">
      <Template4Header data={data.chrome} />

      <Template4PageBanner
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="flex w-full flex-col">
        {/* Story Split */}
        <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-6 py-20 lg:grid-cols-12">
          {data.story.imageUrl && (
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] overflow-hidden bg-[#fafafa]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.story.imageUrl}
                  alt={data.story.title}
                  className="size-full object-cover"
                />
              </div>
            </div>
          )}

          <div
            className={
              data.story.imageUrl ? "lg:col-span-6 lg:pl-4" : "lg:col-span-12"
            }
          >
            <Template4SectionHeading
              eyebrow={data.story.eyebrow}
              title={data.story.title}
              align="left"
            />
            {data.story.excerpt && (
              <p className="mt-5 text-base font-medium text-black/80">
                {data.story.excerpt}
              </p>
            )}
            {cleanStoryHtml && (
              <div
                className="mt-4 space-y-3 text-[15px] leading-[1.85] text-[#666666]"
                dangerouslySetInnerHTML={{ __html: cleanStoryHtml }}
              />
            )}
          </div>
        </section>

        {/* Stats Band */}
        {data.story.stats.length > 0 && (
          <section className="w-full bg-[#1a1a1a] px-6 py-14 text-white">
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 sm:grid-cols-4">
              {data.story.stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-3xl font-black text-[#e52b34] tabular-nums sm:text-4xl">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs font-medium tracking-wider text-white/75 uppercase">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Testimonials */}
        {data.testimonials.length > 0 && (
          <section className="w-full bg-[#1a1a1a] px-6 py-20 text-white">
            <div className="mx-auto max-w-3xl">
              <Template4SectionHeading
                eyebrow="Testimony"
                title="Happy Customer"
                tone="light"
                className="mb-10"
              />
              <Carousel opts={{ loop: true }}>
                <CarouselContent>
                  {data.testimonials.map((item) => (
                    <CarouselItem key={item.id}>
                      <div className="flex flex-col items-center px-6 text-center">
                        <Quote className="mb-4 size-7 text-[#e52b34]" />
                        <p className="text-lg leading-relaxed text-white/90">
                          &ldquo;{item.quote}&rdquo;
                        </p>
                        <p className="mt-5 font-semibold text-white">
                          {item.name}
                        </p>
                        <span className="text-xs tracking-wider text-white/60 uppercase">
                          {item.role}
                        </span>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="-left-2 border-white/25 bg-black/40 text-white hover:bg-[#e52b34] hover:text-white" />
                <CarouselNext className="-right-2 border-white/25 bg-black/40 text-white hover:bg-[#e52b34] hover:text-white" />
              </Carousel>
            </div>
          </section>
        )}

        {data.cta && (
          <Template4CtaBanner
            title={data.cta.title}
            buttonLabel={data.cta.buttonLabel}
            buttonHref={data.cta.buttonHref}
          />
        )}
      </main>
      <Template4Footer data={data.chrome} />
    </div>
  );
}
