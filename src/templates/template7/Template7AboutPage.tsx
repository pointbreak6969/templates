import Link from "next/link";
import {
  Armchair,
  ArrowRight,
  BadgeCheck,
  ChefHat,
  Coffee,
  PartyPopper,
  Quote,
  Sandwich,
  Star,
  Truck,
  Users,
  UtensilsCrossed,
  Wine,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type {
  Template7AboutData,
  Template7ServiceIcon,
} from "./data";
import { Template7Counter } from "./Template7Counter";
import { Template7Footer } from "./Template7Footer";
import { Template7Header } from "./Template7Header";
import { Template7PageBanner } from "./Template7PageBanner";
import { Template7Reveal } from "./Template7Reveal";
import { Template7SectionHeading } from "./Template7SectionHeading";

interface Template7AboutPageProps {
  data: Template7AboutData;
}

const SERVICE_ICONS = {
  chef: ChefHat,
  utensils: UtensilsCrossed,
  wine: Wine,
  party: PartyPopper,
  sandwich: Sandwich,
  truck: Truck,
  chair: Armchair,
  coffee: Coffee,
} satisfies Record<Template7ServiceIcon, typeof ChefHat>;

const STAT_ICONS = [Users, ChefHat, BadgeCheck];

export function Template7AboutPage({ data }: Template7AboutPageProps) {
  const cleanStoryHtml = sanitizeRichHtml(data.story.contentHtml);
  const testimonialRows = [
    data.testimonials.items,
    [...data.testimonials.items].reverse(),
  ];

  return (
    <div id="top" className="t7-root flex min-h-screen w-full flex-col bg-white">
      <Template7Header data={data.chrome} />

      <Template7PageBanner
        eyebrow={data.story.eyebrow}
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="flex w-full flex-1 flex-col">
        {/* Story */}
        <section className="w-full bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 sm:px-10 lg:grid-cols-12 lg:px-12">
            <Template7Reveal variant="left" className="lg:col-span-5">
              {data.story.imageUrl && (
                <div className="t7-zoom-frame overflow-hidden rounded-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.story.imageUrl}
                    alt={data.story.title}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              )}
            </Template7Reveal>

            <Template7Reveal
              variant="right"
              delay={0.15}
              className="lg:col-span-7 lg:pl-6"
            >
              <Template7SectionHeading
                eyebrow={data.story.eyebrow}
                title={data.story.title}
                align="left"
              />
              {data.story.excerpt && (
                <p className="mt-5 text-base font-semibold text-[#050709]">
                  {data.story.excerpt}
                </p>
              )}
              {cleanStoryHtml && (
                <div
                  className="mt-4 space-y-3 text-[15px] leading-[1.85] text-[#7d7468] [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#050709] [&_li]:ml-5 [&_li]:list-disc"
                  dangerouslySetInnerHTML={{ __html: cleanStoryHtml }}
                />
              )}
              {data.cta && (
                <Button
                  asChild
                  className="t7-btn mt-8 h-12 px-8 text-sm shadow-none"
                >
                  <Link href={data.cta.href} className="inline-flex items-center gap-2">
                    <span>{data.cta.label}</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              )}
            </Template7Reveal>
          </div>
        </section>

        {/* Stats */}
        {data.stats.length > 0 && (
          <section className="w-full bg-[#050709] px-6 py-14 text-white sm:px-10 lg:px-12">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-3">
              {data.stats.map((stat, idx) => {
                const Icon = STAT_ICONS[idx % STAT_ICONS.length];
                return (
                  <Template7Reveal
                    key={stat.label}
                    variant="up"
                    delay={0.1 * idx}
                    className="text-center"
                  >
                    <Icon className="mx-auto mb-4 size-10 text-[#d4a762]" />
                    <Template7Counter
                      value={stat.value}
                      className="block text-4xl font-bold text-[#d4a762]"
                    />
                    <p className="mt-2 text-xs font-bold tracking-widest text-white/70 uppercase">
                      {stat.label}
                    </p>
                  </Template7Reveal>
                );
              })}
            </div>
          </section>
        )}

        {/* Services */}
        {data.services.length > 0 && (
          <section className="w-full bg-white py-20">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template7Reveal variant="up">
                <Template7SectionHeading
                  eyebrow="Our Services"
                  title="What We Offer"
                  className="mb-12"
                />
              </Template7Reveal>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {data.services.map((service, idx) => {
                  const Icon = SERVICE_ICONS[service.icon];
                  return (
                    <Template7Reveal
                      key={service.id}
                      variant="up"
                      delay={0.07 * (idx % 4)}
                      className="h-full"
                    >
                      <article className="t7-service-item">
                        <div className="t7-service-content flex h-full flex-col items-center justify-center p-7 text-center">
                          <Icon className="t7-service-icon mx-auto mb-5 size-14 text-[#d4a762]" />
                          <h3 className="text-lg font-bold text-[#050709]">
                            {service.title}
                          </h3>
                          <p className="mt-3 mb-5 text-sm leading-relaxed text-[#7d7468]">
                            {service.text}
                          </p>
                          <span className="t7-service-link rounded-full px-4 py-2 text-xs font-semibold">
                            Read More
                          </span>
                        </div>
                      </article>
                    </Template7Reveal>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Team */}
        {data.team.members.length > 0 && (
          <section className="w-full bg-[#FFFCF8] py-20">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template7Reveal variant="up">
                <Template7SectionHeading
                  eyebrow={data.team.eyebrow}
                  title={data.team.title}
                  className="mb-12"
                />
              </Template7Reveal>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {data.team.members.slice(0, 4).map((member, idx) => (
                  <Template7Reveal
                    key={member.name}
                    variant="up"
                    delay={0.1 * idx}
                    className="h-full"
                  >
                    <article className="h-full overflow-hidden rounded-lg bg-white shadow-[0_0_30px_rgba(0,0,0,0.06)]">
                      <div className="t7-zoom-frame overflow-hidden">
                        {member.imageUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={member.imageUrl}
                            alt={member.name}
                            loading="lazy"
                            className="aspect-[3/4] w-full object-cover"
                          />
                        ) : (
                          <div className="flex aspect-[3/4] items-center justify-center bg-[#efe7da] text-4xl font-bold text-[#d4a762]">
                            {member.initials}
                          </div>
                        )}
                      </div>
                      <div className="p-5 text-center">
                        <h3 className="text-lg font-bold text-[#050709]">
                          {member.name}
                        </h3>
                        <p className="mt-1 text-xs font-semibold tracking-wider text-[#d4a762] uppercase">
                          {member.role}
                        </p>
                        {member.bio && (
                          <p className="mt-3 text-sm leading-relaxed text-[#7d7468]">
                            {member.bio}
                          </p>
                        )}
                      </div>
                    </article>
                  </Template7Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Testimonials */}
        {data.testimonials.items.length > 0 && (
          <section className="w-full bg-white py-20">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template7Reveal variant="up">
                <Template7SectionHeading
                  eyebrow={data.testimonials.eyebrow}
                  title={data.testimonials.title}
                  className="mb-12"
                />
              </Template7Reveal>
            </div>

            <div className="space-y-6">
              {testimonialRows.map((row, rowIdx) => (
                <div
                  key={`about-row-${rowIdx}`}
                  className="mx-auto flex max-w-7xl snap-x snap-mandatory gap-6 overflow-x-auto scroll-pl-6 px-6 pb-2 sm:scroll-pl-10 sm:px-10 lg:scroll-pl-12 lg:px-12"
                >
                  {row.map((item, idx) => (
                    <article
                      key={`${item.id}-${idx}`}
                      className="t7-testimonial w-[290px] shrink-0 snap-start p-5 sm:w-[380px]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="size-16 shrink-0 overflow-hidden rounded-full border border-[#d4a762] bg-[#FFFCF8]">
                          {item.imageUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              loading="lazy"
                              className="size-full object-cover"
                            />
                          ) : (
                            <div className="flex size-full items-center justify-center text-lg font-bold text-[#d4a762]">
                              {item.initials}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate text-base font-bold text-[#050709]">
                            {item.name}
                          </h4>
                          <p className="truncate text-xs text-[#7d7468]">
                            {item.role}
                          </p>
                        </div>
                        <Quote className="size-8 shrink-0 text-[#d4a762]" />
                      </div>
                      <div className="mt-4 flex gap-1">
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className="size-3.5 fill-[#d4a762] text-[#d4a762]"
                          />
                        ))}
                      </div>
                      <p className="mt-3 line-clamp-4 text-sm leading-[1.75] text-[#7d7468]">
                        {item.quote}
                      </p>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Gallery */}
        {data.gallery.length > 0 && (
          <section className="w-full bg-[#FFFCF8] py-20">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template7Reveal variant="up">
                <Template7SectionHeading
                  eyebrow="Gallery"
                  title="Recent Celebrations"
                  className="mb-12"
                />
              </Template7Reveal>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.gallery.map((image, idx) => (
                  <Template7Reveal
                    key={`${image.src}-${idx}`}
                    variant="zoom"
                    delay={0.05 * idx}
                  >
                    <div className="t7-zoom-frame overflow-hidden rounded-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={image.src}
                        alt={image.alt}
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </div>
                  </Template7Reveal>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Template7Footer data={data.chrome} />
    </div>
  );
}
