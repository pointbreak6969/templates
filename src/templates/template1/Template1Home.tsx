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

  const headlineWords = headline.split(/\s+/).filter(Boolean);
  const isLongHeadline = headline.length > 22 || headlineWords.length > 3;
  const headlineTokens = headlineWords.map((word, wordIndex) => {
    const start =
      3 +
      headlineWords
        .slice(0, wordIndex)
        .reduce((total, previousWord) => total + previousWord.length + 1, 0);
    const hasTrailingSpace = wordIndex < headlineWords.length - 1;
    return {
      word,
      start,
      hasTrailingSpace,
      spaceIndex: start + word.length,
    };
  });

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
            className={`fx-fade mt-3 flex-wrap justify-center text-center leading-[1.02] font-medium tracking-[-0.02em] ${
              isLongHeadline
                ? "text-5xl sm:text-7xl lg:text-[88px]"
                : "text-6xl sm:text-8xl lg:text-[120px]"
            }`}
            role="img"
            aria-label={headline}
            style={
              {
                "--ink": "#171717",
                fontFamily: "var(--font-template1-serif)",
              } as CSSProperties
            }
          >
            {headlineTokens.map((token) => (
              <span
                key={`${token.word}-${token.start}`}
                className="inline-flex whitespace-nowrap"
                aria-hidden="true"
              >
                {Array.from(token.word).map((char, charIndex) => (
                  <b
                    key={charIndex}
                    style={
                      { "--i": token.start + charIndex } as CSSProperties
                    }
                  >
                    {char}
                  </b>
                ))}
                {token.hasTrailingSpace && (
                  <b style={{ "--i": token.spaceIndex } as CSSProperties}>
                    {"\u00A0"}
                  </b>
                )}
              </span>
            ))}
          </div>
          <p
            style={{ "--i": 8 } as CSSProperties}
            className="fx-fade-item mt-6 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg"
          >
            {subhead}
          </p>
        </section>

        {data.heroImage && (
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
        )}

        {data.menuCategories.length > 0 && (
          <Template1MenuShowcase
            categories={data.menuCategories}
            viewMenuLabel={data.viewMenuButtonLabel}
            menuHref={data.menuHref}
          />
        )}

        {data.carouselItems.length > 0 && (
          <Template1Carousel items={data.carouselItems} />
        )}

        {data.privateEvents && (
          <Template1SplitSection
            data={data.privateEvents}
            imagePosition="left"
          />
        )}

        {data.reserveNow && (
          <Template1SplitSection data={data.reserveNow} imagePosition="right" />
        )}

        {data.customSections.map((section, idx) => (
          <Template1SplitSection
            key={section.id}
            data={section}
            imagePosition={idx % 2 === 0 ? "left" : "right"}
          />
        ))}

        {data.gallery && (
          <Template1Gallery
            eyebrow={data.gallery.eyebrow}
            title={data.gallery.title}
            description={data.gallery.description}
            items={data.gallery.items}
          />
        )}
      </main>

      <Template1Footer data={data.chrome} />
    </div>
  );
}
