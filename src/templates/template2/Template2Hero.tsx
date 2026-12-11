import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
      className="mx-auto w-full max-w-7xl px-6 pt-10 pb-20 sm:px-10 sm:pt-16 sm:pb-24 lg:px-12 lg:pt-20 lg:pb-28"
    >
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
        {/* Left copy & primary CTA */}
        <div className="flex flex-col items-start lg:col-span-6">
          <Badge
            variant="secondary"
            className="h-auto rounded-sm bg-[#F3F4F8] px-3 py-1.5 text-xs font-medium text-[#231E41]"
          >
            {data.eyebrow}
          </Badge>

          <h1 className="mt-6 max-w-xl text-4xl leading-[1.06] font-extrabold tracking-[-0.03em] text-[#231E41] sm:text-5xl lg:text-[62px]">
            {data.headline}
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-[#6F6F87]">
            {data.subtitle}
          </p>

          <div className="mt-9">
            <Button
              asChild
              className="h-13 rounded-none bg-[#F5C332] px-7 text-sm font-semibold text-[#231E41] shadow-none transition-colors hover:bg-[#e7b524]"
            >
              <Link
                href={data.primaryCta.href}
                className="inline-flex items-center gap-2.5"
              >
                <UtensilsCrossed className="size-4 stroke-[2]" />
                <span>{data.primaryCta.label}</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* Right circular dish collage */}
        <div className="lg:col-span-6">
          <Template2HeroCollage
            dishes={data.dishes}
            callouts={data.callouts}
          />
        </div>
      </div>
    </section>
  );
}
