import { Card, CardContent } from "@/components/ui/card";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template3AboutData } from "./data";
import { Template3Footer } from "./Template3Footer";
import { Template3Header } from "./Template3Header";
import { Template3PageBanner } from "./Template3PageBanner";
import { Template3Testimonials } from "./Template3Testimonials";
import { Template3VideoStory } from "./Template3VideoStory";

interface Template3AboutPageProps {
  data: Template3AboutData;
}

export function Template3AboutPage({ data }: Template3AboutPageProps) {
  const cleanStoryHtml = sanitizeRichHtml(data.intro.contentHtml);

  return (
    <div id="top" className="min-h-screen bg-[#F4EBDD] text-[#183D32]">
      <Template3Header data={data.chrome} />

      <Template3PageBanner
        eyebrow={data.banner.eyebrow}
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
      />

      <main className="flex w-full flex-col">
        {/* Centered editorial story intro */}
        <section
          aria-label={data.intro.title}
          className="mx-auto w-full max-w-5xl px-6 pt-20 pb-8 text-center sm:px-10 sm:pt-28 sm:pb-12"
        >
          <p className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
            {data.intro.eyebrow}
          </p>
          <h2
            style={{ fontFamily: "var(--font-template3-serif)" }}
            className="mx-auto mt-3 max-w-3xl text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-[#183D32] sm:text-5xl lg:text-6xl"
          >
            {data.intro.title}
          </h2>

          {cleanStoryHtml && (
            <div
              className="mx-auto mt-8 flex max-w-2xl flex-col gap-4 text-base leading-relaxed text-[#183D32]/80 [&_h2]:mt-4 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:text-[#183D32]"
              dangerouslySetInnerHTML={{ __html: cleanStoryHtml }}
            />
          )}

          {data.intro.stats.length > 0 && (
            <div className="mx-auto mt-14 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
              {data.intro.stats.map((stat) => (
                <Card
                  key={stat.label}
                  className="rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-none ring-0"
                >
                  <CardContent className="flex flex-col items-center px-6 py-7">
                    <span
                      style={{ fontFamily: "var(--font-template3-serif)" }}
                      className="text-4xl font-medium tabular-nums text-[#183D32] sm:text-5xl"
                    >
                      {stat.value}
                    </span>
                    <span className="mt-2 text-xs font-medium tracking-wider text-[#285C46] uppercase">
                      {stat.label}
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Video story & overlapping collage */}
        {data.videoStory && <Template3VideoStory data={data.videoStory} />}

        {/* Guest feedback carousel */}
        {data.testimonials && <Template3Testimonials data={data.testimonials} />}
      </main>

      <Template3Footer data={data.chrome} />
    </div>
  );
}
