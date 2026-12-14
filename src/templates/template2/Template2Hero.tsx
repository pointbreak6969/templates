import Link from "next/link";
import { Calendar, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Template2HomeData } from "./data";
import { Template2HeroCollage } from "./Template2HeroCollage";

interface Template2HeroProps {
  data: Template2HomeData;
}

export function Template2Hero({ data }: Template2HeroProps) {
  return (
    <section
      aria-label="Hero"
      className="mx-auto w-full max-w-7xl px-6 pt-12 pb-20 sm:px-8 sm:pt-16 sm:pb-24 lg:px-12 lg:pt-20 lg:pb-28"
    >
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
        {/* Left copy & actions */}
        <div className="t2-enter flex flex-col items-start lg:col-span-5">
          <h1 className="template2-display max-w-lg text-5xl leading-[1.04] font-normal tracking-[-0.03em] text-[#30262D] sm:text-6xl lg:text-[68px]">
            {data.headline}
          </h1>

          <p className="mt-5 max-w-md text-xl leading-[1.55] font-normal text-[#79576D]">
            {data.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {data.primaryCta && (
              <Button
                asChild
                className="h-12 rounded-[8px] bg-[#513449] px-6 text-base font-medium text-[#FCF9F7] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#79576D]"
              >
                <Link
                  href={data.primaryCta.href}
                  className="inline-flex items-center gap-2"
                >
                  <UtensilsCrossed className="size-4 stroke-[1.5]" />
                  <span>{data.primaryCta.label}</span>
                </Link>
              </Button>
            )}

            {data.chrome.reserveHref && (
              <Button
                asChild
                variant="outline"
                className="h-12 rounded-[8px] border-[#30262D]/14 bg-[#FCF9F7] px-6 text-base font-medium text-[#30262D] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#EFE4DF]"
              >
                <Link
                  href={data.chrome.reserveHref}
                  className="inline-flex items-center gap-2"
                >
                  <Calendar className="size-4 stroke-[1.5] text-[#79576D]" />
                  <span>{data.chrome.reserveLabel}</span>
                </Link>
              </Button>
            )}
          </div>

          <div className="mt-8 flex items-center gap-2.5 border-t border-[#30262D]/8 pt-5 text-sm text-[#79576D] tabular-nums">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-[#C9A6A8]"
            />
            <span>{data.eyebrow}</span>
          </div>
        </div>

        {/* Right framed dining-room scene + live menu preview */}
        <div className="lg:col-span-7">
          <Template2HeroCollage
            heroImage={data.heroImage}
            dishes={data.dishes}
            menuHref={data.chrome.menuHref}
          />
        </div>
      </div>
    </section>
  );
}
