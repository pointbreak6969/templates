"use client";

import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Template3VideoStoryData } from "./data";

interface Template3VideoStoryProps {
  data: Template3VideoStoryData;
}

export function Template3VideoStory({ data }: Template3VideoStoryProps) {
  const mainImage =
    data.images.main ?? data.images.topLeft ?? data.images.bottomRight;
  const topLeftImage = data.images.main ? data.images.topLeft : null;
  const bottomRightImage = data.images.main ? data.images.bottomRight : null;

  return (
    <section
      id="story"
      aria-label={data.title}
      className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-24 lg:px-12 lg:py-28"
    >
      <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12">
        <div
          className={`flex flex-col items-start ${
            mainImage ? "lg:col-span-6 lg:pr-8" : "lg:col-span-12"
          }`}
        >
          <p className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
            {data.eyebrow}
          </p>

          <h2
            style={{ fontFamily: "var(--font-template3-serif)" }}
            className="mt-3 max-w-lg text-4xl leading-[1.06] font-medium tracking-[-0.02em] text-[#183D32] sm:text-5xl lg:text-[56px]"
          >
            {data.title}
          </h2>

          <div className="mt-6 flex max-w-lg flex-col gap-4 text-[15px] leading-relaxed text-[#183D32]/80">
            {data.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {data.videoEmbedUrl && (
            <div className="mt-9">
              <Dialog>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="group flex items-center gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F4EBDD]"
                  >
                    <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#C6A15B] text-[#183D32] transition-transform duration-200 ease-out group-hover:scale-105 group-hover:bg-[#b58f48]">
                      <Play className="ml-0.5 size-6 fill-current stroke-[1.75]" />
                    </span>
                    <span>
                      <span
                        style={{ fontFamily: "var(--font-template3-serif)" }}
                        className="block text-2xl font-medium text-[#183D32]"
                      >
                        {data.watchLabel}
                      </span>
                      <span className="mt-0.5 block text-sm text-[#285C46]">
                        {data.watchCaption}
                      </span>
                    </span>
                  </button>
                </DialogTrigger>

                <DialogContent className="overflow-hidden border-[#183D32]/15 bg-[#FAF5EC] p-0 text-[#183D32] sm:max-w-3xl">
                  <DialogHeader className="border-b border-[#183D32]/10 px-6 py-4">
                    <DialogTitle
                      style={{ fontFamily: "var(--font-template3-serif)" }}
                      className="text-2xl font-medium text-[#183D32]"
                    >
                      {data.watchCaption}
                    </DialogTitle>
                    <DialogDescription className="text-[#285C46]">
                      {data.eyebrow}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="aspect-video w-full bg-[#183D32]">
                    <iframe
                      src={data.videoEmbedUrl}
                      title={data.watchCaption}
                      className="size-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="flex justify-end px-6 py-3">
                    <Button
                      asChild
                      variant="outline"
                      className="rounded-full border-[#285C46]/30 text-xs font-medium text-[#183D32] hover:border-[#C6A15B] hover:bg-[#C6A15B]"
                    >
                      <a
                        href={data.videoEmbedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open video in new tab
                      </a>
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </div>

        {mainImage && (
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-[560px] sm:pb-14 sm:pl-14">
              <div className="overflow-hidden rounded-2xl border border-[#183D32]/12 bg-[#EDE2CF] shadow-[0_24px_48px_rgba(24,61,50,0.12)]">

                <img
                  src={mainImage.src}
                  alt={mainImage.alt}
                  loading="lazy"
                  className="block aspect-[4/5] w-full object-cover"
                />
              </div>

              {topLeftImage && (
                <div className="pointer-events-none absolute top-10 left-0 hidden w-36 overflow-hidden rounded-xl border-4 border-[#FAF5EC] bg-[#EDE2CF] shadow-[0_16px_36px_rgba(24,61,50,0.16)] sm:block lg:w-44">
  
                  <img
                    src={topLeftImage.src}
                    alt={topLeftImage.alt}
                    loading="lazy"
                    className="block aspect-square w-full object-cover"
                  />
                </div>
              )}

              {bottomRightImage && (
                <div className="pointer-events-none absolute right-8 bottom-0 hidden w-40 overflow-hidden rounded-xl border-4 border-[#FAF5EC] bg-[#EDE2CF] shadow-[0_16px_36px_rgba(24,61,50,0.16)] sm:block lg:w-48">
  
                  <img
                    src={bottomRightImage.src}
                    alt={bottomRightImage.alt}
                    loading="lazy"
                    className="block aspect-[4/3] w-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
