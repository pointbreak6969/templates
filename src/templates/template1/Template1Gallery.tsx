"use client";

import { PerspectiveGallery } from "@/components/ui/perspective-gallery";
import { template1Data } from "./data";

export function Template1Gallery() {
  const { gallery } = template1Data;

  return (
    <div id="gallery" className="w-full border-t border-neutral-200/80">
      <PerspectiveGallery
        eyebrow={gallery.eyebrow}
        title={gallery.title}
        description={gallery.description}
        items={gallery.items}
        className="bg-white py-24 text-neutral-900 sm:py-32"
        headingStyle={{ fontFamily: "var(--font-template1-serif)" }}
        headingClassName="text-5xl font-normal tracking-[-0.01em] text-neutral-900 sm:text-6xl lg:text-7xl"
      />
    </div>
  );
}
