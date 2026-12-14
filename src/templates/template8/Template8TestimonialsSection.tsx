import { Star } from "lucide-react";
import type { Template8TestimonialItem } from "./data";
import { Template8SectionHeading } from "./Template8SectionHeading";

interface Template8TestimonialsSectionProps {
  eyebrow: string;
  title: string;
  items: Template8TestimonialItem[];
  className?: string;
}

export function Template8TestimonialsSection({
  eyebrow,
  title,
  items,
  className,
}: Template8TestimonialsSectionProps) {
  if (items.length === 0) return null;

  return (
    <section className={className ?? "w-full bg-white py-20 lg:py-28"}>
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
        <Template8SectionHeading
          eyebrow={eyebrow}
          title={title}
          className="mb-14"
        />
      </div>

      <div className="mx-auto flex max-w-7xl snap-x snap-mandatory gap-6 overflow-x-auto scroll-pl-6 px-6 pb-3 sm:scroll-pl-10 sm:px-10 lg:scroll-pl-12 lg:px-12">
        {items.map((item, idx) => (
          <article
            key={item.id}
            className={`t8-review-card ${idx === 1 ? "is-featured" : ""} w-[285px] shrink-0 snap-start sm:w-[360px]`}
          >
            <div className="t8-review-bubble px-7 py-6">
              <p className="line-clamp-4 text-[15px] leading-[1.8] text-[#555555]">
                {item.quote}
              </p>
            </div>

            <div className="mt-8 flex items-center gap-4 pl-2">
              <div className="size-13 shrink-0 overflow-hidden rounded-full border border-[#f3e6da] bg-[#f6f5f1]">
                {item.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    loading="lazy"
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-sm font-semibold text-[#d6ad86]">
                    {item.initials}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <h4 className="truncate text-sm font-semibold tracking-wider text-[#2c3033] uppercase">
                  {item.name}
                </h4>
                <p className="mt-0.5 truncate text-xs text-[#7f7f7f]">
                  {item.role}
                </p>
                <div className="mt-1.5 flex gap-1">
                  {Array.from({ length: 5 }).map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      className="size-3.5 fill-[#ffb830] text-[#ffb830]"
                    />
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
