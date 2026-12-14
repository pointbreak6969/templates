"use client";

import Link from "next/link";
import { MessageSquare, Quote, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import type {
  UmarellaAvailabilityResponse,
  UmarellaRestaurant,
} from "@/shared/umarella-types";
import {
  type Template4BlogPostCard,
  type Template4ChromeData,
  type Template4CtaLink,
  type Template4HeroSlide,
  type Template4MenuPreviewGroup,
  type Template4TeamMember,
  type Template4TestimonialItem,
} from "./data";
import { Template4CtaBanner } from "./Template4CtaBanner";
import { Template4Footer } from "./Template4Footer";
import { Template4Header } from "./Template4Header";
import { Template4QuickBookCard } from "./Template4QuickBookCard";
import { Template4SectionHeading } from "./Template4SectionHeading";

interface Template4HomeProps {
  chrome: Template4ChromeData;
  restaurant: UmarellaRestaurant;
  initialAvailability: UmarellaAvailabilityResponse | null;
  heroSlides: Template4HeroSlide[];
  about: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
    imageUrl: string;
    imageAlt: string;
  } | null;
  introBanner: {
    eyebrow: string;
    title: string;
    subtitle: string;
    imageUrl: string;
    cta: Template4CtaLink | null;
  } | null;
  menuGroups: Template4MenuPreviewGroup[];
  testimonials: {
    eyebrow: string;
    title: string;
    backgroundImageUrl: string;
    items: Template4TestimonialItem[];
  };
  chefs: {
    eyebrow: string;
    title: string;
    members: Template4TeamMember[];
  };
  ingredients: {
    eyebrow: string;
    title: string;
    body: string;
    items: { title: string; text: string }[];
    images: { src: string; alt: string }[];
    cta: Template4CtaLink | null;
  } | null;
  recentPosts: Template4BlogPostCard[];
  bottomCta: {
    title: string;
    buttonLabel: string;
    buttonHref: string;
  } | null;
}

function formatDateLabel(isoDate: string | null): string {
  if (!isoDate) return "Seasonal";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function Template4Home({
  chrome,
  restaurant,
  initialAvailability,
  heroSlides,
  about,
  introBanner,
  menuGroups,
  testimonials,
  chefs,
  ingredients,
  recentPosts,
  bottomCta,
}: Template4HomeProps) {
  return (
    <div id="top" className="min-h-screen w-full bg-white text-[#666666]">
      <Template4Header data={chrome} />

      <main className="flex w-full flex-col">
        {/* 1. Taste.it Hero Slider */}
        {heroSlides.length > 0 && (
          <section aria-label="Featured showcase" className="relative w-full">
          <Carousel opts={{ loop: true }} className="w-full">
            <CarouselContent className="-ml-0">
              {heroSlides.map((slide) => (
                <CarouselItem key={slide.id} className="pl-0">
                  <div className="relative isolate flex min-h-[560px] w-full items-center justify-center overflow-hidden bg-[#1a1a1a] px-6 py-32 text-center sm:min-h-[680px] lg:min-h-[760px]">
                    {slide.imageUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={slide.imageUrl}
                        alt={slide.imageAlt}
                        className="absolute inset-0 -z-20 size-full object-cover"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 bg-black/50"
                    />

                    <div className="mx-auto mt-10 flex max-w-4xl flex-col items-center">
                      <span className="inline-block border border-white/60 px-3.5 py-1 text-[11px] font-medium tracking-[0.22em] text-white/95 uppercase">
                        {slide.eyebrow}
                      </span>

                      <h1
                        style={{
                          fontFamily: "var(--font-template4-script), cursive",
                        }}
                        className="mt-5 text-5xl leading-[1.08] font-normal text-white sm:text-7xl lg:text-[96px]"
                      >
                        {slide.title}
                      </h1>

                      <div className="mt-4 flex items-center gap-5">
                        <span
                          aria-hidden="true"
                          className="hidden h-px w-16 bg-[#e52b34] sm:block"
                        />
                        <span className="text-sm font-bold tracking-[0.35em] text-[#e52b34] uppercase sm:text-base">
                          {slide.accentLabel}
                        </span>
                        <span
                          aria-hidden="true"
                          className="hidden h-px w-16 bg-[#e52b34] sm:block"
                        />
                      </div>

                      <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
                        {slide.subtitle}
                      </p>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>

            <CarouselPrevious className="left-4 hidden size-10 border-white/25 bg-black/40 text-white hover:bg-[#e52b34] hover:text-white sm:inline-flex" />
            <CarouselNext className="right-4 hidden size-10 border-white/25 bg-black/40 text-white hover:bg-[#e52b34] hover:text-white sm:inline-flex" />
          </Carousel>
          </section>
        )}

        {/* 2. Split Red Quick-Book Card + Welcome / About */}
        {(initialAvailability || about) && (
          <section aria-label="Book a table and story" className="w-full bg-white">
            <div className="mx-auto max-w-6xl px-0 sm:px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {initialAvailability && (
                  <div className="lg:col-span-4">
                    <Template4QuickBookCard
                      restaurant={restaurant}
                      initialAvailability={initialAvailability}
                      reserveHref={
                        chrome.reserveHref ?? `${chrome.basePath}/reserve`
                      }
                    />
                  </div>
                )}

                {about && (
                  <div
                    className={`relative isolate overflow-hidden bg-[#fafafa] ${
                      initialAvailability ? "lg:col-span-8" : "lg:col-span-12"
                    }`}
                  >
                    {about.imageUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={about.imageUrl}
                        alt={about.imageAlt}
                        loading="lazy"
                        className="absolute inset-0 -z-20 size-full object-cover object-right opacity-20 lg:opacity-30"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 bg-gradient-to-r from-white via-white/90 to-white/60"
                    />

                    <div className="flex h-full flex-col justify-center px-7 py-14 sm:px-12 lg:py-20">
                      <div className="max-w-lg">
                        <Template4SectionHeading
                          eyebrow={about.eyebrow}
                          title={about.title}
                          align="left"
                        />
                        {about.paragraphs.length > 0 && (
                          <div className="mt-6 space-y-4 text-[15px] leading-[1.85] text-[#666666]">
                            {about.paragraphs.map((paragraph, idx) => (
                              <p key={idx}>{paragraph}</p>
                            ))}
                          </div>
                        )}
                        {chrome.aboutHref && (
                          <div className="mt-7">
                            <Button
                              asChild
                              className="h-11 rounded-[2px] border-0 bg-[#e52b34] px-6 text-sm font-medium text-white shadow-none hover:bg-[#c82028]"
                            >
                              <Link href={chrome.aboutHref}>
                                Discover our story
                              </Link>
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 3. Full-bleed Intro Banner */}
        {introBanner && (
          <section
            aria-label={introBanner.title}
            className="relative isolate flex w-full items-center justify-center overflow-hidden bg-[#1a1a1a] px-6 py-24 text-center sm:py-28"
          >
            {introBanner.imageUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={introBanner.imageUrl}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="absolute inset-0 -z-20 size-full object-cover"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-black/55"
            />

            <div className="mx-auto flex max-w-3xl flex-col items-center">
              <span className="text-xs font-bold tracking-[0.3em] text-white/90 uppercase">
                {introBanner.eyebrow}
              </span>
              <h2 className="mt-3 text-3xl leading-tight font-black text-white sm:text-[42px]">
                {introBanner.title}
              </h2>
              {introBanner.subtitle && (
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
                  {introBanner.subtitle}
                </p>
              )}
              {introBanner.cta && (
                <Button
                  asChild
                  variant="outline"
                  className="mt-6 h-11 rounded-[2px] border-white/85 bg-transparent px-7 text-sm font-medium text-white shadow-none hover:bg-white hover:text-[#e52b34]"
                >
                  <Link href={introBanner.cta.href}>
                    {introBanner.cta.label}
                  </Link>
                </Button>
              )}
            </div>
          </section>
        )}

        {/* 4. Dashed-Border Menu Showcase */}
        {menuGroups.length > 0 && (
          <section className="w-full bg-white px-6 py-20 sm:py-28">
            <div className="mx-auto max-w-6xl">
            <Template4SectionHeading
              eyebrow="Specialties"
              title="Our Menu"
              className="mb-14"
            />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {menuGroups.map((group) => (
                <div
                  key={group.id}
                  className="group relative border-[1.5px] border-dashed border-[#e5e5e5] bg-[#fcfcfc] px-6 pt-10 pb-4 transition-colors duration-300 hover:border-[#e52b34]"
                >
                  <Utensils
                    aria-hidden="true"
                    className="absolute top-3 left-3 size-8 stroke-[1.25] text-black/8 transition-colors group-hover:text-[#e52b34]/20"
                  />

                  <h3 className="mb-7 text-center text-xl font-bold tracking-wide text-black/85 uppercase">
                    {group.title}
                  </h3>

                  <div className="divide-y divide-dashed divide-[#e5e5e5]">
                    {group.items.map((item) => (
                      <div
                        key={item.id}
                        className="group/item flex items-start gap-4 py-5 first:pt-0"
                      >
                        <div className="size-20 shrink-0 overflow-hidden rounded-full bg-[#eeeeee]">
                          {item.imageUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              loading="lazy"
                              className="size-full object-cover"
                            />
                          ) : (
                            <div className="flex size-full items-center justify-center text-xs font-bold text-[#999999]">
                              CD
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-[17px] leading-snug font-medium text-black/85 transition-colors group-hover/item:text-[#e52b34]">
                              {item.name}
                            </h4>
                            <div className="shrink-0 text-right">
                              {item.price && (
                                <span className="text-lg font-semibold text-[#e52b34] tabular-nums">
                                  {item.price}
                                </span>
                              )}
                              {item.originalPrice && (
                                <span className="block text-xs text-[#999999] line-through tabular-nums">
                                  {item.originalPrice}
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-black/65">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {chrome.menuHref && (
              <div className="mt-12 text-center">
                <Button
                  asChild
                  className="h-12 rounded-[2px] border border-[#e52b34] bg-[#e52b34] px-8 text-sm font-medium text-white shadow-none transition-colors hover:bg-transparent hover:text-[#e52b34]"
                >
                  <Link href={chrome.menuHref}>View Full Menu</Link>
                </Button>
              </div>
            )}
            </div>
          </section>
        )}

        {/* 5. Testimonials Section */}
        {testimonials.items.length > 0 && (
          <section className="relative isolate w-full overflow-hidden bg-[#1a1a1a] px-6 py-24 text-white sm:py-28">
            {testimonials.backgroundImageUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={testimonials.backgroundImageUrl}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="absolute inset-0 -z-20 size-full object-cover"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-black/60"
            />

            <div className="mx-auto max-w-4xl">
              <Template4SectionHeading
                eyebrow={testimonials.eyebrow}
                title={testimonials.title}
                tone="light"
                className="mb-12"
              />

              <Carousel opts={{ loop: true }} className="mx-auto max-w-2xl">
                <CarouselContent>
                  {testimonials.items.map((item) => (
                    <CarouselItem key={item.id}>
                      <div className="flex flex-col items-center px-4 text-center">
                        <p className="text-lg leading-[1.8] text-white/90 sm:text-xl">
                          &ldquo;{item.quote}&rdquo;
                        </p>

                        <div className="relative mt-7 mb-4 flex size-24 items-center justify-center rounded-full bg-white/15 text-xl font-bold text-white ring-2 ring-white/25">
                          {item.imageUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              loading="lazy"
                              className="size-full rounded-full object-cover"
                            />
                          ) : (
                            <span>{item.initials}</span>
                          )}
                          <span className="absolute right-0 bottom-0 flex size-9 items-center justify-center rounded-full bg-[#e52b34] text-white">
                            <Quote className="size-4" />
                          </span>
                        </div>

                        <p className="text-lg font-medium text-white">
                          {item.name}
                        </p>
                        <span className="text-xs tracking-[0.2em] text-white/70 uppercase">
                          {item.role}
                        </span>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="-left-2 border-white/25 bg-black/40 text-white hover:bg-[#e52b34] hover:text-white sm:-left-10" />
                <CarouselNext className="-right-2 border-white/25 bg-black/40 text-white hover:bg-[#e52b34] hover:text-white sm:-right-10" />
              </Carousel>
            </div>
          </section>
        )}

        {/* 6. Master Chefs / Team */}
        {chefs.members.length > 0 && (
          <section className="w-full bg-[#fafafa] px-6 py-20 sm:py-28">
            <div className="mx-auto max-w-6xl">
              <Template4SectionHeading
                eyebrow={chefs.eyebrow}
                title={chefs.title}
                className="mb-14"
              />

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {chefs.members.map((member) => (
                  <div key={member.name} className="group relative pb-3">
                    <div className="relative bg-white shadow-sm">
                      <div className="aspect-[4/4] w-full overflow-hidden bg-[#eaeaea]">
                        {member.imageUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={member.imageUrl}
                            alt={member.name}
                            loading="lazy"
                            className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center bg-[#1a1a1a] text-3xl font-black text-[#e52b34]">
                            {member.initials}
                          </div>
                        )}
                      </div>

                      <div className="relative z-10 bg-white px-6 py-5">
                        <h3 className="text-lg font-semibold text-black/85">
                          {member.name}
                        </h3>
                        <span className="mt-0.5 block text-xs font-medium tracking-wider text-black/40 uppercase">
                          {member.role}
                        </span>
                        <p className="mt-3 text-sm leading-relaxed text-[#666666]">
                          {member.bio}
                        </p>
                      </div>
                    </div>

                    {/* Taste.it signature angled crimson accent */}
                    <div
                      aria-hidden="true"
                      className="absolute bottom-1 left-5 h-4 w-10 -skew-y-12 bg-[#e52b34]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute bottom-1 left-12 h-4 w-10 skew-y-12 bg-[#e52b34]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 7. Perfect Ingredients / Secrets Split */}
        {ingredients && (
          <section className="w-full bg-white px-6 py-20 sm:py-24">
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
              {ingredients.images.length > 0 && (
                <div
                  className={
                    ingredients.images.length >= 2
                      ? "grid grid-cols-2 gap-4 lg:col-span-6"
                      : "lg:col-span-6"
                  }
                >
                  {ingredients.images.slice(0, 2).map((img, idx) => (
                    <div
                      key={img.src}
                      className={
                        ingredients.images.length >= 2
                          ? "aspect-[3/4] overflow-hidden bg-[#fafafa]"
                          : "aspect-[4/3] overflow-hidden bg-[#fafafa]"
                      }
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.src}
                        alt={
                          img.alt ||
                          (idx === 0 ? "Kitchen craft" : "Seasonal ingredients")
                        }
                        loading="lazy"
                        className="size-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div
                className={`${
                  ingredients.images.length > 0
                    ? "lg:col-span-6 lg:pl-6"
                    : "lg:col-span-12"
                }`}
              >
                <Template4SectionHeading
                  eyebrow={ingredients.eyebrow}
                  title={ingredients.title}
                  align="left"
                />
                {ingredients.body && (
                  <p className="mt-6 text-[15px] leading-[1.9] text-[#666666]">
                    {ingredients.body}
                  </p>
                )}
                {ingredients.cta && (
                  <Button
                    asChild
                    className="mt-7 h-11 rounded-[2px] border border-[#e52b34] bg-[#e52b34] px-6 text-sm font-medium text-white shadow-none hover:bg-transparent hover:text-[#e52b34]"
                  >
                    <Link href={ingredients.cta.href}>
                      {ingredients.cta.label}
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 8. Recent Blog / Journal */}
        {recentPosts.length > 0 && (
          <section className="w-full bg-[#fafafa] px-6 py-20 sm:py-28">
            <div className="mx-auto max-w-6xl">
              <Template4SectionHeading
                eyebrow="Blog"
                title="Recent Blog"
                className="mb-14"
              />

              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {recentPosts.map((post) => (
                  <article
                    key={post.slug}
                    className="group relative bg-white pb-1.5"
                  >
                    <Link
                      href={`${chrome.basePath}/blog/${post.slug}`}
                      className="block h-[250px] overflow-hidden bg-[#eeeeee]"
                    >
                      {post.coverUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={post.coverUrl}
                          alt={post.title}
                          loading="lazy"
                          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                    </Link>

                    <div className="relative z-10 bg-white px-6 pt-5 pb-6">
                      <div className="flex flex-wrap items-center gap-3 text-xs font-medium tracking-wider text-black/55 uppercase">
                        <span>{formatDateLabel(post.publishedAt)}</span>
                        <span>·</span>
                        <span>{post.author}</span>
                      </div>

                      <h3 className="mt-2.5 text-xl leading-snug font-semibold text-black">
                        <Link
                          href={`${chrome.basePath}/blog/${post.slug}`}
                          className="transition-colors hover:text-[#e52b34]"
                        >
                          {post.title}
                        </Link>
                      </h3>

                      <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#666666]">
                        {post.excerpt}
                      </p>

                      <div className="mt-5 flex items-center justify-between">
                        <Button
                          asChild
                          size="sm"
                          className="h-9 rounded-[2px] border border-[#e52b34] bg-[#e52b34] px-4 text-xs font-medium text-white shadow-none hover:bg-transparent hover:text-[#e52b34]"
                        >
                          <Link
                            href={`${chrome.basePath}/blog/${post.slug}`}
                          >
                            Read more
                          </Link>
                        </Button>
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/5 px-2.5 py-1 text-xs text-black/45">
                          <MessageSquare className="size-3" />
                          <span>{post.category ?? "Story"}</span>
                        </span>
                      </div>
                    </div>

                    {/* Taste.it signature bottom hover bar */}
                    <div
                      aria-hidden="true"
                      className="mx-5 h-2 rounded-[2px] bg-[#f0f0f0] transition-all duration-300 group-hover:h-3 group-hover:bg-[#e52b34]"
                    />
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 9. Crimson CTA Banner */}
        {bottomCta && (
          <Template4CtaBanner
            title={bottomCta.title}
            buttonLabel={bottomCta.buttonLabel}
            buttonHref={bottomCta.buttonHref}
          />
        )}
      </main>

      <Template4Footer data={chrome} />
    </div>
  );
}
