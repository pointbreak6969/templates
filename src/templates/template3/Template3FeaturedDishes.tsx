import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Template3FeaturedDish } from "./data";

interface Template3FeaturedDishesProps {
  eyebrow: string;
  title: string;
  items: Template3FeaturedDish[];
}

export function Template3FeaturedDishes({
  eyebrow,
  title,
  items,
}: Template3FeaturedDishesProps) {
  if (items.length === 0) return null;

  return (
    <section
      id="dishes"
      aria-label={title}
      className="mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 sm:py-28 lg:px-12"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
          {eyebrow}
        </p>
        <h2
          style={{ fontFamily: "var(--font-template3-serif)" }}
          className="mt-3 text-4xl leading-tight font-medium tracking-[-0.02em] text-[#183D32] sm:text-5xl"
        >
          {title}
        </h2>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
        {items.map((dish) => (
          <Card
            key={dish.id}
            className="group rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-[0_12px_36px_rgba(24,61,50,0.06)] ring-0 transition-shadow duration-300 hover:shadow-[0_20px_48px_rgba(24,61,50,0.1)]"
          >
            <CardContent className="flex h-full flex-col items-center px-7 py-10 text-center">
              {dish.imageUrl && (
                <div className="relative size-48 overflow-hidden rounded-full border-2 border-[#C6A15B]/35 bg-[#EDE2CF] sm:size-52">

                  <img
                    src={dish.imageUrl}
                    alt={dish.imageAlt}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
                  />
                </div>
              )}

              <div className="mt-7 flex items-center gap-2">
                <span className="text-xs font-medium tracking-wide text-[#285C46] uppercase">
                  {dish.category}
                </span>
                {dish.badgeText && (
                  <Badge
                    variant="secondary"
                    className="rounded-full bg-[#C6A15B]/25 px-2.5 py-0.5 text-[11px] font-medium text-[#183D32]"
                  >
                    {dish.badgeText}
                  </Badge>
                )}
              </div>

              <h3
                style={{ fontFamily: "var(--font-template3-serif)" }}
                className="mt-3 text-3xl leading-snug font-medium text-[#183D32]"
              >
                {dish.name}
              </h3>

              <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                <span className="text-sm font-semibold text-[#183D32]">
                  {dish.price}
                </span>
                {dish.originalPrice && (
                  <span className="text-xs text-[#183D32]/45 line-through">
                    {dish.originalPrice}
                  </span>
                )}
              </div>

              <p className="mt-3 line-clamp-2 max-w-xs text-sm leading-relaxed text-[#183D32]/75">
                {dish.description}
              </p>

              {dish.href && (
                <div className="mt-auto pt-7">
                  <Button
                    asChild
                    variant="outline"
                    className="h-10 rounded-full border-[#285C46]/30 bg-transparent px-6 text-xs font-medium tracking-wide text-[#183D32] transition-colors hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#183D32]"
                  >
                    <Link href={dish.href} className="inline-flex items-center gap-2">
                      <span>Explore Menu</span>
                      <ArrowRight className="size-3.5 stroke-[1.75]" />
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
