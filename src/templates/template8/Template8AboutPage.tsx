import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template8AboutData } from "./data";
import { Template8ContactBanner } from "./Template8ContactBanner";
import { Template8Footer } from "./Template8Footer";
import { Template8Header } from "./Template8Header";
import { Template8PageBanner } from "./Template8PageBanner";
import { Template8SectionHeading } from "./Template8SectionHeading";
import { Template8TestimonialsSection } from "./Template8TestimonialsSection";
import { Template8VideoBanner } from "./Template8VideoBanner";

interface Template8AboutPageProps {
  data: Template8AboutData;
}

export function Template8AboutPage({ data }: Template8AboutPageProps) {
  const cleanHtml = sanitizeRichHtml(data.story.contentHtml);

  return (
    <div id="top" className="t8-root flex min-h-screen w-full flex-col bg-white">
      <Template8Header data={data.chrome} transparent />

      <Template8PageBanner
        eyebrow="About"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="flex-1">
        {/* About Story Card */}
        <section className="w-full bg-white py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
            <div className="bg-white p-8 shadow-[0_20px_40px_0_rgba(221,221,221,0.3)] sm:p-12 lg:p-14">
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-7">
                  <p className="text-base font-normal tracking-wide text-[#d6ad86] capitalize sm:text-lg">
                    {data.story.eyebrow}
                  </p>
                  <h2 className="t8-serif mt-2.5 text-3xl leading-[1.25] font-semibold text-[#2c3033] sm:text-[42px]">
                    {data.story.title}
                  </h2>
                  {data.story.excerpt && (
                    <p className="mt-5 text-base leading-relaxed font-medium text-[#2c3033]">
                      {data.story.excerpt}
                    </p>
                  )}
                  <div
                    className="mt-4 space-y-4 text-[15px] leading-[1.85] text-[#555555] [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-[#2c3033] [&_li]:ml-5 [&_li]:list-disc"
                    dangerouslySetInnerHTML={{ __html: cleanHtml }}
                  />
                </div>

                {data.story.imageUrl && (
                  <div className="lg:col-span-5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={data.story.imageUrl}
                      alt={data.story.title}
                      loading="lazy"
                      className="aspect-[4/5] w-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Video Intro Banner */}
        {data.video && (
          <Template8VideoBanner
            backgroundImageUrl={data.video.backgroundImageUrl}
            embedUrl={data.video.embedUrl}
            caption={data.video.caption}
          />
        )}

        {/* Chefs Grid */}
        {data.chefs.members.length > 0 && (
          <section className="w-full bg-[#f6f5f1] py-20 lg:py-28">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template8SectionHeading
                eyebrow={data.chefs.eyebrow}
                title={data.chefs.title}
                className="mb-14"
              />

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {data.chefs.members.map((member) => (
                  <article
                    key={member.name}
                    className="bg-white shadow-[0_12px_30px_rgba(0,0,0,0.04)]"
                  >
                    <div className="t8-zoom-frame aspect-[4/4.2] w-full bg-[#e9e2d6]">
                      {member.imageUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={member.imageUrl}
                          alt={member.name}
                          loading="lazy"
                          className="size-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center">
                          <span className="t8-serif text-4xl font-bold text-[#d6ad86]">
                            {member.initials}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="px-6 py-7 text-center">
                      <h3 className="t8-serif text-2xl font-semibold text-[#2c3033]">
                        {member.name}
                      </h3>
                      {member.role && (
                        <p className="mt-1 text-xs font-medium tracking-wider text-[#d6ad86] uppercase">
                          {member.role}
                        </p>
                      )}
                      {member.bio && (
                        <p className="mt-3 text-sm leading-relaxed text-[#555555]">
                          {member.bio}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Testimonials (Horizontally Scrollable) */}
        <Template8TestimonialsSection
          eyebrow={data.testimonials.eyebrow}
          title={data.testimonials.title}
          items={data.testimonials.items}
        />

        {/* Contact Us Banner */}
        <Template8ContactBanner data={data.contactBanner} />
      </main>

      <Template8Footer data={data.chrome} />
    </div>
  );
}
