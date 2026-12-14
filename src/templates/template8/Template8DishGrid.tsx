"use client";

import { useState } from "react";
import { BadgeCheck, UtensilsCrossed } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatTagLabel } from "@/shared/umarella-helpers";
import type { Template8MenuItemRow } from "./data";

interface Template8DishGridProps {
  items: Template8MenuItemRow[];
}

export function Template8DishGrid({ items }: Template8DishGridProps) {
  const [activeDish, setActiveDish] = useState<Template8MenuItemRow | null>(
    null
  );

  return (
    <>
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-2 lg:gap-x-8 lg:gap-y-10">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveDish(item)}
            className="group flex flex-col items-center border border-[#f3e6da] bg-white p-6 text-center transition-colors hover:border-[#d6ad86] sm:flex-row sm:items-stretch sm:p-0 sm:text-left"
          >
            {item.imageUrl ? (
              <span className="size-36 shrink-0 overflow-hidden rounded-full sm:h-auto sm:min-h-[172px] sm:w-44 sm:rounded-none">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </span>
            ) : (
              <span className="flex size-36 shrink-0 items-center justify-center rounded-full bg-[#f6f5f1] sm:h-auto sm:min-h-[172px] sm:w-44 sm:rounded-none">
                <UtensilsCrossed className="size-8 text-[#d6ad86]" />
              </span>
            )}

            <span className="mt-4 flex min-w-0 flex-1 flex-col justify-center sm:mt-0 sm:px-7 sm:py-5">
              <span className="flex items-start justify-between gap-3">
                <span className="t8-serif text-xl font-normal text-[#2c3033] uppercase transition-colors group-hover:text-[#d6ad86] sm:text-[22px]">
                  {item.name}
                </span>
                {item.offerLabel && (
                  <Badge className="shrink-0 rounded-none bg-[#d6ad86] text-[10px] font-medium text-white uppercase">
                    {item.offerLabel}
                  </Badge>
                )}
              </span>

              {item.description && (
                <span className="mt-2 line-clamp-2 block text-sm leading-relaxed text-[#555555]">
                  {item.description}
                </span>
              )}

              {item.priceLabel && (
                <span className="mt-4 block text-lg font-bold text-[#000000]">
                  {item.priceLabel}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>

      <Dialog
        open={Boolean(activeDish)}
        onOpenChange={(open) => {
          if (!open) setActiveDish(null);
        }}
      >
        {activeDish && (
          <DialogContent className="max-w-lg rounded-none border border-[#f3e6da] bg-white text-[#2c3033]">
            <DialogHeader>
              <DialogTitle className="t8-serif text-3xl text-[#2c3033]">
                {activeDish.name}
              </DialogTitle>
              {activeDish.description && (
                <DialogDescription className="text-sm leading-relaxed text-[#555555]">
                  {activeDish.description}
                </DialogDescription>
              )}
            </DialogHeader>

            {activeDish.imageUrl && (
              <div className="overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeDish.imageUrl}
                  alt={activeDish.name}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            )}

            {activeDish.priceLabel && (
              <p className="flex items-center gap-2 text-xl font-bold text-[#d6ad86]">
                <BadgeCheck className="size-5" />
                {activeDish.offerLabel
                  ? `${activeDish.priceLabel} · ${activeDish.offerLabel}`
                  : activeDish.priceLabel}
              </p>
            )}

            {activeDish.dietary.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {activeDish.dietary.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="rounded-none border-[#d6ad86]/50 text-xs text-[#2c3033]"
                  >
                    {formatTagLabel(tag)}
                  </Badge>
                ))}
              </div>
            )}
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
