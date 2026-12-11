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
    <div id="gallery" className="w-full border-t border-neutral-900/8">
      <PerspectiveGallery
        eyebrow={eyebrow}
        title={title}
        description={description}
        items={items}
        className="bg-white py-20 text-neutral-900 sm:py-28"
        headingStyle={{ fontFamily: "var(--font-template1-serif)" }}
        headingClassName="text-5xl font-normal tracking-[-0.02em] text-neutral-900 sm:text-6xl lg:text-7xl"
      />
    </div>
  );
}
