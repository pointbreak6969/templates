import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Template2HomeData } from "./data";
import { Template2AboutSection } from "./Template2AboutSection";
import { Template2DiagonalBackdrop } from "./Template2DiagonalBackdrop";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2Hero } from "./Template2Hero";
import { Template2MasonryGallery } from "./Template2MasonryGallery";
import { Template2Motion } from "./Template2Motion";
import { Template2PopularDishesSection } from "./Template2PopularDishesSection";

interface Template2HomeProps {
  data: Template2HomeData;
}

export function Template2Home({ data }: Template2HomeProps) {
  return (
    <Template2DiagonalBackdrop>
      <Template2Header data={data.chrome} />
      <Template2Motion>
        <main id="main-content" className="flex flex-1 flex-col">
          <Template2Hero data={data} />
          {data.popularDishes && (
            <Template2PopularDishesSection
              data={data.popularDishes}
              reserveHref={data.chrome.reserveHref}
              reserveLabel={data.chrome.reserveLabel}
            />
          )}
          {data.about && <Template2AboutSection data={data.about} />}
          {data.customSections.length > 0 && (
            <section
              aria-label="Highlights"
              data-t2-reveal
              className="mx-auto flex w-full max-w-7xl flex-col gap-12 border-t border-[var(--t2-border-subtle)] px-6 py-16 sm:px-8 sm:py-20 lg:px-12"
            >
              {data.customSections.map((section) => (
                <div
                  key={section.id}
                  className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
                >
                  {section.imageUrl && (
                    <div className="overflow-hidden rounded-[6px] bg-[var(--t2-surface)] lg:col-span-5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={section.imageUrl}
                        alt={section.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className="block aspect-[16/10] w-full object-cover"
                      />
                    </div>
                  )}
                  <div
                    className={
                      section.imageUrl
                        ? "flex flex-col items-start gap-4 lg:col-span-7"
                        : "flex flex-col items-start gap-4 lg:col-span-12"
                    }
                  >
                    <h2 className="template2-display text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.08] font-medium tracking-[-0.025em] text-[var(--t2-ink)]">
                      {section.title}
                    </h2>
                    {section.body && (
                      <p className="max-w-xl text-base leading-[1.6] text-[var(--t2-ink-secondary)]">
                        {section.body}
                      </p>
                    )}
                    {section.cta && (
                      <Button
                        asChild
                        variant="outline"
                        className="t2-btn-primary min-h-11 rounded-[6px] px-6 py-2.5 text-[15px] font-medium shadow-none"
                      >
                        <Link
                          href={section.cta.href}
                          className="inline-flex items-center gap-2"
                        >
                          <span>{section.cta.label}</span>
                          <ArrowRight className="size-4 stroke-[1.5]" />
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </section>
          )}
          {data.gallery && <Template2MasonryGallery data={data.gallery} />}
        </main>
      </Template2Motion>
      <Template2Footer data={data.chrome} />
    </Template2DiagonalBackdrop>
  );
}
