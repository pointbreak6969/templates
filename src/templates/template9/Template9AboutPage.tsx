"use client";

import { useState } from "react";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import {
  TEMPLATE9_DEMO_IMAGES,
  type Template9AboutData,
} from "./data";
import { Template9Footer } from "./Template9Footer";
import { Template9Header } from "./Template9Header";
import { Template9PageBanner } from "./Template9PageBanner";
import { Template9Reveal } from "./Template9Reveal";
import { Template9SectionHeading } from "./Template9SectionHeading";

interface Template9AboutPageProps {
  data: Template9AboutData;
}

export function Template9AboutPage({ data }: Template9AboutPageProps) {
  const [videoOpen, setVideoOpen] = useState(false);
  const cleanHtml = sanitizeRichHtml(data.story.contentHtml);

  return (
    <div id="top" className="t9-root flex min-h-screen w-full flex-col bg-white">
      <Template9Header data={data.chrome} />

      <Template9PageBanner
        eyebrow="About"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="flex-1">
        {/* Story Split Section */}
        <section className="grid w-full grid-cols-1 lg:grid-cols-2">
          <div className="min-h-[340px] w-full bg-[#130d08] sm:min-h-[460px] lg:min-h-[540px]">
            {data.story.imageUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={data.story.imageUrl}
                alt={data.story.title}
                loading="lazy"
                className="size-full object-cover"
              />
            )}
          </div>

          <div className="t9-wood flex items-center justify-center px-8 py-16 sm:px-14 sm:py-20 lg:px-20">
            <div className="max-w-xl">
              <Template9Reveal>
                <p className="text-center text-xs tracking-[2px] text-[#fb6e14] uppercase">
                  {data.story.eyebrow}
                </p>
                <h2 className="t9-serif t9-heading-underline mt-2 text-center text-4xl font-normal italic text-white sm:text-[44px]">
                  {data.story.title}
                </h2>
              </Template9Reveal>

              {data.story.excerpt && (
                <p className="t9-body mt-7 text-base leading-relaxed font-normal text-white/90">
                  {data.story.excerpt}
                </p>
              )}

              <div
                className="t9-body mt-5 space-y-4 text-[15px] leading-[1.9] font-light text-[#a99c92] [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:italic [&_h2]:text-white [&_li]:ml-5 [&_li]:list-disc"
                dangerouslySetInnerHTML={{ __html: cleanHtml }}
              />
            </div>
          </div>
        </section>

        {/* Video Intro Banner */}
        {data.video?.embedUrl && (
          <>
            <section
              aria-label={data.video.caption}
              className="relative isolate flex h-[360px] w-full items-center justify-center overflow-hidden bg-[#130d08] sm:h-[440px]"
            >
              {data.video.backgroundImageUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={data.video.backgroundImageUrl}
                  alt={data.video.caption}
                  loading="lazy"
                  className="absolute inset-0 -z-20 size-full object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-black/55"
              />

              <div className="px-6 text-center">
                <button
                  type="button"
                  onClick={() => setVideoOpen(true)}
                  aria-label={`Play ${data.video.caption}`}
                  className="mx-auto inline-flex size-20 cursor-pointer items-center justify-center rounded-full border-2 border-white/40 bg-[#fb6e14] text-white transition-transform duration-300 hover:scale-105 hover:bg-[#e05a05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fb6e14]"
                >
                  <Play className="ml-1 size-7 fill-current" />
                </button>
                <p className="t9-serif mt-5 text-2xl italic text-white">
                  {data.video.caption}
                </p>
              </div>
            </section>

            <Dialog open={videoOpen} onOpenChange={setVideoOpen}>
              <DialogContent className="max-w-3xl border-0 bg-[#130d08] p-4 text-white sm:p-6">
                <DialogHeader>
                  <DialogTitle className="t9-serif text-2xl italic text-white">
                    {data.video.caption}
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Video preview for {data.video.caption}
                  </DialogDescription>
                </DialogHeader>
                <div className="aspect-video w-full overflow-hidden bg-black">
                  <iframe
                    src={data.video.embedUrl}
                    title={data.video.caption}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                    className="size-full border-0"
                  />
                </div>
              </DialogContent>
            </Dialog>
          </>
        )}

        {/* Chefs Grid */}
        {data.chefs.members.length > 0 && (
          <section className="w-full bg-[#f5f5f5] py-24">
            <div className="mx-auto max-w-6xl px-6 sm:px-10">
              <Template9SectionHeading
                title={data.chefs.title}
                subtitle={data.chefs.eyebrow}
                iconUrl={TEMPLATE9_DEMO_IMAGES.icons.eventsChef}
                tone="light"
                className="mb-14"
              />

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {data.chefs.members.map((member) => (
                  <article
                    key={member.name}
                    className="t9-event-card overflow-hidden p-6 text-center"
                  >
                    <div className="relative z-10">
                      <div className="mx-auto aspect-[4/4] w-full overflow-hidden bg-[#faebcd]">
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
                            <span className="t9-serif text-4xl font-bold italic text-[#fb6e14]">
                              {member.initials}
                            </span>
                          </div>
                        )}
                      </div>
                      <h3 className="t9-serif mt-6 text-2xl font-normal text-black">
                        {member.name}
                      </h3>
                      {member.role && (
                        <p className="mt-1 text-xs font-bold tracking-[1.5px] text-[#fb6e14] uppercase">
                          {member.role}
                        </p>
                      )}
                      {member.bio && (
                        <p className="t9-body mt-3 text-sm leading-relaxed font-light text-[#5e493a]">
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

        {/* Testimonials Grid */}
        {data.testimonials.length > 0 && (
          <section className="w-full bg-white py-20">
            <div className="mx-auto max-w-5xl px-6 sm:px-10">
              <Template9SectionHeading
                title="Guest Words"
                tone="light"
                className="mb-12"
              />
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {data.testimonials.slice(0, 4).map((item) => (
                  <blockquote
                    key={item.id}
                    className="border border-[#e6e6e6] bg-[#faebcd]/35 p-8"
                  >
                    <p className="t9-serif text-lg leading-relaxed italic text-black">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                    <footer className="t9-body mt-4 text-xs font-light text-[#5e493a]">
                      &mdash; {item.name}
                      {item.role ? `, ${item.role}` : ""}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Contact Banner */}
        <section className="t9-wood w-full py-20 text-center text-white">
          <div className="mx-auto max-w-3xl px-6 sm:px-10">
            <h2 className="t9-serif t9-heading-underline text-4xl font-normal italic text-white">
              {data.contactBanner.title}
            </h2>
            <div className="t9-body mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-light text-[#a99c92]">
              {data.contactBanner.address && (
                <span className="inline-flex items-center gap-2">
                  <MapPin className="size-4 text-[#fb6e14]" />
                  {data.contactBanner.address}
                </span>
              )}
              {data.contactBanner.phone && (
                <span className="inline-flex items-center gap-2">
                  <Phone className="size-4 text-[#fb6e14]" />
                  {data.contactBanner.phone}
                </span>
              )}
              {data.contactBanner.email && (
                <span className="inline-flex items-center gap-2">
                  <Mail className="size-4 text-[#fb6e14]" />
                  {data.contactBanner.email}
                </span>
              )}
              {data.contactBanner.hours[0] && (
                <span className="inline-flex items-center gap-2">
                  <Clock className="size-4 text-[#fb6e14]" />
                  {data.contactBanner.hours[0].label}:{" "}
                  {data.contactBanner.hours[0].value}
                </span>
              )}
            </div>

            {data.contactBanner.cta && (
              <div className="mt-9">
                <Button
                  asChild
                  className="t9-btn h-auto px-8 py-3.5 shadow-none"
                >
                  <Link href={data.contactBanner.cta.href}>
                    {data.contactBanner.cta.label}
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>

      <Template9Footer data={data.chrome} />
    </div>
  );
}
