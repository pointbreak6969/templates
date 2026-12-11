import { Card, CardContent } from "@/components/ui/card";
import type { Template2AboutData } from "./data";

interface Template2AboutSectionProps {
  data: Template2AboutData;
}

/**
 * Short About Us section below the hero: left portrait image with an
 * overlapping years-of-experience card and geometric accents, right story copy.
 */
export function Template2AboutSection({ data }: Template2AboutSectionProps) {
  return (
    <section
      id="about"
      aria-label="About us"
      className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-24 lg:px-12 lg:py-28"
    >
      <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-16">
        {/* Left image + overlapping experience card */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto max-w-[460px] pb-10 sm:pr-10">
            <div className="relative overflow-hidden bg-[#EFE4DF] shadow-[0_24px_48px_rgba(48,38,45,0.14)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.image.src}
                alt={data.image.alt}
                loading="lazy"
                className="block aspect-[4/5] w-full object-cover"
              />
            </div>

            {/* Subtle geometric accents matching the reference */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-3 left-10 z-20 size-7 rounded-full border-[5px] border-[#FCF9F7] shadow-[0_6px_16px_rgba(48,38,45,0.14)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[54%] right-8 z-20 size-3.5 rounded-full bg-[#C9A6A8]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-16 -left-5 z-20 size-11 rounded-full bg-[#C9A6A8] shadow-sm"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 left-12 z-20 size-16 rounded-full border-[11px] border-[#FCF9F7] shadow-[0_10px_24px_rgba(48,38,45,0.14)]"
            />

            {/* Overlapping experience badge card */}
            <Card className="absolute right-0 bottom-0 z-30 w-44 rounded-none border-0 bg-[#FCF9F7] p-2.5 shadow-[0_20px_50px_rgba(48,38,45,0.14)] ring-0 sm:w-48">
              <CardContent className="flex flex-col items-center justify-center border border-dashed border-[#C9A6A8]/65 px-4 py-6 text-center">
                <span className="text-4xl leading-none font-extrabold tracking-tight text-[#513449] tabular-nums sm:text-5xl">
                  {data.experience.value}
                </span>
                <span className="mt-2.5 text-sm leading-snug font-semibold whitespace-pre-line text-[#30262D]">
                  {data.experience.label}
                </span>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right heading + short description */}
        <div className="flex flex-col items-start lg:col-span-6">
          <h2 className="max-w-md text-3xl leading-[1.12] font-extrabold tracking-[-0.02em] text-[#30262D] sm:text-4xl lg:text-[42px]">
            {data.heading}
          </h2>

          <div className="mt-6 flex max-w-lg flex-col gap-5 text-[15px] leading-relaxed text-[#79576D]">
            {data.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <p className="mt-7 font-serif text-xl italic tracking-tight text-[#513449]">
            {data.signOff}
          </p>
        </div>
      </div>
    </section>
  );
}
