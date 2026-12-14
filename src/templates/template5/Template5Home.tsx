"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Clock,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type {
  Template5MenuDishItem,
  Template5PillarItem,
  Template5ServiceCard,
} from "./data";
import { Template5Footer } from "./Template5Footer";
import { Template5Header } from "./Template5Header";
import { Template5QuickBookStrip } from "./Template5QuickBookStrip";
import { Template5SectionHeading } from "./Template5SectionHeading";
import type { Template5HomeData } from "./umarella-data";

interface Template5HomeProps {
  data: Template5HomeData;
}

function renderPillarIcon(icon: Template5PillarItem["icon"]) {
  switch (icon) {
    case "chef":
      return <ChefHat className="size-9 stroke-[1.5] text-[#212025]" />;
    case "sparkles":
      return <Sparkles className="size-9 stroke-[1.5] text-[#212025]" />;
    case "clock":
      return <Clock className="size-9 stroke-[1.5] text-[#212025]" />;
    default:
      return <UtensilsCrossed className="size-9 stroke-[1.5] text-[#212025]" />;
  }
}

function renderServiceIcon(icon: Template5ServiceCard["icon"]) {
  switch (icon) {
    case "chef":
      return <ChefHat className="size-12 stroke-[1.4] text-[#212025]" />;
    case "sparkles":
      return <Sparkles className="size-12 stroke-[1.4] text-[#212025]" />;
    default:
      return <UtensilsCrossed className="size-12 stroke-[1.4] text-[#212025]" />;
  }
}

function formatDateLabel(isoDate: string | null): string {
  if (!isoDate) return "Seasonal";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function MosaicDishTile({
  dish,
  heightClass,
  fallbackImage,
}: {
  dish: Template5MenuDishItem;
  heightClass: string;
  fallbackImage: string;
}) {
  const imageSrc = dish.imageUrl || fallbackImage;

  return (
    <div
      className={cn(
        "t5-mosaic-card group relative overflow-hidden bg-[#16161a]",
        heightClass
      )}
    >
      {imageSrc ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={imageSrc}
          alt={dish.imageAlt}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : null}

      <div
        aria-hidden="true"
        className="t5-mosaic-overlay absolute inset-0 bg-[#0b0e0d]/72"
      />

      <div className="t5-mosaic-caption absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center text-white">
        {dish.price && (
          <span className="t5-heading mb-2 text-2xl font-semibold text-[#ff5600] sm:text-3xl">
            {dish.price}
          </span>
        )}
        <h3 className="t5-heading text-2xl leading-tight font-bold text-white sm:text-3xl lg:text-4xl">
          {dish.name}
        </h3>
        {dish.description && (
          <p className="mt-3 line-clamp-2 max-w-xs text-xs leading-relaxed text-white/85 sm:text-sm">
            {dish.description}
          </p>
        )}
        {dish.href && (
          <Button
            asChild
            className="mt-6 h-12 rounded-[6px] border-0 bg-[#ff5600] px-8 text-sm font-medium text-white shadow-none hover:bg-[#e74d00]"
          >
            <Link href={dish.href}>View Menu</Link>
          </Button>
        )}
      </div>
    </div>
  );
}

export function Template5Home({ data }: Template5HomeProps) {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  const defaultTabId = data.menuShowcase?.tabs[0]?.id ?? "";

  return (
    <div id="top" className="t5-root min-h-screen w-full bg-white text-[#212025]">
      <Template5Header data={data.chrome} transparent />

      <main className="flex w-full flex-col">
        {/* 1. Hero Slider */}
        {data.heroSlides.length > 0 && (
          <section aria-label="Welcome showcase" className="relative w-full">
            <Carousel opts={{ loop: data.heroSlides.length > 1 }} className="w-full">
              <CarouselContent className="-ml-0">
                {data.heroSlides.map((slide) => (
                  <CarouselItem key={slide.id} className="pl-0">
                    <div className="relative isolate flex min-h-[640px] w-full items-center overflow-hidden bg-[#16161a] px-6 py-32 sm:min-h-[760px] sm:px-10 lg:min-h-[860px] lg:px-12">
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
                        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#16161a]/88 via-[#16161a]/68 to-[#16161a]/30"
                      />

                      <div className="mx-auto w-full max-w-7xl">
                        <div className="max-w-3xl">
                          <span className="mb-6 inline-block text-base font-medium tracking-wide text-[#ff5600]">
                            {slide.eyebrow}
                          </span>
                          <h1 className="t5-heading text-4xl leading-[1.12] font-bold text-white sm:text-6xl lg:text-[76px]">
                            {slide.title}
                          </h1>
                          {slide.subtitle && (
                            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
                              {slide.subtitle}
                            </p>
                          )}
                          {slide.cta && (
                            <div className="mt-9">
                              <Button
                                asChild
                                className="h-14 rounded-[6px] border-0 bg-[#ff5600] px-10 text-base font-medium tracking-wide text-white shadow-none transition-colors hover:bg-[#e74d00]"
                              >
                                <Link href={slide.cta.href}>
                                  {slide.cta.label}
                                </Link>
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>

              {data.heroSlides.length > 1 && (
                <>
                  <CarouselPrevious className="left-4 hidden size-11 rounded-full border-white/25 bg-black/40 text-white hover:bg-[#ff5600] hover:text-white sm:inline-flex" />
                  <CarouselNext className="right-4 hidden size-11 rounded-full border-white/25 bg-black/40 text-white hover:bg-[#ff5600] hover:text-white sm:inline-flex" />
                </>
              )}
            </Carousel>
          </section>
        )}

        {/* 2. About Highlights + 2x2 Culinary Pillars */}
        {data.aboutHighlights && (
          <section className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 sm:px-10 sm:py-24 lg:grid-cols-12 lg:px-12">
            <div className="lg:col-span-6">
              <Template5SectionHeading
                eyebrow={data.aboutHighlights.eyebrow}
                title={data.aboutHighlights.title}
                align="left"
              />
              {data.aboutHighlights.body && (
                <p className="mt-6 max-w-xl text-base leading-[1.75] text-[#212025]/80">
                  {data.aboutHighlights.body}
                </p>
              )}

              {data.aboutHighlights.pillars.length > 0 && (
                <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {data.aboutHighlights.pillars.map((pillar) => (
                    <div key={pillar.id} className="flex items-center gap-4">
                      <div className="shrink-0">
                        {renderPillarIcon(pillar.icon)}
                      </div>
                      <p className="text-sm leading-relaxed font-medium text-[#212025]">
                        {pillar.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {data.aboutHighlights.imageUrl && (
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-[8px] bg-[#f7f7fd]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.aboutHighlights.imageUrl}
                    alt={data.aboutHighlights.imageAlt}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            )}
          </section>
        )}

        {/* 3. Tabbed Offered Menu Mosaic */}
        {data.menuShowcase && (
          <section aria-label={data.menuShowcase.title} className="w-full">
            <div className="relative isolate bg-[#f7f7fd] px-6 pt-20 pb-12 sm:px-10 lg:px-12">
              <div className="mx-auto max-w-7xl">
                <Template5SectionHeading
                  eyebrow={data.menuShowcase.eyebrow}
                  title={data.menuShowcase.title}
                  align="center"
                  className="mb-12"
                />

                <Tabs defaultValue={defaultTabId} className="w-full">
                  <div className="flex justify-center pb-10">
                    <TabsList className="h-auto flex-wrap justify-center gap-3 bg-transparent p-0 sm:gap-6">
                      {data.menuShowcase.tabs.map((tab) => (
                        <TabsTrigger
                          key={tab.id}
                          value={tab.id}
                          className="t5-tab-trigger t5-heading rounded-none border-0 bg-transparent px-6 py-2.5 text-base font-medium text-[#212025] shadow-none transition-colors hover:text-[#ff5600] data-[state=active]:text-white data-[state=active]:shadow-none"
                        >
                          {tab.title}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </div>

                  {data.menuShowcase.tabs.map((tab) => {
                    const hasMosaicPhotos = tab.dishes.some((d) =>
                      Boolean(d.imageUrl)
                    );
                    const [d0, d1, d2, d3] = tab.dishes;
                    const fallbackBg = data.menuShowcase?.backgroundImageUrl ?? "";

                    return (
                      <TabsContent key={tab.id} value={tab.id} className="mt-0">
                        {hasMosaicPhotos && tab.dishes.length >= 2 ? (
                          <div className="-mx-6 sm:-mx-10 lg:-mx-12">
                            <div className="grid grid-cols-1 md:grid-cols-12">
                              {d0 && (
                                <div className="md:col-span-6 lg:col-span-5">
                                  <MosaicDishTile
                                    dish={d0}
                                    heightClass="h-[360px] lg:h-[620px]"
                                    fallbackImage={fallbackBg}
                                  />
                                </div>
                              )}
                              {d1 && (
                                <div className="md:col-span-6 lg:col-span-4">
                                  <MosaicDishTile
                                    dish={d1}
                                    heightClass="h-[360px] lg:h-[620px]"
                                    fallbackImage={fallbackBg}
                                  />
                                </div>
                              )}
                              {(d2 || d3) && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:col-span-12 lg:col-span-3 lg:grid-cols-1">
                                  {d2 && (
                                    <MosaicDishTile
                                      dish={d2}
                                      heightClass="h-[310px]"
                                      fallbackImage={fallbackBg}
                                    />
                                  )}
                                  {d3 && (
                                    <MosaicDishTile
                                      dish={d3}
                                      heightClass="h-[310px]"
                                      fallbackImage={fallbackBg}
                                    />
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 gap-6 pb-8 md:grid-cols-2">
                            {tab.dishes.map((dish) => (
                              <Card
                                key={dish.id}
                                className="rounded-[8px] border border-neutral-200 bg-white shadow-none ring-0"
                              >
                                <CardContent className="flex items-start justify-between gap-4 p-6">
                                  <div>
                                    <h3 className="t5-heading text-xl font-semibold text-[#212025]">
                                      {dish.name}
                                    </h3>
                                    {dish.description && (
                                      <p className="mt-2 text-sm leading-relaxed text-[#7e7e7e]">
                                        {dish.description}
                                      </p>
                                    )}
                                  </div>
                                  {dish.price && (
                                    <span className="t5-heading shrink-0 text-lg font-semibold tabular-nums text-[#ff5600]">
                                      {dish.price}
                                    </span>
                                  )}
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        )}
                      </TabsContent>
                    );
                  })}
                </Tabs>
              </div>
            </div>
          </section>
        )}

        {/* 4. About-2 Story Split */}
        {data.storySplit && (
          <section className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 sm:px-10 sm:py-24 lg:grid-cols-12 lg:px-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[8px] bg-[#f7f7fd]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.storySplit.imageUrl}
                  alt={data.storySplit.imageAlt}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-8">
              <Template5SectionHeading
                eyebrow={data.storySplit.eyebrow}
                title={data.storySplit.title}
                align="left"
              />

              <div className="mt-6 space-y-4">
                {data.storySplit.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={cn(
                      "text-base leading-[1.8] text-[#212025]",
                      idx === 0 ? "font-medium" : "font-light text-[#5c5c5c]"
                    )}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {data.storySplit.cta && (
                <div className="mt-10">
                  <Button
                    asChild
                    variant="outline"
                    className="h-12 rounded-[5px] border-[#ff5600] bg-transparent px-10 text-sm font-medium text-[#464d65] shadow-none transition-colors hover:bg-[#ff5600] hover:text-white"
                  >
                    <Link href={data.storySplit.cta.href}>
                      {data.storySplit.cta.label}
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* 5. Inline Book A Table Strip */}
        {data.bookingBanner && data.hasReservations && (
          <Template5QuickBookStrip
            eyebrow={data.bookingBanner.eyebrow}
            title={data.bookingBanner.title}
            backgroundImageUrl={data.bookingBanner.backgroundImageUrl}
            reserveHref={data.bookingBanner.reserveHref}
            restaurant={data.restaurant}
            initialAvailability={data.initialAvailability}
          />
        )}

        {/* 6. Our Best Services */}
        {data.services && (
          <section className="mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 sm:py-24 lg:px-12">
            <Template5SectionHeading
              eyebrow={data.services.eyebrow}
              title={data.services.title}
              align="center"
              className="mb-14"
            />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {data.services.items.map((service) => (
                <Card
                  key={service.id}
                  className={cn(
                    "t5-service-card rounded-[8px] border border-transparent bg-white text-center shadow-none ring-0",
                    service.highlighted && "t5-service-card-active"
                  )}
                >
                  <CardContent className="flex flex-col items-center px-7 py-14">
                    <div className="mb-5">{renderServiceIcon(service.icon)}</div>
                    <h3 className="t5-heading mb-4 text-2xl font-semibold text-[#15181d]">
                      {service.title}
                    </h3>
                    <p className="text-sm leading-7 text-[#828282]">
                      {service.text}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Additional Custom Sections */}
        {data.customSections.map((sec) => (
          <section
            key={sec.id}
            className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 py-16 sm:px-10 lg:grid-cols-12 lg:px-12"
          >
            {sec.imageUrl && (
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-[8px] bg-[#f7f7fd]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sec.imageUrl}
                    alt={sec.title}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            )}
            <div className={sec.imageUrl ? "lg:col-span-7" : "lg:col-span-12"}>
              <Template5SectionHeading
                eyebrow={sec.eyebrow}
                title={sec.title}
                align="left"
              />
              {sec.body && (
                <p className="mt-5 max-w-2xl text-base leading-[1.8] text-[#5c5c5c]">
                  {sec.body}
                </p>
              )}
              {sec.cta && (
                <div className="mt-7">
                  <Button
                    asChild
                    className="h-12 rounded-[6px] bg-[#ff5600] px-8 text-sm font-medium text-white shadow-none hover:bg-[#e74d00]"
                  >
                    <Link href={sec.cta.href} className="inline-flex items-center gap-2">
                      <span>{sec.cta.label}</span>
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </section>
        ))}

        {/* 7. About-3 Newsletter / Updates Banner */}
        {data.newsletterBanner && (
          <section className="relative isolate w-full overflow-hidden bg-[#16161a] px-6 py-24 sm:px-10 lg:px-12 lg:py-32">
            {data.newsletterBanner.backgroundImageUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={data.newsletterBanner.backgroundImageUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 -z-20 size-full object-cover"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-gradient-to-r from-[#16161a]/45 via-[#16161a]/75 to-[#16161a]/90"
            />

            <div className="mx-auto flex w-full max-w-7xl justify-end">
              <div className="w-full max-w-xl">
                <Template5SectionHeading
                  eyebrow={data.newsletterBanner.eyebrow}
                  title={data.newsletterBanner.title}
                  align="left"
                  tone="light"
                />
                <p className="mt-5 text-base leading-relaxed text-white/80">
                  {data.newsletterBanner.body}
                </p>

                {subscribed ? (
                  <div className="mt-8 flex items-center gap-3 rounded-[6px] border border-white/20 bg-white/10 px-5 py-4 text-sm text-white backdrop-blur-sm">
                    <CheckCircle2 className="size-5 shrink-0 text-[#ff5600]" />
                    <span>
                      You are subscribed for seasonal updates from{" "}
                      {data.chrome.brandName}.
                    </span>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubscribe}
                    className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-0"
                  >
                    <Input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(event) => setNewsletterEmail(event.target.value)}
                      placeholder="Your Email"
                      aria-label="Email address"
                      className="h-14 flex-1 rounded-[6px] border-0 bg-white px-6 text-base text-[#212025] shadow-none placeholder:text-[#777777] sm:rounded-r-none"
                    />
                    <Button
                      type="submit"
                      className="h-14 rounded-[6px] border-0 bg-[#ff5600] px-9 text-base font-medium text-white shadow-none hover:bg-[#e74d00] sm:rounded-l-none"
                    >
                      Subscribe
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 8. Recent Blog News */}
        {data.blogSection && (
          <section className="mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 sm:py-24 lg:px-12">
            <Template5SectionHeading
              eyebrow={data.blogSection.eyebrow}
              title={data.blogSection.title}
              align="center"
              className="mb-14"
            />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {data.blogSection.posts.map((post) => (
                <article key={post.slug} className="group flex flex-col">
                  <Link
                    href={`${data.chrome.basePath}/blog/${post.slug}`}
                    className="overflow-hidden rounded-[6px] bg-[#f7f7fd]"
                  >
                    {post.coverUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={post.coverUrl}
                        alt={post.title}
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex aspect-[4/3] items-center justify-center bg-[#f7f7fd]">
                        <Badge className="bg-[#ff5600] text-white">
                          {post.category ?? "Journal"}
                        </Badge>
                      </div>
                    )}
                  </Link>

                  <div className="relative z-10 -mt-8 mx-4 rounded-[6px] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-colors group-hover:bg-[#ff5600]">
                    <span className="text-xs font-medium text-[#ff5600] transition-colors group-hover:text-white/90">
                      {formatDateLabel(post.publishedAt)}
                    </span>
                    <h3 className="t5-heading mt-2 text-xl leading-snug font-bold text-[#212025] transition-colors group-hover:text-white">
                      <Link href={`${data.chrome.basePath}/blog/${post.slug}`}>
                        {post.title}
                      </Link>
                    </h3>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <Template5Footer data={data.chrome} />
    </div>
  );
}
