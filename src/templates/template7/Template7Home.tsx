"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Armchair,
  ArrowRight,
  BadgeCheck,
  ChefHat,
  Coffee,
  PartyPopper,
  Play,
  Quote,
  Sandwich,
  Share2,
  Star,
  Truck,
  Users,
  UtensilsCrossed,
  Wine,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type {
  Template7HomeData,
  Template7MenuItemRow,
  Template7ServiceIcon,
} from "./data";
import { Template7BookForm } from "./Template7BookForm";
import { Template7Counter } from "./Template7Counter";
import { Template7Footer } from "./Template7Footer";
import { Template7Header } from "./Template7Header";
import { Template7Reveal } from "./Template7Reveal";
import { Template7SectionHeading } from "./Template7SectionHeading";

interface Template7HomeProps {
  data: Template7HomeData;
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

function formatDateBadge(isoDate: string | null): { day: string; month: string } {
  if (!isoDate) return { day: "—", month: "Seasonal" };
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return { day: "—", month: isoDate };
  return {
    day: new Intl.DateTimeFormat("en-US", { day: "2-digit" }).format(parsed),
    month: new Intl.DateTimeFormat("en-US", { month: "short" }).format(parsed),
  };
}

function ServiceIcon({ icon }: { icon: Template7ServiceIcon }) {
  const Icon = SERVICE_ICONS[icon];
  return <Icon className="t7-service-icon mx-auto mb-5 size-16 text-[#d4a762]" />;
}

export function Template7Home({ data }: Template7HomeProps) {
  const [videoOpen, setVideoOpen] = useState(false);
  const [activeEvent, setActiveEvent] = useState<
    Template7HomeData["events"]["items"][number] | null
  >(null);
  const [activeDish, setActiveDish] = useState<Template7MenuItemRow | null>(
    null
  );

  const testimonialRows = [
    data.testimonials.items,
    [...data.testimonials.items].reverse(),
  ];

  return (
    <div id="top" className="t7-root min-h-screen w-full bg-white">
      <Template7Header data={data.chrome} />

      <main className="flex w-full flex-col">
        {/* 1. Hero */}
        <section className="w-full bg-[#FFFCF8]">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-16 sm:px-10 lg:grid-cols-12 lg:px-12 lg:py-24">
            <div className="lg:col-span-7">
              <Template7Reveal variant="down">
                <span className="t7-eyebrow">{data.hero.eyebrow}</span>
              </Template7Reveal>
              <Template7Reveal variant="down" delay={0.1}>
                <h1 className="t7-script mt-6 text-4xl leading-[1.12] text-[#050709] sm:text-5xl lg:text-6xl">
                  {data.hero.title}
                  {!data.hero.title
                    .toLowerCase()
                    .includes(data.hero.brand.toLowerCase()) && (
                    <span className="text-[#d4a762]"> {data.hero.brand}</span>
                  )}
                </h1>
              </Template7Reveal>
              <Template7Reveal variant="up" delay={0.2}>
                <p className="mt-5 max-w-xl text-base leading-[1.8] text-[#7d7468]">
                  {data.hero.body}
                </p>
              </Template7Reveal>
              <Template7Reveal variant="left" delay={0.3}>
                <div className="mt-8 flex flex-wrap gap-3">
                  {data.hero.primaryCta && (
                    <Button
                      asChild
                      className="t7-btn h-12 px-7 text-sm shadow-none"
                    >
                      <Link href={data.hero.primaryCta.href}>
                        {data.hero.primaryCta.label}
                      </Link>
                    </Button>
                  )}
                  {data.hero.secondaryCta && (
                    <Button
                      asChild
                      variant="outline"
                      className="t7-btn-outline h-12 rounded-full px-7 text-sm font-semibold shadow-none"
                    >
                      <Link href={data.hero.secondaryCta.href}>
                        {data.hero.secondaryCta.label}
                      </Link>
                    </Button>
                  )}
                </div>
              </Template7Reveal>
            </div>

            <div className="flex justify-center lg:col-span-5">
              <Template7Reveal variant="zoom" delay={0.15} className="w-full">
                {data.hero.imageUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={data.hero.imageUrl}
                    alt={data.hero.brand}
                    className="t7-hero-image mx-auto w-full max-w-md object-contain"
                  />
                )}
              </Template7Reveal>
            </div>
          </div>
        </section>

        {/* 2. About */}
        {data.about && (
          <section className="w-full bg-white">
            <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 sm:px-10 lg:grid-cols-12 lg:px-12">
              <Template7Reveal
                variant="left"
                className="lg:col-span-5"
              >
                {data.about.imageUrl && (
                  <div className="t7-zoom-frame overflow-hidden rounded-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={data.about.imageUrl}
                      alt={data.about.title}
                      loading="lazy"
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
                  eyebrow={data.about.eyebrow}
                  title={data.about.title}
                  align="left"
                />
                <p className="mt-5 text-[15px] leading-[1.85] text-[#7d7468]">
                  {data.about.body}
                </p>
                <ul className="mt-6 grid grid-cols-1 gap-3 text-sm font-semibold text-[#050709] sm:grid-cols-2">
                  {data.about.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <ArrowRight className="mt-1 size-4 shrink-0 text-[#d4a762]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                {data.about.cta && (
                  <Button
                    asChild
                    className="t7-btn mt-8 h-12 px-8 text-sm shadow-none"
                  >
                    <Link href={data.about.cta.href} className="inline-flex items-center gap-2">
                      <span>{data.about.cta.label}</span>
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                )}
              </Template7Reveal>
            </div>
          </section>
        )}

        {/* 3. Facts + video */}
        <section className="w-full bg-white pb-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 sm:px-10 lg:grid-cols-12 lg:px-12">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-7">
              {data.stats.map((stat, idx) => {
                const Icon = STAT_ICONS[idx % STAT_ICONS.length];
                return (
                  <Template7Reveal
                    key={stat.label}
                    variant="up"
                    delay={0.1 * idx}
                    className="h-full"
                  >
                    <div className="h-full rounded-lg bg-[#d4a762] p-6 text-center">
                      <Icon className="mx-auto mb-4 size-12 text-white" />
                      <Template7Counter
                        value={stat.value}
                        className="block text-4xl font-bold text-[#050709]"
                      />
                      <p className="mt-2 text-xs font-bold tracking-wider text-[#050709] uppercase">
                        {stat.label}
                      </p>
                    </div>
                  </Template7Reveal>
                );
              })}
            </div>

            {data.video && (
              <Template7Reveal
                variant="zoom"
                delay={0.2}
                className="lg:col-span-5"
              >
                <div
                  className="relative flex min-h-[320px] w-full items-center justify-center overflow-hidden rounded-lg bg-[#050709] bg-cover bg-center"
                  style={
                    data.video.backgroundImageUrl
                      ? {
                          backgroundImage: `url(${data.video.backgroundImageUrl})`,
                        }
                      : undefined
                  }
                >
                  <div className="absolute inset-0 bg-black/20" />
                  <button
                    type="button"
                    onClick={() => setVideoOpen(true)}
                    aria-label={`Play ${data.video.caption}`}
                    className="t7-play"
                  >
                    <Play className="ml-1 size-7 fill-current" />
                  </button>
                </div>
              </Template7Reveal>
            )}
          </div>
        </section>

        {/* 4. Services */}
        {data.services.length > 0 && (
          <section className="w-full bg-white pb-6">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template7Reveal variant="up">
                <Template7SectionHeading
                  eyebrow="Our Services"
                  title="What We Offer"
                  className="mb-12"
                />
              </Template7Reveal>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {data.services.map((service, idx) => (
                  <Template7Reveal
                    key={service.id}
                    variant="up"
                    delay={0.07 * (idx % 4)}
                    className="h-full"
                  >
                    <article className="t7-service-item">
                      <div className="t7-service-content flex h-full flex-col items-center justify-center p-7 text-center">
                        <ServiceIcon icon={service.icon} />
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
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 5. Events gallery */}
        {data.events.items.length > 0 && (
          <section className="w-full bg-white py-20">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template7Reveal variant="up">
                <Template7SectionHeading
                  eyebrow="Latest Events"
                  title="Our Social & Professional Events Gallery"
                  className="mb-10"
                />
              </Template7Reveal>

              <Tabs defaultValue="all" className="w-full">
                <TabsList className="mx-auto mb-10 flex h-auto w-full flex-wrap justify-center gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
                  {data.events.categories.map((category) => (
                    <TabsTrigger
                      key={category}
                      value={category === "All Events" ? "all" : category}
                      className="h-auto flex-none rounded-full border border-[#d4a762] bg-white px-5 py-2 text-xs font-bold tracking-wider text-[#050709] uppercase shadow-none data-[state=active]:bg-[#d4a762] data-[state=active]:text-white"
                    >
                      {category}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {data.events.categories.map((category) => {
                  const value = category === "All Events" ? "all" : category;
                  const items =
                    value === "all"
                      ? data.events.items
                      : data.events.items.filter(
                          (item) => item.category === category
                        );
                  return (
                    <TabsContent key={value} value={value} className="mt-0">
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {items.map((item) => (
                          <div
                            key={item.id}
                            className="t7-event-img aspect-[4/3]"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              loading="lazy"
                              className="size-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => setActiveEvent(item)}
                              className="t7-event-overlay text-left"
                              aria-label={`View ${item.title}`}
                            >
                              <span className="me-auto text-lg font-bold text-[#050709]">
                                {item.title}
                              </span>
                              <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-white/85 text-[#050709]">
                                <ArrowRight className="size-5 -rotate-45" />
                              </span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </TabsContent>
                  );
                })}
              </Tabs>
            </div>
          </section>
        )}

        {/* 6. Menu */}
        {data.menu && data.menu.categories.length > 0 && (
          <section className="w-full bg-[#FFFCF8] py-20">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template7Reveal variant="up">
                <Template7SectionHeading
                  eyebrow="Our Menu"
                  title="Most Popular Food in the World"
                  className="mb-10"
                />
              </Template7Reveal>

              <Tabs
                defaultValue={data.menu.categories[0]?.id}
                className="w-full"
              >
                <TabsList className="mx-auto mb-10 flex h-auto w-full flex-wrap justify-center gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
                  {data.menu.categories.map((category) => (
                    <TabsTrigger
                      key={category.id}
                      value={category.id}
                      className="h-auto flex-none rounded-full border border-[#d4a762] bg-white px-5 py-2 text-xs font-bold tracking-wider text-[#050709] uppercase shadow-none data-[state=active]:bg-[#d4a762] data-[state=active]:text-white"
                    >
                      {category.title}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {data.menu.categories.map((category) => (
                  <TabsContent
                    key={category.id}
                    value={category.id}
                    className="mt-0"
                  >
                    <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-2">
                      {category.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveDish(item)}
                          className="flex items-center gap-5 text-left"
                        >
                          {item.imageUrl && (
                            <span className="size-20 shrink-0 overflow-hidden rounded-full sm:size-24">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                loading="lazy"
                                className="size-full object-cover"
                              />
                            </span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="t7-menu-divider flex items-baseline justify-between gap-4 pb-2">
                              <span className="text-lg font-bold text-[#050709]">
                                {item.name}
                              </span>
                              {item.priceLabel && (
                                <span className="shrink-0 text-lg font-bold text-[#d4a762]">
                                  {item.priceLabel}
                                </span>
                              )}
                            </span>
                            <span className="mt-2 block line-clamp-2 text-sm text-[#7d7468]">
                              {item.description}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="mt-10 text-center">
                      <Button
                        asChild
                        className="t7-btn h-12 px-8 text-sm shadow-none"
                      >
                        <Link href={data.menu?.href ?? data.chrome.homeHref}>
                          View Full Menu
                        </Link>
                      </Button>
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          </section>
        )}

        {/* 7. Book Us */}
        <section className="w-full bg-white py-20">
          <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
            <div className="grid grid-cols-1 overflow-hidden rounded-lg lg:grid-cols-12">
              {data.book.imageUrl && (
                <div className="hidden lg:col-span-1 lg:block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.book.imageUrl}
                    alt=""
                    aria-hidden="true"
                    className="size-full object-cover opacity-70"
                  />
                </div>
              )}

              <div
                className={cn(
                  "border-y border-[#d4a762] bg-[#FFFCF8] px-5 py-12 sm:px-10",
                  data.book.imageUrl ? "lg:col-span-10" : "lg:col-span-12"
                )}
              >
                <Template7Reveal variant="up">
                  <Template7SectionHeading
                    eyebrow={data.book.eyebrow}
                    title={data.book.title}
                    className="mb-10"
                  />
                </Template7Reveal>
                <Template7Reveal variant="up" delay={0.1}>
                  <Template7BookForm
                    branches={data.book.branches}
                    restaurantName={data.restaurant.name}
                  />
                </Template7Reveal>
              </div>

              {data.book.imageUrl && (
                <div className="hidden lg:col-span-1 lg:block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.book.imageUrl}
                    alt=""
                    aria-hidden="true"
                    className="size-full object-cover opacity-70"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 8. Team */}
        {data.team.members.length > 0 && (
          <section className="w-full bg-white pb-20">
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
                    <article className="t7-team-item relative h-full overflow-hidden rounded-lg">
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
                          <div className="flex aspect-[3/4] w-full items-center justify-center bg-[#efe7da] text-4xl font-bold text-[#d4a762]">
                            {member.initials}
                          </div>
                        )}
                      </div>
                      <div className="t7-team-content bg-[#050709] py-5 text-center">
                        <h3 className="text-xl font-bold text-[#d4a762]">
                          {member.name}
                        </h3>
                        <p className="mt-1 text-sm text-white/80">
                          {member.role}
                        </p>
                      </div>
                      <div className="t7-team-icon flex flex-col gap-2">
                        <span className="flex size-10 items-center justify-center rounded-full bg-[#d4a762] text-white">
                          <Share2 className="size-4" />
                        </span>
                        {["F", "T", "I"].map((label) => (
                          <span
                            key={label}
                            className="t7-share-link flex size-10 items-center justify-center rounded-full bg-[#d4a762] text-xs font-bold text-white"
                          >
                            {label}
                          </span>
                        ))}
                      </div>
                    </article>
                  </Template7Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 9. Testimonials */}
        {data.testimonials.items.length > 0 && (
          <section className="w-full bg-[#FFFCF8] py-20">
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
                  key={`row-${rowIdx}`}
                  className="mx-auto flex max-w-7xl snap-x snap-mandatory gap-6 overflow-x-auto scroll-pl-6 px-6 pb-2 sm:scroll-pl-10 sm:px-10 lg:scroll-pl-12 lg:px-12"
                >
                  {row.map((item, idx) => (
                    <article
                      key={`${item.id}-${idx}`}
                      className="t7-testimonial w-[290px] shrink-0 snap-start p-5 sm:w-[380px]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="size-16 shrink-0 overflow-hidden rounded-full border border-[#d4a762] bg-white">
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
                      <div className="mt-4 flex gap-1 text-[#d4a762]">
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

        {/* 10. Blog */}
        {data.blog && (
          <section className="w-full bg-white py-20">
            <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
              <Template7Reveal variant="up">
                <Template7SectionHeading
                  eyebrow={data.blog.eyebrow}
                  title={data.blog.title}
                  className="mb-12"
                />
              </Template7Reveal>

              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.blog.posts.map((post, idx) => {
                  const badge = formatDateBadge(post.publishedAt);
                  const href = `${data.chrome.basePath}/blog/${post.slug}`;
                  return (
                    <Template7Reveal
                      key={post.slug}
                      variant="up"
                      delay={0.1 * idx}
                    >
                      <article className="t7-blog-item">
                        <Link
                          href={href}
                          className="t7-zoom-frame block overflow-hidden rounded-lg"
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
                        </Link>
                        <div className="relative mx-4 -mt-10 flex rounded bg-[#FFFCF8] shadow-[0_0_45px_rgba(0,0,0,0.08)]">
                          <div className="flex flex-col justify-center rounded-l bg-[#d4a762] px-4 py-3 text-center text-[#050709]">
                            <span className="font-bold">{badge.day}</span>
                            <span className="text-xs font-bold">
                              {badge.month}
                            </span>
                          </div>
                          <Link
                            href={href}
                            className="t7-blog-title my-auto p-4 text-base leading-snug font-semibold text-[#050709] transition-colors hover:text-[#d4a762]"
                          >
                            {post.title}
                          </Link>
                        </div>
                      </article>
                    </Template7Reveal>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>

      <Template7Footer data={data.chrome} />

      {/* Video modal */}
      <Dialog open={videoOpen} onOpenChange={setVideoOpen}>
        <DialogContent className="max-w-3xl bg-[#050709] text-white">
          <DialogHeader>
            <DialogTitle className="t7-script text-2xl">
              {data.video?.caption ?? data.chrome.brandName}
            </DialogTitle>
            <DialogDescription className="text-sm text-white/70">
              {data.chrome.brandName}
            </DialogDescription>
          </DialogHeader>
          {data.video?.embedUrl ? (
            <div className="aspect-video w-full overflow-hidden rounded-lg">
              <iframe
                src={data.video.embedUrl}
                title={`${data.chrome.brandName} video`}
                allowFullScreen
                className="size-full border-0"
              />
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-white/70">
              Video coming soon.
            </p>
          )}
        </DialogContent>
      </Dialog>

      {/* Event lightbox */}
      <Dialog
        open={Boolean(activeEvent)}
        onOpenChange={(open) => {
          if (!open) setActiveEvent(null);
        }}
      >
        {activeEvent && (
          <DialogContent className="max-w-3xl bg-white text-[#050709]">
            <DialogHeader>
              <DialogTitle className="t7-script text-3xl">
                {activeEvent.title}
              </DialogTitle>
              <DialogDescription className="text-sm text-[#7d7468]">
                {activeEvent.category} · {data.chrome.brandName}
              </DialogDescription>
            </DialogHeader>
            <div className="overflow-hidden rounded-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeEvent.imageUrl}
                alt={activeEvent.title}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* Dish lightbox */}
      <Dialog
        open={Boolean(activeDish)}
        onOpenChange={(open) => {
          if (!open) setActiveDish(null);
        }}
      >
        {activeDish && (
          <DialogContent className="max-w-lg bg-white text-[#050709]">
            <DialogHeader>
              <DialogTitle className="t7-script text-3xl">
                {activeDish.name}
              </DialogTitle>
              {activeDish.description && (
                <DialogDescription className="text-sm text-[#7d7468]">
                  {activeDish.description}
                </DialogDescription>
              )}
            </DialogHeader>
            {activeDish.imageUrl && (
              <div className="overflow-hidden rounded-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeDish.imageUrl}
                  alt={activeDish.name}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            )}
            {(activeDish.priceLabel || activeDish.offerLabel) && (
              <p className="text-xl font-bold text-[#d4a762]">
                {activeDish.offerLabel
                  ? `${activeDish.priceLabel} · ${activeDish.offerLabel}`
                  : activeDish.priceLabel}
              </p>
            )}
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
