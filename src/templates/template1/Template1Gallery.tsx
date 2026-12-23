"use client";

import {
  PerspectiveGallery,
  type GalleryItem,
} from "@/components/ui/perspective-gallery";

interface Template1GalleryProps {
  eyebrow: string;
  title: string;
  description: string;
  items: GalleryItem[];
}

export function Template1Gallery({
  eyebrow,
  title,
  description,
  items,
}: Template1GalleryProps) {
  if (items.length === 0) return null;

  return (
    <div id="gallery" className="w-full border-t border-neutral-900/8 bg-white">
      <PerspectiveGallery
        eyebrow={eyebrow}
        title={title}
        description={description}
        items={items}
        className="bg-white py-24 text-neutral-950 sm:py-32 lg:py-36"
        headingStyle={{ fontFamily: "var(--font-template1-serif)" }}
        headingClassName="text-[clamp(2.4rem,4.6vw,4.6rem)] font-normal tracking-[-0.025em] text-neutral-950"
      />
    </div>
  );
}
