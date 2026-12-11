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
  return (
    <div id="top" className="min-h-screen bg-white text-neutral-900">
      <Template1Header data={data.chrome} />

      <main className="flex w-full flex-col items-center">
        <section
          aria-label="Welcome"
          style={{ fontFamily: "var(--font-template1-serif)" }}
          className="flex w-full flex-col items-center justify-center px-4 pt-6 pb-8 text-center sm:py-12 md:min-h-[58svh] md:py-10"
        >
          <span
            style={{ animationDelay: "0ms" }}
            className="hero-welcome-reveal text-3xl font-normal tracking-[0.14em] text-neutral-900 uppercase sm:text-5xl md:text-[52px]"
          >
            {data.welcomePrefix}
          </span>
          <h1
            style={{ animationDelay: "180ms" }}
            className="hero-welcome-reveal mt-2 w-full text-center text-[clamp(2.375rem,11.5vw,4.5rem)] leading-[0.95] font-semibold tracking-[-0.02em] text-neutral-900 sm:text-[120px] md:text-[160px] lg:text-[196px]"
          >
            {data.welcomeSubjectPrefix} {data.brandName}
          </h1>
          <p
            style={{ animationDelay: "360ms" }}
            className="hero-welcome-reveal mt-3 max-w-xl font-sans text-sm leading-relaxed text-neutral-600 sm:mt-5 sm:text-base"
          >
            {data.heroTitle} — {data.heroSubtitle}
          </p>
        </section>

        <div className="mx-auto w-[92vw] overflow-hidden bg-neutral-100 sm:w-[84vw] md:w-[70vw] lg:w-[65vw]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.heroImage.src}
            alt={data.heroImage.alt}
            className="block aspect-[4/4.2] w-full object-cover md:aspect-auto md:h-auto"
          />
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
