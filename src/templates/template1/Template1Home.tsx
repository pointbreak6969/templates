import type { CSSProperties } from "react";
import type { Template1HomeData } from "./data";
import { Template1Carousel } from "./Template1Carousel";
import { Template1Footer } from "./Template1Footer";
import { Template1Gallery } from "./Template1Gallery";
import { Template1Header } from "./Template1Header";
import { Template1MenuShowcase } from "./Template1MenuShowcase";
import { Template1SplitSection } from "./Template1SplitSection";

interface Template1HomeProps {
  data: Template1HomeData;
}

export function Template1Home({ data }: Template1HomeProps) {
  const headline = data.welcomeSubjectPrefix
    ? `${data.welcomeSubjectPrefix} ${data.brandName}`
    : data.brandName;
  const subhead =
    data.heroTitle && data.heroTitle !== data.brandName
      ? `${data.heroTitle} — ${data.heroSubtitle}`
      : data.heroSubtitle;

  return (
    <div id="top" className="min-h-screen bg-white text-neutral-900">
      <Template1Header data={data.chrome} />

      <main className="flex w-full flex-col items-center">
        <section
          aria-label="Welcome"
          className="mx-auto flex w-full max-w-7xl flex-col items-center px-6 pt-16 pb-12 text-center sm:px-10 sm:pt-24 sm:pb-16 lg:px-12"
        >
          <span
            style={{ "--i": 2 } as CSSProperties}
            className="fx-fade-item text-sm font-medium text-neutral-500"
          >
            {data.welcomePrefix}
          </span>
          <h1 className="sr-only">{headline}</h1>
          <div
            className="fx-fade mt-3 flex-wrap justify-center text-center text-6xl leading-[0.98] font-medium tracking-[-0.02em] sm:text-8xl lg:text-[120px]"
            role="img"
            aria-label={headline}
            style={
              {
                "--ink": "#171717",
                fontFamily: "var(--font-template1-serif)",
              } as CSSProperties
            }
          >
            {Array.from(headline).map((char, index) => (
              <b
                key={index}
                aria-hidden="true"
                style={{ "--i": index + 3 } as CSSProperties}
              >
                {char === " " ? "\u00A0" : char}
              </b>
            ))}
          </div>
          <p
            style={{ "--i": 8 } as CSSProperties}
            className="fx-fade-item mt-6 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg"
          >
            {subhead}
          </p>
        </section>

        <div
          style={{ "--i": 10 } as CSSProperties}
          className="fx-fade-item mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-12"
        >
          <div className="overflow-hidden rounded-2xl border border-neutral-900/8 bg-neutral-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.heroImage.src}
              alt={data.heroImage.alt}
              className="block aspect-[16/9] w-full object-cover"
            />
          </div>
        </div>

        <Template1MenuShowcase
          categories={data.menuCategories}
          viewMenuLabel={data.viewMenuButtonLabel}
          menuHref={data.menuHref}
        />

        <Template1Carousel items={data.carouselItems} />

        <Template1SplitSection
          data={data.privateEvents}
          imagePosition="left"
        />

        <Template1SplitSection
          data={data.reserveNow}
          imagePosition="right"
        />

        <Template1Gallery
          eyebrow={data.gallery.eyebrow}
          title={data.gallery.title}
          description={data.gallery.description}
          items={data.gallery.items}
        />
      </main>

      <Template1Footer data={data.chrome} />
    </div>
  );
}
