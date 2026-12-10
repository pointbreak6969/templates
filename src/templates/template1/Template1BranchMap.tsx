"use client";

import { ExternalLink, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { UmarellaBranch } from "@/shared/umarella-types";

interface Template1BranchMapProps {
  branches: UmarellaBranch[];
}

function getEmbedUrl(branch: UmarellaBranch): string | null {
  if (branch.mapEmbedUrl) return branch.mapEmbedUrl;
  if (!branch.location) return null;

  const { latitude, longitude } = branch.location;
  const delta = 0.008;
  const minLng = (longitude - delta).toFixed(6);
  const minLat = (latitude - delta * 0.6).toFixed(6);
  const maxLng = (longitude + delta).toFixed(6);
  const maxLat = (latitude + delta * 0.6).toFixed(6);

  return `https://www.openstreetmap.org/export/embed.html?bbox=${minLng}%2C${minLat}%2C${maxLng}%2C${maxLat}&layer=mapnik&marker=${latitude}%2C${longitude}`;
}

export function Template1BranchMap({ branches }: Template1BranchMapProps) {
  const mappable = branches.filter((b) => b.mapEmbedUrl || b.location);
  if (mappable.length === 0) return null;

  return (
    <section aria-labelledby="contact-map-heading" className="w-full">
      <div className="mb-6 flex flex-col items-baseline justify-between gap-2 border-b border-neutral-200 pb-4 sm:flex-row">
        <h2
          id="contact-map-heading"
          style={{ fontFamily: "var(--font-template1-serif)" }}
          className="text-3xl font-normal tracking-[-0.01em] text-neutral-900 sm:text-4xl"
        >
          Find Us
        </h2>
        <span className="text-xs font-medium tracking-[0.16em] text-neutral-500 uppercase">
          Interactive Map
        </span>
      </div>

      <Tabs defaultValue={mappable[0].id} className="w-full">
        <TabsList
          variant="line"
          aria-label="Select branch map"
          className="mb-6 flex h-auto w-full flex-wrap justify-start gap-6 border-b border-neutral-200 bg-transparent p-0"
        >
          {mappable.map((branch) => (
            <TabsTrigger
              key={branch.id}
              value={branch.id}
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="relative h-auto flex-none rounded-none border-0 bg-transparent px-1 pt-1 pb-3 text-xl font-normal tracking-[-0.01em] text-neutral-400 shadow-none transition-colors duration-200 after:bg-[#3f5973] group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-0 group-data-horizontal/tabs:after:h-[2px] data-active:bg-transparent data-active:text-neutral-900 data-active:shadow-none sm:text-2xl [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutral-700"
            >
              {branch.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {mappable.map((branch) => {
          const embedUrl = getEmbedUrl(branch);
          const googleMapsUrl = branch.location
            ? `https://www.google.com/maps?q=${branch.location.latitude},${branch.location.longitude}`
            : null;

          return (
            <TabsContent key={branch.id} value={branch.id} className="mt-0">
              <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
                {embedUrl && (
                  <iframe
                    src={embedUrl}
                    title={`Map for ${branch.name}`}
                    loading="lazy"
                    className="block aspect-[16/8] min-h-[320px] w-full border-0"
                  />
                )}
              </div>

              <div className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <p className="inline-flex items-center gap-2 text-sm text-neutral-600">
                  <MapPin className="size-4 shrink-0 text-[#4b6a88]" />
                  <span>
                    {branch.name} · {branch.address.line1}
                    {branch.address.line2 ? `, ${branch.address.line2}` : ""},{" "}
                    {branch.address.postalCode} {branch.address.city}
                  </span>
                </p>

                {googleMapsUrl && (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="rounded-full border-neutral-300 text-xs"
                  >
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="ml-1.5 size-3" />
                    </a>
                  </Button>
                )}
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </section>
  );
}
