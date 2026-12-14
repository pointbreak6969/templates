import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Template3ExperienceItem } from "./data";

interface Template3ExperiencesProps {
  eyebrow: string;
  title: string;
  items: Template3ExperienceItem[];
}

export function Template3Experiences({
  eyebrow,
  title,
  items,
}: Template3ExperiencesProps) {
  if (items.length === 0) return null;

  return (
    <section
      id="experiences"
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

      <div className="mt-16 grid grid-cols-1 gap-x-8 gap-y-24 pt-12 md:grid-cols-3 md:gap-y-12">
        {items.map((item) => (
          <Card
            key={item.id}
            className={`group relative overflow-visible rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] pb-8 shadow-[0_12px_36px_rgba(24,61,50,0.06)] ring-0 transition-shadow duration-300 hover:shadow-[0_20px_48px_rgba(24,61,50,0.1)] ${
              item.imageUrl ? "pt-20" : "pt-8"
            }`}
          >
            {item.imageUrl && (
              <div className="absolute -top-16 left-1/2 size-32 -translate-x-1/2 overflow-hidden rounded-full border-4 border-[#FAF5EC] bg-[#EDE2CF] shadow-[0_14px_30px_rgba(24,61,50,0.15)] sm:size-36">

                <img
                  src={item.imageUrl}
                  alt={item.imageAlt}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
                />
              </div>
            )}

            <CardContent className="flex h-full flex-col items-center px-7 pt-4 text-center">
              <span className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                {item.eyebrow}
              </span>
              <h3
                style={{ fontFamily: "var(--font-template3-serif)" }}
                className="mt-2 text-3xl font-medium text-[#183D32]"
              >
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#183D32]/75">
                {item.description}
              </p>
              {item.cta && (
                <Link
                  href={item.cta.href}
                  className="mt-auto inline-flex items-center gap-1.5 pt-6 text-xs font-semibold text-[#285C46] transition-colors hover:text-[#183D32]"
                >
                  <span>{item.cta.label}</span>
                  <ArrowRight className="size-3.5 stroke-[1.75] text-[#C6A15B]" />
                </Link>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
