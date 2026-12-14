"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail, Play, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Template6Footer } from "./Template6Footer";
import { Template6Header } from "./Template6Header";
import { Template6QuickBookForm } from "./Template6QuickBookForm";
import { Template6SectionHeading } from "./Template6SectionHeading";
import type { Template6HomeData } from "./umarella-data";

interface Template6HomeProps {
  data: Template6HomeData;
}

function formatDateBadge(isoDate: string | null): string {
  if (!isoDate) return "Seasonal";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function Template6Home({ data }: Template6HomeProps) {
  const [videoOpen, setVideoOpen] = useState(false);
  const [signupEmail, setSignupEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSignup = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!signupEmail.trim()) return;
    setSubscribed(true);
    setSignupEmail("");
  };

  return (
    <div id="top" className="t6-root min-h-screen w-full bg-white text-[#666666]">
      <Template6Header data={data.chrome} />

      <main className="flex w-full flex-col">
        {/* 1. Pato Full-Viewport Hero Carousel */}
        {data.heroSlides.length > 0 && (
          <section aria-label="Hero showcase" className="relative w-full">
            <Carousel
              opts={{ loop: data.heroSlides.length > 1 }}
              className="w-full"
            >
              <CarouselContent className="-ml-0">
                {data.heroSlides.map((slide) => (
                  <CarouselItem key={slide.id} className="pl-0">
                    <div className="relative isolate flex min-h-[620px] w-full flex-col items-center justify-center overflow-hidden bg-[#111111] px-6 py-32 text-center sm:min-h-[760px] lg:min-h-[860px]">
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
                        className="absolute inset-0 -z-10 bg-black/45"
                      />

                      <span className="t6-script mb-4 text-4xl leading-tight text-white sm:text-5xl lg:text-[60px]">
                        {slide.scriptTitle}
                      </span>
                      <h1 className="t6-display max-w-4xl text-4xl leading-[1.1] font-bold tracking-[0.14em] text-white uppercase sm:text-6xl lg:text-[84px]">
                        {slide.title}
                      </h1>

                      {slide.cta && (
                        <div className="mt-9">
                          <Button
                            asChild
                            className="h-10 rounded-[10px] border-0 bg-white px-7 text-xs font-normal tracking-wider text-[#ec1d25] uppercase shadow-none transition-colors hover:bg-[#ec1d25] hover:text-white"
                          >
                            <Link href={slide.cta.href}>{slide.cta.label}</Link>
                          </Button>
                        </div>
                      )}
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>

              {data.heroSlides.length > 1 && (
                <>
                  <CarouselPrevious className="left-6 hidden size-14 rounded-full border-0 bg-black/45 text-white hover:bg-[#ec1d25] hover:text-white sm:inline-flex" />
                  <CarouselNext className="right-6 hidden size-14 rounded-full border-0 bg-black/45 text-white hover:bg-[#ec1d25] hover:text-white sm:inline-flex" />
                </>
              )}
            </Carousel>
          </section>
        )}

        {/* 2. Welcome Split (Pattern Light) */}
        {data.welcome && (
          <section className="t6-pattern-light w-full px-6 py-24 sm:px-10 lg:px-12">
            <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="flex flex-col items-center text-center lg:col-span-6">
                <Template6SectionHeading
                  scriptEyebrow={data.welcome.scriptEyebrow}
                  title={data.welcome.title}
                  align="center"
                />
                <p className="mt-8 max-w-lg text-[15px] leading-[1.7] text-[#666666]">
                  {data.welcome.body}
                </p>
                {data.welcome.cta && (
                  <Link
                    href={data.welcome.cta.href}
                    className="mt-7 inline-flex items-center gap-2.5 text-xs tracking-wider text-[#222222] uppercase transition-colors hover:text-[#ec1d25]"
                  >
                    <span>{data.welcome.cta.label}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                )}
              </div>

              {data.welcome.imageUrl && (
                <div className="flex justify-center lg:col-span-6">
                  <div className="t6-zoom-frame w-full max-w-md overflow-hidden rounded-[10px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={data.welcome.imageUrl}
                      alt={data.welcome.imageAlt}
                      loading="lazy"
                      className="aspect-square w-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* 3. Discover Parallax Banner + 3 Feature Cards */}
        {data.discover && (
          <section className="w-full">
            <div className="relative isolate flex min-h-[340px] w-full items-center justify-center overflow-hidden bg-[#111111] px-6 py-28 text-center">
              {data.discover.bannerImageUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={data.discover.bannerImageUrl}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="absolute inset-0 -z-20 size-full object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-black/50"
              />
              <Template6SectionHeading
                scriptEyebrow={data.discover.scriptEyebrow}
                title={data.discover.title}
                align="center"
                tone="light"
              />
            </div>

            <div className="bg-white px-6 pt-20 pb-24 sm:px-10 lg:px-12">
              <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-3">
                {data.discover.cards.map((card) => (
                  <article key={card.id} className="flex flex-col">
                    {card.imageUrl && (
                      <div className="t6-zoom-frame overflow-hidden rounded-[10px] bg-neutral-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={card.imageUrl}
                          alt={card.imageAlt}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="pt-8">
                      <h3 className="t6-display text-xl font-medium tracking-[0.12em] text-[#333333] uppercase transition-colors hover:text-[#ec1d25]">
                        {card.title}
                      </h3>
                      <p className="mt-3 text-[15px] leading-[1.7] text-[#666666]">
                        {card.text}
                      </p>
                      {card.href && (
                        <Link
                          href={card.href}
                          className="mt-5 inline-flex items-center gap-2 text-xs tracking-wider text-[#222222] uppercase transition-colors hover:text-[#ec1d25]"
                        >
                          <span>Learn More</span>
                          <ArrowRight className="size-3.5" />
                        </Link>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 4. Our Menu Visual Mosaic (Pattern Menu with floating white pill buttons) */}
        {data.ourMenu && (
          <section className="t6-pattern-menu w-full px-6 py-24 sm:px-10 lg:px-12">
            <div className="mx-auto max-w-7xl">
              <Template6SectionHeading
                scriptEyebrow={data.ourMenu.scriptEyebrow}
                title={data.ourMenu.title}
                align="center"
                className="mb-12"
              />

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.ourMenu.cards.map((card, idx) => (
                  <Link
                    key={card.id}
                    href={card.href}
                    className={cn(
                      "t6-zoom-frame group relative block overflow-hidden rounded-[10px] bg-[#222222]",
                      idx === 2 && "sm:col-span-2 lg:col-span-1"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={card.imageUrl}
                      alt={card.imageAlt}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/30">
                      <span className="t6-display rounded-[10px] bg-white/92 px-7 py-3.5 text-lg font-medium tracking-[0.12em] text-[#333333] uppercase transition-colors group-hover:bg-[#ec1d25] group-hover:text-white">
                        {card.title}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 5. Upcoming Events Split Card */}
        {data.eventShowcase && (
          <section className="relative isolate w-full overflow-hidden bg-[#111111] px-6 py-24 sm:px-10 lg:px-12">
            {data.eventShowcase.backgroundImageUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={data.eventShowcase.backgroundImageUrl}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="absolute inset-0 -z-20 size-full object-cover"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-black/65"
            />

            <div className="mx-auto max-w-6xl">
              <Template6SectionHeading
                scriptEyebrow={data.eventShowcase.scriptEyebrow}
                title={data.eventShowcase.title}
                align="center"
                tone="light"
                className="mb-14"
              />

              <div className="grid grid-cols-1 overflow-hidden rounded-[10px] bg-white lg:grid-cols-12">
                <div className="relative min-h-[320px] bg-[#222222] lg:col-span-6">
                  {data.eventShowcase.cardImageUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={data.eventShowcase.cardImageUrl}
                      alt={data.eventShowcase.cardTitle}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  )}
                  <div className="bg-[#cf2227]/92 px-4 py-2.5 text-center text-xs tracking-wider text-white uppercase lg:absolute lg:top-0 lg:bottom-0 lg:left-0 lg:flex lg:w-12 lg:items-center lg:justify-center lg:p-0">
                    <span className="lg:-rotate-90 lg:whitespace-nowrap">
                      {data.eventShowcase.dateLabel}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center p-8 text-center sm:p-12 lg:col-span-6">
                  <h3 className="t6-display text-2xl font-medium tracking-[0.1em] text-[#222222] uppercase">
                    {data.eventShowcase.cardTitle}
                  </h3>
                  <p className="mt-4 max-w-md text-[15px] leading-[1.7] text-[#666666]">
                    {data.eventShowcase.cardBody}
                  </p>

                  {data.eventShowcase.stats.length > 0 && (
                    <div className="mt-8 grid w-full max-w-md grid-cols-2 gap-4 sm:grid-cols-4">
                      {data.eventShowcase.stats.map((stat) => (
                        <div key={stat.label}>
                          <p className="text-3xl font-bold text-[#ec1d25] tabular-nums">
                            {stat.value}
                          </p>
                          <p className="mt-1 text-[11px] font-bold tracking-wider text-[#999999] uppercase">
                            {stat.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <Link
                    href={data.eventShowcase.cta.href}
                    className="mt-9 inline-flex items-center gap-2 text-xs tracking-wider text-[#222222] uppercase transition-colors hover:text-[#ec1d25]"
                  >
                    <span>{data.eventShowcase.cta.label}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 6. Inline Book Table Split */}
        {data.bookingSplit &&
          data.hasReservations &&
          data.initialAvailability &&
          data.chrome.reserveHref && (
            <section className="t6-pattern-light w-full px-6 py-24 sm:px-10 lg:px-12">
              <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <Template6SectionHeading
                    scriptEyebrow={data.bookingSplit.scriptEyebrow}
                    title={data.bookingSplit.title}
                    align="center"
                    className="mb-10"
                  />
                  <Template6QuickBookForm
                    restaurant={data.restaurant}
                    initialAvailability={data.initialAvailability}
                    reserveHref={data.chrome.reserveHref}
                  />
                </div>

                {data.bookingSplit.imageUrl && (
                  <div className="flex justify-center lg:col-span-6">
                    <div className="t6-zoom-frame w-full max-w-md overflow-hidden rounded-[10px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.bookingSplit.imageUrl}
                        alt={data.bookingSplit.imageAlt}
                        loading="lazy"
                        className="aspect-[4/5] w-full object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

        {/* 7. Customer Reviews Carousel */}
        {data.reviews && (
          <section className="w-full bg-white px-6 py-24 sm:px-10 lg:px-12">
            <div className="mx-auto max-w-4xl text-center">
              <Template6SectionHeading
                scriptEyebrow={data.reviews.scriptEyebrow}
                title={data.reviews.title}
                align="center"
                className="mb-12"
              />

              <Carousel opts={{ loop: data.reviews.items.length > 1 }}>
                <CarouselContent>
                  {data.reviews.items.map((item) => (
                    <CarouselItem key={item.id}>
                      <div className="flex flex-col items-center px-4 py-4">
                        <div className="flex size-28 items-center justify-center overflow-hidden rounded-full border-4 border-[#ec1d25] bg-[#f6f4f0]">
                          {item.imageUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              loading="lazy"
                              className="size-full object-cover"
                            />
                          ) : (
                            <span className="t6-display text-2xl font-bold text-[#ec1d25]">
                              {item.initials}
                            </span>
                          )}
                        </div>

                        <p className="mt-8 max-w-2xl text-base leading-relaxed text-[#666666] sm:text-lg">
                          &ldquo;{item.quote}&rdquo;
                        </p>

                        <div
                          className="mt-4 flex items-center gap-1 text-[#ec1d25]"
                          aria-label="5 out of 5 stars"
                        >
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className="size-4 fill-[#ec1d25] text-[#ec1d25]"
                            />
                          ))}
                        </div>

                        <p className="mt-6 text-xs tracking-wider text-[#222222] uppercase">
                          {item.name} — {item.role}
                        </p>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>

                {data.reviews.items.length > 1 && (
                  <div className="mt-8 flex justify-center gap-3">
                    <CarouselPrevious className="static translate-y-0 border-[#d9d9d9] text-[#222222] hover:border-[#ec1d25] hover:bg-[#ec1d25] hover:text-white" />
                    <CarouselNext className="static translate-y-0 border-[#d9d9d9] text-[#222222] hover:border-[#ec1d25] hover:bg-[#ec1d25] hover:text-white" />
                  </div>
                )}
              </Carousel>
            </div>
          </section>
        )}

        {/* 8. Video Story Banner */}
        {data.videoBanner && (
          <section className="relative isolate flex min-h-[420px] w-full items-center justify-center overflow-hidden bg-[#111111] px-6 py-28 text-center">
            {data.videoBanner.backgroundImageUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={data.videoBanner.backgroundImageUrl}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="absolute inset-0 -z-20 size-full object-cover"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-black/50"
            />

            <div className="flex flex-col items-center">
              <Template6SectionHeading
                scriptEyebrow={data.videoBanner.scriptEyebrow}
                title={data.videoBanner.title}
                align="center"
                tone="light"
              />
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                aria-label="Play kitchen story video"
                className="mt-10 flex size-18 items-center justify-center rounded-full bg-white text-[#222222] transition-all hover:scale-110 hover:bg-[#ec1d25] hover:text-white"
              >
                <Play className="ml-1 size-6 fill-current" />
              </button>
            </div>
          </section>
        )}

        {/* Optional Custom Sections */}
        {data.customSections.map((sec) => (
          <section
            key={sec.id}
            className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 py-20 sm:px-10 lg:grid-cols-12 lg:px-12"
          >
            {sec.imageUrl && (
              <div className="t6-zoom-frame overflow-hidden rounded-[10px] lg:col-span-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sec.imageUrl}
                  alt={sec.title}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            )}
            <div className={sec.imageUrl ? "lg:col-span-7" : "lg:col-span-12"}>
              <Template6SectionHeading
                scriptEyebrow={sec.eyebrow}
                title={sec.title}
                align="left"
              />
              {sec.body && (
                <p className="mt-5 max-w-2xl text-[15px] leading-[1.7] text-[#666666]">
                  {sec.body}
                </p>
              )}
              {sec.cta && (
                <Link
                  href={sec.cta.href}
                  className="mt-6 inline-flex items-center gap-2 text-xs tracking-wider text-[#222222] uppercase hover:text-[#ec1d25]"
                >
                  <span>{sec.cta.label}</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              )}
            </div>
          </section>
        ))}

        {/* 9. Latest Blog News */}
        {data.blogSection && (
          <section className="w-full bg-white px-6 py-24 sm:px-10 lg:px-12">
            <div className="mx-auto max-w-7xl">
              <Template6SectionHeading
                scriptEyebrow={data.blogSection.scriptEyebrow}
                title={data.blogSection.title}
                align="center"
                className="mb-12"
              />

              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.blogSection.posts.map((post) => (
                  <article key={post.slug} className="flex flex-col">
                    <Link
                      href={`${data.chrome.basePath}/blog/${post.slug}`}
                      className="t6-zoom-frame relative overflow-hidden rounded-[10px] bg-neutral-100"
                    >
                      {post.coverUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={post.coverUrl}
                          alt={post.title}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      )}
                      <span className="absolute bottom-3 left-3.5 rounded-[4px] bg-black/60 px-3.5 py-1 text-xs text-white">
                        {formatDateBadge(post.publishedAt)}
                      </span>
                    </Link>

                    <div className="pt-8">
                      <h3 className="t6-display text-xl font-medium tracking-[0.1em] text-[#333333] uppercase transition-colors hover:text-[#ec1d25]">
                        <Link href={`${data.chrome.basePath}/blog/${post.slug}`}>
                          {post.title}
                        </Link>
                      </h3>
                      {post.excerpt && (
                        <p className="mt-3 text-[15px] leading-[1.7] text-[#666666]">
                          {post.excerpt}
                        </p>
                      )}
                      <Link
                        href={`${data.chrome.basePath}/blog/${post.slug}`}
                        className="mt-5 inline-flex items-center gap-2 text-xs tracking-wider text-[#222222] uppercase transition-colors hover:text-[#ec1d25]"
                      >
                        <span>Continue Reading</span>
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 10. Specials Sign Up Strip */}
        <section className="t6-pattern-light w-full px-6 py-20">
          <div className="mx-auto flex max-w-4xl flex-col items-center justify-center gap-5 sm:flex-row">
            <span className="t6-display text-lg font-medium tracking-[0.12em] text-[#333333] uppercase">
              {data.signupStrip.label}
            </span>

            {subscribed ? (
              <div className="flex items-center gap-2.5 rounded-[10px] border-2 border-[#d9d9d9] bg-white px-5 py-3 text-sm text-[#222222]">
                <CheckCircle2 className="size-4 text-[#ec1d25]" />
                <span>Subscribed for seasonal updates!</span>
              </div>
            ) : (
              <form
                onSubmit={handleSignup}
                className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="Email Address"
                    aria-label="Email Address"
                    className="h-12 rounded-[10px] border-2 border-[#d9d9d9] bg-white pr-10 pl-4 text-sm text-[#666666]"
                  />
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-[#999999]"
                  />
                </div>
                <Button
                  type="submit"
                  className="h-12 rounded-[10px] bg-[#111111] px-8 text-xs font-normal tracking-widest text-white uppercase shadow-none hover:bg-[#ec1d25]"
                >
                  Sign-Up
                </Button>
              </form>
            )}
          </div>
        </section>
      </main>

      <Dialog open={videoOpen} onOpenChange={setVideoOpen}>
        <DialogContent className="max-w-3xl bg-[#111111] text-white">
          <DialogHeader>
            <DialogTitle className="t6-display text-xl tracking-wider uppercase">
              {data.chrome.brandName}
            </DialogTitle>
            {data.videoBanner?.storySummary && (
              <DialogDescription className="text-sm text-white/75">
                {data.videoBanner.storySummary}
              </DialogDescription>
            )}
          </DialogHeader>
          {data.videoBanner?.embedUrl ? (
            <div className="aspect-video w-full overflow-hidden rounded-[8px]">
              <iframe
                src={data.videoBanner.embedUrl}
                title={`${data.chrome.brandName} story video`}
                allowFullScreen
                className="size-full border-0"
              />
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-white/75">
              {data.videoBanner?.storySummary ||
                `Experience ${data.chrome.brandName} in person.`}
            </p>
          )}
        </DialogContent>
      </Dialog>

      <Template6Footer data={data.chrome} />
    </div>
  );
}
