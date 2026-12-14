import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Template3HeroData } from "./data";

interface Template3HeroProps {
  data: Template3HeroData;
}

export function Template3Hero({ data }: Template3HeroProps) {
  return (
    <section
      aria-label="Welcome"
      className="relative isolate flex min-h-[76svh] w-full items-center justify-center overflow-hidden bg-[#183D32] px-6 py-24 sm:px-10 lg:min-h-[82svh] lg:px-12"
    >
      {data.imageUrl && (

        <img
          src={data.imageUrl}
          alt={data.imageAlt}
          className="absolute inset-0 -z-20 size-full object-cover"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#183D32]/70 via-[#183D32]/60 to-[#183D32]/80"
      />

      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <Badge
          variant="outline"
          className="h-auto rounded-full border-[#C6A15B]/55 bg-[#183D32]/55 px-4 py-1.5 text-xs font-medium tracking-wide text-[#F4EBDD] backdrop-blur-sm"
        >
          {data.eyebrow}
        </Badge>

        <h1
          style={{ fontFamily: "var(--font-template3-serif)" }}
          className="mt-6 text-5xl leading-[1.02] font-medium tracking-[-0.02em] text-[#F4EBDD] sm:text-7xl lg:text-[88px]"
        >
          {data.title}
        </h1>

        <p className="mt-6 max-w-xl text-base leading-relaxed text-[#F4EBDD]/88 sm:text-lg">
          {data.subtitle}
        </p>

        {(data.primaryCta || data.secondaryCta) && (
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            {data.primaryCta && (
              <Button
                asChild
                className="h-12 rounded-full border-0 bg-[#C6A15B] px-7 text-sm font-semibold text-[#183D32] shadow-none transition-colors hover:bg-[#b58f48]"
              >
                <Link
                  href={data.primaryCta.href}
                  className="inline-flex items-center gap-2"
                >
                  <span>{data.primaryCta.label}</span>
                  <ArrowRight className="size-4 stroke-[1.75]" />
                </Link>
              </Button>
            )}

            {data.secondaryCta && (
              <Button
                asChild
                variant="outline"
                className="h-12 rounded-full border-[#F4EBDD]/40 bg-[#183D32]/45 px-7 text-sm font-medium text-[#F4EBDD] backdrop-blur-sm transition-colors hover:bg-[#285C46]/70 hover:text-[#F4EBDD]"
              >
                <Link
                  href={data.secondaryCta.href}
                  className="inline-flex items-center gap-2"
                >
                  <Calendar className="size-4 stroke-[1.75] text-[#C6A15B]" />
                  <span>{data.secondaryCta.label}</span>
                </Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
