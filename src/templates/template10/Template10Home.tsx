import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Template10HomeData } from "./data";
import { Template10Footer } from "./Template10Footer";
import { Template10Header } from "./Template10Header";

interface Template10HomeProps {
  data: Template10HomeData;
}

/** Delicate inline botanical divider mark between intro heading and copy. */
function EditorialFlourish() {
  return (
    <div
      aria-hidden="true"
      className="my-5 flex items-center justify-center gap-3 text-[#7a7065]"
    >
      <span className="h-px w-6 bg-[#c8bfb0]" />
      <svg
        width="20"
        height="14"
        viewBox="0 0 20 14"
        fill="none"
        className="text-[#5e5449]"
      >
        <path
          d="M10 12C10 7 6.5 3.5 2 2.5C5.5 4.5 7.5 7.5 8 12M10 12C10 7 13.5 3.5 18 2.5C14.5 4.5 12.5 7.5 12 12M10 12V1.5"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>
      <span className="h-px w-6 bg-[#c8bfb0]" />
    </div>
  );
}

export function Template10Home({ data }: Template10HomeProps) {
  return (
    <div
      id="top"
      className="t10-root flex min-h-screen w-full flex-col bg-[#f2efe7]"
    >
      <Template10Header data={data.chrome} transparent />

      <main className="flex-1">
        {/* 1. Full-Bleed Sunlit Hero */}
        <section
          aria-label={`${data.hero.titleLine1} ${data.hero.titleLine2}`}
          className="relative isolate flex min-h-[78vh] w-full items-center justify-center overflow-hidden bg-[#2b241e] px-6 py-28 text-center sm:min-h-[86vh]"
        >
          {data.hero.imageUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={data.hero.imageUrl}
              alt={data.restaurant.name}
              className="absolute inset-0 -z-20 size-full object-cover"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-black/32"
          />

          <div className="mx-auto max-w-4xl">
            <p className="text-[13px] font-medium tracking-[0.24em] text-white/90 uppercase sm:text-[15px]">
              {data.hero.eyebrow}
            </p>
            <h1 className="t10-serif mt-3 text-5xl leading-[1.06] font-normal text-white sm:text-7xl lg:text-[82px]">
              <span className="block">{data.hero.titleLine1}</span>
              <span className="block">{data.hero.titleLine2}</span>
            </h1>
          </div>
        </section>

        {/* 2. Intro Heading, Flourish, 2-Column Editorial & 5-Photo Strip */}
        <section className="w-full pt-20 pb-14 sm:pt-28 sm:pb-16">
          <div className="mx-auto max-w-4xl px-6 text-center">
            <p className="t10-eyebrow">{data.intro.eyebrow}</p>
            <h2 className="t10-serif mx-auto mt-3 max-w-xl text-4xl leading-[1.15] font-normal text-[#1e1b18] sm:text-[48px]">
              {data.intro.title}
            </h2>
            <EditorialFlourish />

            <div className="mt-8 grid grid-cols-1 gap-6 text-left text-base leading-[1.8] text-[#4a433b] sm:grid-cols-2 sm:gap-10 sm:text-[17px]">
              <p>{data.intro.leftParagraph}</p>
              <p>{data.intro.rightParagraph}</p>
            </div>
          </div>

          {data.intro.galleryStrip.length > 0 && (
            <div className="mx-auto mt-14 max-w-6xl px-4 sm:mt-16 sm:px-8">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {data.intro.galleryStrip.map((photo, idx) => (
                  <div
                    key={`${photo.imageUrl}-${idx}`}
                    className="aspect-[4/5] w-full overflow-hidden bg-[#e5dfd2]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.imageUrl}
                      alt={photo.alt}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 3. Heritage Asymmetric Header & Staggered Dual Portrait Showcase */}
        <section className="w-full py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-6 sm:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-4">
                <p className="t10-eyebrow">{data.heritage.eyebrow}</p>
                <h2 className="t10-serif mt-2.5 text-3xl leading-[1.12] font-normal text-[#1e1b18] sm:text-[42px]">
                  {data.heritage.title}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-6 text-base leading-[1.8] text-[#4a433b] sm:grid-cols-2 sm:gap-8 sm:text-[17px] lg:col-span-8">
                <p>{data.heritage.leftParagraph}</p>
                <p>{data.heritage.rightParagraph}</p>
              </div>
            </div>

            <div className="mx-auto mt-14 grid max-w-4xl grid-cols-1 items-start gap-8 sm:mt-20 sm:grid-cols-2 sm:gap-12">
              <figure className="sm:mt-14">
                <div className="aspect-[3/4] w-full overflow-hidden bg-[#e5dfd2]">
                  {data.heritage.leftPhoto.imageUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={data.heritage.leftPhoto.imageUrl}
                      alt={data.heritage.leftPhoto.caption}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  )}
                </div>
                <figcaption className="mt-3 text-[15px] font-normal text-[#7a7065]">
                  {data.heritage.leftPhoto.caption}
                </figcaption>
              </figure>

              <figure>
                <div className="aspect-[3/4] w-full overflow-hidden bg-[#e5dfd2]">
                  {data.heritage.rightPhoto.imageUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={data.heritage.rightPhoto.imageUrl}
                      alt={data.heritage.rightPhoto.caption}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  )}
                </div>
                <figcaption className="mt-3 text-[15px] font-normal text-[#7a7065]">
                  {data.heritage.rightPhoto.caption}
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* 4. Inset Menu Feature Banner */}
        {data.menuBanner && (
          <section className="w-full py-10 sm:py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-8">
              <div className="relative isolate flex min-h-[320px] w-full items-center justify-center overflow-hidden bg-[#2b241e] px-6 py-20 text-center sm:min-h-[420px]">
                {data.menuBanner.imageUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={data.menuBanner.imageUrl}
                    alt={data.menuBanner.title}
                    loading="lazy"
                    className="absolute inset-0 -z-20 size-full object-cover"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-black/35"
                />

                <div>
                  <h2 className="t10-serif text-4xl font-normal text-white sm:text-5xl">
                    {data.menuBanner.title}
                  </h2>
                  <Button
                    asChild
                    className="t10-btn-light mt-6 h-11 px-7 shadow-none"
                  >
                    <Link href={data.menuBanner.cta.href}>
                      {data.menuBanner.cta.label}
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 5. Daily Sourcing Split (Text Left + Portrait Right) */}
        <section className="w-full py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-6 sm:px-8">
            <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-14">
              <div className="md:col-span-5">
                <p className="t10-eyebrow">{data.sourcing.eyebrow}</p>
                <h2 className="t10-serif mt-2.5 text-3xl leading-[1.12] font-normal text-[#1e1b18] sm:text-[42px]">
                  {data.sourcing.title}
                </h2>
                <p className="mt-5 text-base leading-[1.8] text-[#4a433b] sm:text-[17px]">
                  {data.sourcing.description}
                </p>
                <Button
                  asChild
                  className="t10-btn-espresso mt-7 h-11 px-7 shadow-none"
                >
                  <Link href={data.sourcing.cta.href}>
                    {data.sourcing.cta.label}
                  </Link>
                </Button>
              </div>

              <figure className="md:col-span-7">
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#e5dfd2]">
                  {data.sourcing.imageUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={data.sourcing.imageUrl}
                      alt={data.sourcing.caption}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  )}
                </div>
                <figcaption className="mt-3 text-[15px] font-normal text-[#7a7065]">
                  {data.sourcing.caption}
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* 6. Wide Architectural Dining Room Showcase */}
        <section className="w-full py-8 sm:py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#e5dfd2]">
              {data.diningShowcase.imageUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={data.diningShowcase.imageUrl}
                  alt={data.diningShowcase.alt}
                  loading="lazy"
                  className="size-full object-cover"
                />
              )}
            </div>
          </div>
        </section>

        {/* 7. Events Section (Centered Title + Split with Dual Buttons & Poster) */}
        {data.events && (
          <section className="w-full py-20 sm:py-28">
            <div className="mx-auto max-w-5xl px-6 sm:px-8">
              <div className="text-center">
                <p className="t10-eyebrow">{data.events.sectionEyebrow}</p>
                <h2 className="t10-serif mt-2.5 text-4xl font-normal text-[#1e1b18] sm:text-[48px]">
                  {data.events.sectionTitle}
                </h2>
              </div>

              <div className="mt-14 grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-14">
                <div className="md:col-span-6">
                  <p className="t10-eyebrow">{data.events.eyebrow}</p>
                  <h3 className="t10-serif mt-2.5 text-3xl leading-[1.15] font-normal text-[#1e1b18] sm:text-[42px]">
                    {data.events.title}
                  </h3>
                  <p className="mt-5 max-w-md text-base leading-[1.8] text-[#4a433b] sm:text-[17px]">
                    {data.events.description}
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Button
                      asChild
                      className="t10-btn-espresso h-11 px-6 shadow-none"
                    >
                      <Link href={data.events.primaryCta.href}>
                        {data.events.primaryCta.label}
                      </Link>
                    </Button>
                    {data.events.secondaryCta && (
                      <Button
                        asChild
                        className="t10-btn-slate h-11 px-6 shadow-none"
                      >
                        <Link href={data.events.secondaryCta.href}>
                          {data.events.secondaryCta.label}
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>

                <div className="md:col-span-6">
                  <Card className="overflow-hidden rounded-none border-0 bg-[#9e4836] p-0 shadow-none">
                    <div className="aspect-[3/4] w-full overflow-hidden">
                      {data.events.posterImageUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={data.events.posterImageUrl}
                          alt={data.events.posterAlt}
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      )}
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 8. Private Cellar Split (Portrait Photo Left + Text Right) */}
        {data.privateCellar && (
          <section className="w-full pt-8 pb-24 sm:pt-12 sm:pb-32">
            <div className="mx-auto max-w-5xl px-6 sm:px-8">
              <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-14">
                <div className="md:col-span-6">
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#e5dfd2]">
                    {data.privateCellar.imageUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={data.privateCellar.imageUrl}
                        alt={data.privateCellar.title}
                        loading="lazy"
                        className="size-full object-cover"
                      />
                    )}
                  </div>
                </div>

                <div className="md:col-span-6">
                  <p className="t10-eyebrow">{data.privateCellar.eyebrow}</p>
                  <h2 className="t10-serif mt-2.5 text-3xl leading-[1.15] font-normal text-[#1e1b18] sm:text-[42px]">
                    {data.privateCellar.title}
                  </h2>
                  <p className="mt-5 max-w-md text-base leading-[1.8] text-[#4a433b] sm:text-[17px]">
                    {data.privateCellar.description}
                  </p>
                  <Button
                    asChild
                    className="t10-btn-espresso mt-7 h-11 px-7 shadow-none"
                  >
                    <Link href={data.privateCellar.cta.href}>
                      {data.privateCellar.cta.label}
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <Template10Footer data={data.chrome} />
    </div>
  );
}
