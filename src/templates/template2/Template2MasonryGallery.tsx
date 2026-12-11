"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, Expand } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
      className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-24 lg:px-12 lg:py-28"
    >
      {/* Header row */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col items-start">
          <Badge
            variant="secondary"
            className="h-auto rounded-sm bg-[#F3F4F8] px-3 py-1.5 text-xs font-medium text-[#231E41]"
          >
            {data.eyebrow}
          </Badge>
          <h2 className="mt-4 text-3xl leading-[1.12] font-extrabold tracking-[-0.02em] text-[#231E41] sm:text-4xl lg:text-[42px]">
            {data.heading}
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#6F6F87]">
            {data.subtitle}
          </p>
        </div>

        {data.ctaHref && (
          <Button
            asChild
            className="h-12 w-fit rounded-none bg-[#F5C332] px-6 text-sm font-semibold text-[#231E41] shadow-none transition-colors hover:bg-[#e7b524]"
          >
            <Link
              href={data.ctaHref}
              className="inline-flex items-center gap-2.5"
            >
              <Calendar className="size-4 stroke-[2]" />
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
            className="group break-inside-avoid gap-0 overflow-hidden rounded-none border-0 bg-white p-0 shadow-[0_12px_32px_rgba(35,30,65,0.06)] ring-0"
          >
            <button
              type="button"
              onClick={() => setSelectedItem(item)}
              aria-label={`View ${item.alt}`}
              className={cn(
                "relative block w-full overflow-hidden bg-neutral-100 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C332] focus-visible:ring-offset-2",
                ASPECT_CLASSES[item.aspect]
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="block size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
              />

              <div className="pointer-events-none absolute inset-0 flex items-end justify-between bg-gradient-to-t from-[#231E41]/75 via-[#231E41]/15 to-transparent p-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="text-sm font-semibold text-white">
                  {item.alt}
                </span>
                <span className="flex size-9 shrink-0 items-center justify-center bg-[#F5C332] text-[#231E41]">
                  <Expand className="size-4 stroke-[2]" />
                </span>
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
        <DialogContent className="max-w-3xl gap-3 rounded-none border border-[#ECEEF4] bg-white p-3 text-[#231E41] shadow-[0_24px_60px_rgba(35,30,65,0.2)] ring-0 sm:max-w-3xl">
          {selectedItem && (
            <>
              <div className="overflow-hidden bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedItem.src}
                  alt={selectedItem.alt}
                  className="max-h-[75vh] w-full object-cover"
                />
              </div>
              <div className="px-1 pb-1">
                <DialogTitle className="text-base font-bold text-[#231E41]">
                  {selectedItem.alt}
                </DialogTitle>
                <DialogDescription className="mt-0.5 text-xs text-[#6F6F87]">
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
