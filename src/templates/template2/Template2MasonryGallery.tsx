"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, Expand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Template2GalleryData, Template2GalleryItem } from "./data";

const ASPECT_CLASSES: Record<Template2GalleryItem["aspect"], string> = {
  tall: "aspect-[3/4]",
  portrait: "aspect-[4/5]",
  square: "aspect-square",
  landscape: "aspect-[4/3]",
};

interface Template2MasonryGalleryProps {
  data: Template2GalleryData;
}

export function Template2MasonryGallery({
  data,
}: Template2MasonryGalleryProps) {
  const [selectedItem, setSelectedItem] =
    useState<Template2GalleryItem | null>(null);

  if (data.items.length === 0) return null;

  return (
    <section
      id="gallery"
      aria-label={data.heading}
      className="mx-auto w-full max-w-7xl border-t border-[#30262D]/8 px-6 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28"
    >
      {/* Header row */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col items-start">
          <h2 className="text-3xl leading-[1.15] font-medium tracking-[-0.02em] text-[#30262D] sm:text-4xl lg:text-[44px]">
            {data.heading}
          </h2>
          <p className="mt-3 max-w-md text-base leading-[1.6] text-[#79576D] sm:text-lg">
            {data.subtitle}
          </p>
        </div>

        {data.ctaHref && (
          <Button
            asChild
            variant="outline"
            className="h-10 w-fit rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] px-4 text-base font-medium text-[#30262D] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#EFE4DF]"
          >
            <Link
              href={data.ctaHref}
              className="inline-flex items-center gap-2"
            >
              <Calendar className="size-4 stroke-[1.5] text-[#79576D]" />
              <span>{data.ctaLabel}</span>
            </Link>
          </Button>
        )}
      </div>

      {/* Multi-column masonry layout */}
      <div className="mt-10 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
        {data.items.map((item) => (
          <Card
            key={item.id}
            className="group break-inside-avoid gap-0 overflow-hidden rounded-[14px] border border-[#30262D]/8 bg-[#FCF9F7] p-2 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0 transition-colors duration-150 ease-[var(--t2-ease)] hover:border-[#30262D]/16"
          >
            <button
              type="button"
              onClick={() => setSelectedItem(item)}
              aria-label={`View ${item.alt}`}
              className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A6A8]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F7]"
            >
              <div
                className={cn(
                  "w-full overflow-hidden rounded-[6px] bg-[#EFE4DF]",
                  ASPECT_CLASSES[item.aspect]
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="block size-full object-cover"
                />
              </div>

              <div className="flex items-center justify-between gap-3 px-2 pt-2.5 pb-1">
                <span className="truncate text-sm font-medium text-[#79576D]">
                  {item.alt}
                </span>
                <Expand className="size-4 shrink-0 stroke-[1.5] text-[#79576D] transition-colors duration-150 ease-[var(--t2-ease)] group-hover:text-[#30262D]" />
              </div>
            </button>
          </Card>
        ))}
      </div>

      {/* Lightbox dialog */}
      <Dialog
        open={Boolean(selectedItem)}
        onOpenChange={(open) => {
          if (!open) setSelectedItem(null);
        }}
      >
        <DialogContent className="max-w-3xl gap-3 rounded-[16px] border border-[#30262D]/10 bg-[#FCF9F7] p-3 text-[#30262D] shadow-[0_8px_24px_rgba(48,38,45,0.08)] ring-0 sm:max-w-3xl">
          {selectedItem && (
            <>
              <div className="overflow-hidden rounded-[8px] bg-[#EFE4DF]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedItem.src}
                  alt={selectedItem.alt}
                  className="max-h-[75vh] w-full object-cover"
                />
              </div>
              <div className="px-2 pb-1">
                <DialogTitle className="text-lg font-medium text-[#30262D]">
                  {selectedItem.alt}
                </DialogTitle>
                <DialogDescription className="mt-0.5 text-sm text-[#79576D]">
                  {data.eyebrow}
                </DialogDescription>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
