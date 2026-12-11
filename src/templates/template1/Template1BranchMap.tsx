"use client";

import { ExternalLink, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { UmarellaBranch } from "@/shared/umarella-types";

interface Template1BranchMapProps {
  branches: UmarellaBranch[];
}

const FALLBACK_LOCATION = { latitude: 38.7103, longitude: -9.1369 };

function getEmbedUrl(branch: UmarellaBranch): string {
  if (branch.mapEmbedUrl) return branch.mapEmbedUrl;
  const { latitude, longitude } = branch.location ?? FALLBACK_LOCATION;
  return `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${latitude},${longitude}!6i15`;
}

export function Template1BranchMap({ branches }: Template1BranchMapProps) {
  const mappable = branches.filter((b) => b.mapEmbedUrl || b.location);
  if (mappable.length === 0) return null;

  return (
    <section aria-labelledby="contact-map-heading" className="w-full">
      <div className="mb-6 flex flex-col items-baseline justify-between gap-2 border-b border-neutral-900/8 pb-4 sm:flex-row">
        <h2
          id="contact-map-heading"
          style={{ fontFamily: "var(--font-template1-serif)" }}
          className="text-3xl font-normal text-neutral-900 sm:text-4xl"
        >
          Find us
        </h2>
        <span className="text-xs font-medium text-neutral-500">
          Interactive map
        </span>
      </div>

      <Tabs defaultValue={mappable[0].id} className="w-full">
        <TabsList
          variant="line"
          aria-label="Select branch map"
          className="mb-6 flex h-auto w-full flex-wrap justify-start gap-6 border-b border-neutral-900/8 bg-transparent p-0"
        >
          {mappable.map((branch) => (
            <TabsTrigger
              key={branch.id}
              value={branch.id}
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="relative h-auto flex-none rounded-none border-0 bg-transparent px-1 pt-1 pb-3 text-xl font-normal text-neutral-400 shadow-none transition-colors duration-200 after:bg-[#3f5973] group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-0 group-data-horizontal/tabs:after:h-[2px] data-active:bg-transparent data-active:text-neutral-900 data-active:shadow-none sm:text-2xl [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutral-700"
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
              <div className="overflow-hidden rounded-2xl border border-neutral-900/8 bg-neutral-100">
                <iframe
                  src={embedUrl}
                  title={`Google Map for ${branch.name}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="block aspect-[16/9] min-h-[320px] w-full border-0"
                />
              </div>

              <div className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <p className="inline-flex items-center gap-2 text-sm text-neutral-600">
                  <MapPin className="size-4 shrink-0 stroke-[1.5] text-[#3f5973]" />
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
                    className="h-9 rounded-full border-neutral-300 px-4 text-xs"
                  >
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="ml-2 size-4 stroke-[1.5]" />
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
