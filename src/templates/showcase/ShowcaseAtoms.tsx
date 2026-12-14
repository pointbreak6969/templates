import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ShowcaseImage } from "./restaurant-showcase";

export function Stars({
  rating,
  className,
  filledClassName = "fill-current",
  emptyClassName = "opacity-30",
}: {
  rating: number;
  className?: string;
  filledClassName?: string;
  emptyClassName?: string;
}) {
  const rounded = Math.round(rating);
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          strokeWidth={1.5}
          className={cn(
            "size-3.5",
            index < rounded ? filledClassName : emptyClassName
          )}
        />
      ))}
    </span>
  );
}

export function imageAt(
  images: ShowcaseImage[],
  index: number,
  fallbackAlt: string
): ShowcaseImage | null {
  if (images.length === 0) return null;
  const image = images[index % images.length];
  return image ? { ...image, alt: image.alt || fallbackAlt } : null;
}

export function ThemeLink({
  href,
  children,
  className,
  iconClassName,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-1.5 text-sm font-medium",
        className
      )}
    >
      <span className="showcase-theme-link">{children}</span>
      <ArrowUpRight
        aria-hidden="true"
        strokeWidth={1.75}
        className={cn(
          "size-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
          iconClassName
        )}
      />
    </Link>
  );
}
