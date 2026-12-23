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

function renderBranchMapPanel(branch: UmarellaBranch) {
  const embedUrl = getEmbedUrl(branch);
  const googleMapsUrl = branch.location
    ? `https://www.google.com/maps?q=${branch.location.latitude},${branch.location.longitude}`
    : null;

  return (
    <>
      <div className="overflow-hidden rounded-[2rem] border border-neutral-900/10 bg-neutral-100 shadow-[0_24px_70px_-40px_rgba(17,20,24,0.28)]">
        <iframe
          src={embedUrl}
          title={`Google Map for ${branch.name}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="block aspect-[16/9] min-h-[340px] w-full border-0 grayscale-[0.2] contrast-[0.98] sm:min-h-[420px]"
        />
      </div>

      <div className="mt-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="inline-flex items-center gap-2.5 text-sm text-neutral-600">
          <MapPin className="size-4 shrink-0 stroke-[1.6] text-[#3f5973]" />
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
            className="h-10 shrink-0 rounded-full border-neutral-900/20 bg-white px-5 text-xs font-medium text-neutral-950 hover:border-neutral-950 hover:bg-[#14171a] hover:text-white"
          >
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="ml-2 size-3.5 stroke-[1.6]" />
            </a>
          </Button>
        )}
      </div>
    </>
  );
}

export function Template1BranchMap({ branches }: Template1BranchMapProps) {
  const mappable = branches.filter((b) => b.mapEmbedUrl || b.location);
  if (mappable.length === 0) return null;

  return (
    <section aria-labelledby="contact-map-heading" className="w-full">
      <div className="mb-8 flex flex-col items-baseline justify-between gap-2 border-b border-neutral-900/10 pb-5 sm:flex-row">
        <h2
          id="contact-map-heading"
          style={{ fontFamily: "var(--font-template1-serif)" }}
          className="text-4xl font-normal tracking-[-0.025em] text-neutral-950 sm:text-5xl"
        >
          Find us
        </h2>
        <span className="text-sm text-neutral-500">Interactive map</span>
      </div>

      {mappable.length === 1 ? (
        renderBranchMapPanel(mappable[0])
      ) : (
        <Tabs defaultValue={mappable[0].id} className="w-full">
          <TabsList
            variant="line"
            aria-label="Select branch map"
            className="mb-8 flex h-auto w-full flex-wrap justify-start gap-6 border-b border-neutral-900/10 bg-transparent p-0 sm:gap-10"
          >
            {mappable.map((branch) => (
              <TabsTrigger
                key={branch.id}
                value={branch.id}
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className="relative h-auto flex-none rounded-none border-0 bg-transparent px-1 pt-1 pb-4 text-xl font-normal text-neutral-400 shadow-none transition-colors duration-200 after:bg-[#3f5973] group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-0 group-data-horizontal/tabs:after:h-[2px] data-active:bg-transparent data-active:text-neutral-950 data-active:shadow-none sm:text-2xl [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutral-700"
              >
                {branch.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {mappable.map((branch) => (
            <TabsContent key={branch.id} value={branch.id} className="mt-0">
              {renderBranchMapPanel(branch)}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </section>
  );
}
