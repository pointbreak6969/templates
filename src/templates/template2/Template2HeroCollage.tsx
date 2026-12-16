import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Template2HeroDish } from "./data";

interface Template2HeroCollageProps {
  heroImage?: {
    src: string;
    alt: string;
  } | null;
  dishes: Template2HeroDish[];
  menuHref?: string | null;
  callouts?: {
    top: string;
    bottom: string;
  };
}

/**
 * Framed dining-room photograph paired with a grounded menu preview card
 * listing today's featured dishes from the grill.
 */
export function Template2HeroCollage({
  heroImage,
  dishes,
  menuHref,
}: Template2HeroCollageProps) {
  const leadImage = heroImage?.src
    ? heroImage
    : dishes[0]
      ? { src: dishes[0].imageUrl, alt: dishes[0].alt }
      : null;

  const previewDishes = dishes.slice(0, 3);

  return (
    <div className="flex flex-col gap-4">
      {leadImage && (
        <div className="rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-2 shadow-[0_8px_24px_rgba(48,38,45,0.06)]">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[#EFE4DF]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={leadImage.src}
              alt={leadImage.alt}
              className="block size-full object-cover"
            />
          </div>
        </div>
      )}

      {previewDishes.length > 0 && (
        <Card className="gap-0 rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-4 shadow-[0_1px_2px_rgba(48,38,45,0.05)] ring-0">
          <div className="flex items-center justify-between border-b border-[#30262D]/8 pb-3">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-[#C9A6A8]"
              />
              <span className="text-sm font-medium text-[#79576D]">
                Tonight from the grill
              </span>
            </div>
            {menuHref && (
              <Link
                href={menuHref}
                className="text-sm font-medium text-[#513449] transition-colors duration-150 ease-[var(--t2-ease)] hover:text-[#79576D]"
              >
                See all dishes
              </Link>
            )}
          </div>

          <div
            className={`mt-3 grid grid-cols-1 gap-3 ${
              previewDishes.length === 1
                ? "sm:grid-cols-1"
                : previewDishes.length === 2
                  ? "sm:grid-cols-2"
                  : "sm:grid-cols-3"
            }`}
          >
            {previewDishes.map((dish) => (
              <div
                key={dish.id}
                className="flex items-center gap-3 rounded-[8px] bg-[#F7F0ED] p-2"
              >
                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[4px] bg-[#EFE4DF]">
                  {dish.imageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={dish.imageUrl}
                      alt={dish.alt}
                      className="block size-full object-cover"
                    />
                  ) : (
                    <UtensilsCrossed className="size-4 stroke-[1.5] text-[#79576D]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-medium text-[#30262D]">
                    {dish.name}
                  </p>
                  {dish.price && (
                    <p className="mt-0.5 text-sm text-[#79576D] tabular-nums">
                      {dish.price}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
