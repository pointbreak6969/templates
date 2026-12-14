"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Template8VideoBannerProps {
  backgroundImageUrl: string;
  embedUrl: string | null;
  caption: string;
}

export function Template8VideoBanner({
  backgroundImageUrl,
  embedUrl,
  caption,
}: Template8VideoBannerProps) {
  const [open, setOpen] = useState(false);

  if (!embedUrl) return null;

  return (
    <>
      <section
        aria-label={caption}
        className="relative isolate flex h-[360px] w-full items-center justify-center overflow-hidden bg-[#1c1a18] sm:h-[440px] lg:h-[520px]"
      >
        {backgroundImageUrl && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={backgroundImageUrl}
            alt={caption}
            loading="lazy"
            className="absolute inset-0 -z-20 size-full object-cover"
          />
        )}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/35" />

        <div className="px-6 text-center">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`Play ${caption}`}
            className="t8-play mx-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6ad86]"
          >
            <Play className="ml-1 size-7 fill-current" />
          </button>
        </div>
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl border-0 bg-[#1c1a18] p-4 text-white sm:p-6">
          <DialogHeader>
            <DialogTitle className="t8-serif text-2xl text-white">
              {caption}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Video preview for {caption}
            </DialogDescription>
          </DialogHeader>
          <div className="aspect-video w-full overflow-hidden bg-black">
            <iframe
              src={embedUrl}
              title={caption}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="size-full border-0"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
