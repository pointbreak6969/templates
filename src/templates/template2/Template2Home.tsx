import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Template2HomeData } from "./data";
import { Template2AboutSection } from "./Template2AboutSection";
import { Template2DiagonalBackdrop } from "./Template2DiagonalBackdrop";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2Hero } from "./Template2Hero";
import { Template2MasonryGallery } from "./Template2MasonryGallery";
import { Template2PopularDishesSection } from "./Template2PopularDishesSection";

interface Template2HomeProps {
  data: Template2HomeData;
}

export function Template2Home({ data }: Template2HomeProps) {
  return (
    <Template2DiagonalBackdrop>
      <Template2Header data={data.chrome} />
      <main className="flex flex-1 flex-col">
        <Template2Hero data={data} />
        {data.about && <Template2AboutSection data={data.about} />}
        {data.popularDishes && (
          <Template2PopularDishesSection data={data.popularDishes} />
        )}
        {data.customSections.length > 0 && (
          <section
            aria-label="Highlights"
            className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-12 sm:px-8 sm:py-16 lg:px-12"
          >
            {data.customSections.map((section) => (
              <Card
                key={section.id}
                className="overflow-hidden rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-6 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0 sm:p-8"
              >
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                  {section.imageUrl && (
                    <div className="overflow-hidden rounded-[12px] bg-[#EFE4DF] lg:col-span-5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={section.imageUrl}
                        alt={section.imageAlt}
                        loading="lazy"
                        className="block aspect-[16/10] w-full object-cover"
                      />
                    </div>
                  )}
                  <div
                    className={
                      section.imageUrl
                        ? "flex flex-col items-start gap-3 lg:col-span-7"
                        : "flex flex-col items-start gap-3 lg:col-span-12"
                    }
                  >
                    {section.eyebrow && (
                      <span className="text-sm font-medium text-[#79576D]">
                        {section.eyebrow}
                      </span>
                    )}
                    <h2 className="template2-display text-3xl leading-[1.12] font-normal tracking-[-0.02em] text-[#30262D] sm:text-4xl">
                      {section.title}
                    </h2>
                    {section.body && (
                      <p className="max-w-2xl text-base leading-[1.6] text-[#79576D] sm:text-lg">
                        {section.body}
                      </p>
                    )}
                    {section.cta && (
                      <Button
                        asChild
                        className="mt-2 h-11 rounded-[8px] bg-[#513449] px-6 text-base font-medium text-[#FCF9F7] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#79576D]"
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
              </Card>
            ))}
          </section>
        )}
        {data.gallery && <Template2MasonryGallery data={data.gallery} />}
      </main>
      <Template2Footer data={data.chrome} />
    </Template2DiagonalBackdrop>
  );
}
