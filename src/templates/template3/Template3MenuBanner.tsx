import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Template3MenuBannerData } from "./data";

interface Template3MenuBannerProps {
  data: Template3MenuBannerData;
}

export function Template3MenuBanner({ data }: Template3MenuBannerProps) {
  return (
    <section
      id="menu-banner"
      aria-label={data.title}
      className="relative isolate w-full overflow-hidden border-y border-[#183D32]/15 bg-[#183D32] py-24 sm:py-32"
    >
      {data.backgroundImageUrl && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.backgroundImageUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 -z-20 size-full object-cover opacity-22"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-b from-[#183D32]/82 via-[#183D32]/76 to-[#183D32]/88"
          />
        </>
      )}

      <div className="mx-auto flex max-w-3xl flex-col items-center px-6 text-center sm:px-10">
        <p className="text-xs font-medium tracking-wider text-[#C6A15B] uppercase">
          {data.eyebrow}
        </p>

        <h2
          style={{ fontFamily: "var(--font-template3-serif)" }}
          className="mt-4 text-4xl leading-[1.06] font-medium tracking-[-0.02em] text-[#F4EBDD] sm:text-5xl lg:text-6xl"
        >
          {data.title}
        </h2>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-[#F4EBDD]/82">
          {data.description}
        </p>

        <div className="mt-9">
          <Button
            asChild
            className="h-12 rounded-full border-0 bg-[#C6A15B] px-8 text-sm font-semibold text-[#183D32] shadow-none transition-colors hover:bg-[#b58f48]"
          >
            <Link
              href={data.ctaHref}
              className="inline-flex items-center gap-2.5"
            >
              <UtensilsCrossed className="size-4 stroke-[1.75]" />
              <span>{data.ctaLabel}</span>
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
