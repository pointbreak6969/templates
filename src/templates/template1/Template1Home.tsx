import { template1Data } from "./data";
import { Template1Carousel } from "./Template1Carousel";
import { Template1Footer } from "./Template1Footer";
import { Template1Gallery } from "./Template1Gallery";
import { Template1Header } from "./Template1Header";
import { Template1MenuShowcase } from "./Template1MenuShowcase";
import { Template1SplitSection } from "./Template1SplitSection";

export function Template1Home() {
  return (
    <div id="top" className="min-h-screen bg-white text-neutral-900">
      <Template1Header />

      <main className="flex w-full flex-col items-center">
        <section
          aria-label="Welcome"
          style={{ fontFamily: "var(--font-template1-serif)" }}
          className="flex min-h-[60svh] w-full flex-col items-center justify-center px-4 py-10 text-center"
        >
          <span className="text-3xl font-normal tracking-[0.14em] text-neutral-900 uppercase sm:text-5xl md:text-[52px]">
            {template1Data.welcomePrefix}
          </span>
          <h1 className="mt-2 w-full text-center text-7xl leading-[0.95] font-semibold tracking-[-0.02em] text-neutral-900 sm:text-[120px] md:text-[160px] lg:text-[196px]">
            {template1Data.welcomeSubjectPrefix} {template1Data.brandName}
          </h1>
        </section>

        <div className="w-[75vw] overflow-hidden bg-neutral-100 md:w-[70vw] lg:w-[65vw]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={template1Data.heroImage.src}
            alt={template1Data.heroImage.alt}
            className="block h-auto w-full object-cover"
          />
        </div>

        <Template1MenuShowcase />

        <Template1Carousel />

        <Template1SplitSection
          data={template1Data.privateEvents}
          imagePosition="left"
        />

        <Template1SplitSection
          data={template1Data.reserveNow}
          imagePosition="right"
        />

        <Template1Gallery />
      </main>

      <Template1Footer />
    </div>
  );
}
