"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Globe, Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  TEMPLATE9_DEMO_IMAGES,
  type Template9HomeData,
  type Template9MenuItemRow,
} from "./data";
import { Template9Footer } from "./Template9Footer";
import { Template9Header } from "./Template9Header";
import { Template9Reveal } from "./Template9Reveal";
import { Template9SectionHeading } from "./Template9SectionHeading";

interface Template9HomeProps {
  data: Template9HomeData;
}

function FeaturedDishTile({
  item,
  reversed = false,
  special = false,
}: {
  item: Template9MenuItemRow;
  reversed?: boolean;
  special?: boolean;
}) {
  const cardBg = special ? "#faebcd" : "#f5f5f5";

  const imageBlock = (
    <div
      className={cn(
        "relative min-h-[220px] w-full overflow-hidden bg-[#1e1712] sm:w-1/2",
        special ? "sm:min-h-[360px]" : "sm:min-h-[230px]"
      )}
    >
      {item.imageUrl && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={item.imageUrl}
          alt={item.name}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 hover:scale-105"
        />
      )}
    </div>
  );

  const textBlock = (
    <div
      style={{ "--t9-card-bg": cardBg, backgroundColor: cardBg } as React.CSSProperties}
      className={cn(
        "flex w-full flex-col items-center justify-center px-6 py-8 text-center sm:w-1/2",
        reversed ? "t9-arrow-right" : "t9-arrow-left"
      )}
    >
      <h3 className="t9-serif text-xl font-bold text-black">{item.name}</h3>
      {item.priceLabel && (
        <span className="t9-serif t9-price-underline mt-3 text-[34px] leading-none font-normal text-black sm:text-[40px]">
          {item.priceLabel}
        </span>
      )}
      {item.description && (
        <p className="t9-body mt-5 line-clamp-3 text-sm leading-relaxed font-light text-[#222222]">
          {item.description}
        </p>
      )}
    </div>
  );

  return (
    <div className="flex flex-col sm:flex-row">
      {reversed ? (
        <>
          <div className="order-2 flex w-full sm:order-1 sm:w-1/2 sm:contents">
            {textBlock}
          </div>
          <div className="order-1 flex w-full sm:order-2 sm:w-1/2 sm:contents">
            {imageBlock}
          </div>
        </>
      ) : (
        <>
          {imageBlock}
          {textBlock}
        </>
      )}
    </div>
  );
}

export function Template9Home({ data }: Template9HomeProps) {
  const [heroApi, setHeroApi] = useState<CarouselApi>();
  const [quotesApi, setQuotesApi] = useState<CarouselApi>();
  const [activeQuote, setActiveQuote] = useState(0);

  const [resName, setResName] = useState("");
  const [resEmail, setResEmail] = useState("");
  const [resOccasion, setResOccasion] = useState("Dinner Reservation");
  const [resDate, setResDate] = useState("");
  const [resMessage, setResMessage] = useState("");
  const [resSubmitted, setResSubmitted] = useState(false);

  useEffect(() => {
    if (!heroApi || data.hero.slides.length <= 1) return;
    const id = setInterval(() => {
      heroApi.scrollNext();
    }, 5500);
    return () => clearInterval(id);
  }, [heroApi, data.hero.slides.length]);

  useEffect(() => {
    if (!quotesApi) return;
    const onSelect = () => setActiveQuote(quotesApi.selectedScrollSnap());
    onSelect();
    quotesApi.on("select", onSelect);
    return () => {
      quotesApi.off("select", onSelect);
    };
  }, [quotesApi]);

  const handleInquirySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResSubmitted(true);
    setResName("");
    setResEmail("");
    setResDate("");
    setResMessage("");
  };

  const slides = data.hero.slides;
  const featuredItems = data.featured?.items ?? [];

  return (
    <div id="top" className="t9-root flex min-h-screen w-full flex-col bg-white">
      {/* 1. Full-Viewport Hero Slideshow (desktop only) */}
      <section
        aria-label={data.hero.brandName}
        className="relative isolate hidden h-screen h-dvh w-full items-center justify-center overflow-hidden bg-[#130d08] lg:flex"
      >
        {slides.length > 0 && (
          <Carousel
            setApi={setHeroApi}
            opts={{ loop: slides.length > 1 }}
            className="absolute inset-0 -z-20 size-full [&_[data-slot=carousel-content]]:h-full"
          >
            <CarouselContent className="-ml-0 h-full">
              {slides.map((src, idx) => (
                <CarouselItem key={`${src}-${idx}`} className="h-full pl-0">
                  <div className="relative h-full w-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`${data.hero.brandName} atmosphere ${idx + 1}`}
                      className="size-full object-cover"
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        )}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/50" />

        <div className="mx-auto max-w-6xl px-6 text-center">
          <h1 className="t9-serif text-6xl leading-[1.02] font-bold italic text-white sm:text-8xl md:text-[130px] lg:text-[180px]">
            {data.hero.brandName}
          </h1>
          <p className="t9-body mt-5 text-xl leading-snug font-light tracking-wide text-white sm:text-3xl lg:text-[38px]">
            {data.hero.subtitlePrefix}{" "}
            <span className="t9-serif italic">at</span>{" "}
            {data.hero.accentHref ? (
              <Link
                href={data.hero.accentHref}
                className="text-[#fb6e14] underline-offset-8 transition-colors hover:text-white hover:underline"
              >
                {data.hero.subtitleAccent}
              </Link>
            ) : (
              <span className="text-[#fb6e14]">{data.hero.subtitleAccent}</span>
            )}
          </p>
        </div>
      </section>

      {/* 2. Foodee Sticky Split Centered-Logo Navigation */}
      <Template9Header data={data.chrome} />

      <main className="flex-1">
        {/* 3. 50/50 Split About Section */}
        {data.about && (
          <section id="about" className="grid w-full grid-cols-1 lg:grid-cols-2">
            <div className="min-h-[340px] w-full bg-[#130d08] sm:min-h-[460px] lg:min-h-[540px]">
              {data.about.imageUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={data.about.imageUrl}
                  alt={data.about.title}
                  loading="lazy"
                  className="size-full object-cover"
                />
              )}
            </div>

            <div className="t9-wood flex items-center justify-center px-8 py-16 sm:px-14 sm:py-20 lg:px-20">
              <div className="max-w-xl">
                <Template9Reveal>
                  <h2 className="t9-serif t9-heading-underline text-center text-4xl font-normal italic text-white sm:text-[48px]">
                    {data.about.title}
                  </h2>
                </Template9Reveal>

                <Template9Reveal delay={0.1}>
                  <div className="t9-body mt-8 space-y-5 text-base leading-[2] font-light text-[#a99c92] sm:text-[17px]">
                    {data.about.paragraphs.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className={idx === 0 ? "t9-dropcap" : undefined}
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </Template9Reveal>

                {data.about.cta && (
                  <Template9Reveal delay={0.18}>
                    <div className="mt-10 text-center">
                      <Button
                        asChild
                        variant="outline"
                        className="t9-btn-outline t9-btn-outline-light h-auto px-7 py-3.5 shadow-none"
                      >
                        <Link href={data.about.cta.href}>
                          {data.about.cta.label}
                        </Link>
                      </Button>
                    </div>
                  </Template9Reveal>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 4. Guest Sayings / Quotes Carousel */}
        {data.testimonials.length > 0 && (
          <section className="w-full bg-white py-24 sm:py-28">
            <div className="mx-auto max-w-4xl px-6 text-center sm:px-10">
              <Template9Reveal>
                <Carousel
                  setApi={setQuotesApi}
                  opts={{ loop: data.testimonials.length > 1 }}
                  className="w-full"
                >
                  <CarouselContent>
                    {data.testimonials.map((item) => (
                      <CarouselItem key={item.id}>
                        <blockquote className="px-2 sm:px-6">
                          <p className="t9-serif text-2xl leading-[1.45] font-normal text-black sm:text-4xl">
                            &ldquo;{item.quote}&rdquo;
                          </p>
                          <footer className="t9-body mt-7 text-base font-light text-[#808080] sm:text-lg">
                            &mdash; {item.name}
                            {item.role ? `, ${item.role}` : ""}
                          </footer>
                        </blockquote>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                </Carousel>

                {data.testimonials.length > 1 && (
                  <div
                    className="mt-12 flex items-center justify-center gap-3"
                    role="tablist"
                    aria-label="Testimonials pagination"
                  >
                    {data.testimonials.map((item, idx) => {
                      const active = activeQuote === idx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          onClick={() => quotesApi?.scrollTo(idx)}
                          aria-label={`Show quote ${idx + 1}`}
                          aria-selected={active}
                          className={cn(
                            "size-3.5 cursor-pointer rounded-full transition-all",
                            active
                              ? "border-2 border-[#fb6e14] bg-transparent"
                              : "bg-black/20 hover:bg-black/40"
                          )}
                        />
                      );
                    })}
                  </div>
                )}
              </Template9Reveal>
            </div>
          </section>
        )}

        {/* 5. Featured Dishes Checkerboard Grid */}
        {data.featured && featuredItems.length > 0 && (
          <section id="features" className="t9-wood w-full py-24 sm:py-28">
            <div className="mx-auto max-w-6xl px-6 sm:px-10">
              <Template9Reveal>
                <Template9SectionHeading
                  title={data.featured.title}
                  subtitle={data.featured.subtitle}
                  iconUrl={TEMPLATE9_DEMO_IMAGES.icons.featuredPlate}
                  tone="dark"
                  className="mb-16"
                />
              </Template9Reveal>

              <Template9Reveal delay={0.1}>
                {featuredItems.length === 6 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2">
                    {/* Top Left: Large Warm Cream Card */}
                    <FeaturedDishTile item={featuredItems[0]} special />

                    {/* Top Right: 2 Stacked Compact Cards */}
                    <div className="flex flex-col">
                      <FeaturedDishTile item={featuredItems[1]} />
                      <FeaturedDishTile item={featuredItems[2]} reversed />
                    </div>

                    {/* Bottom Left: 2 Stacked Compact Cards */}
                    <div className="flex flex-col">
                      <FeaturedDishTile item={featuredItems[3]} reversed />
                      <FeaturedDishTile item={featuredItems[4]} />
                    </div>

                    {/* Bottom Right: Large Warm Cream Card */}
                    <FeaturedDishTile item={featuredItems[5]} special />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2">
                    {featuredItems.map((item, idx) => (
                      <FeaturedDishTile
                        key={item.id}
                        item={item}
                        special={idx === 0 || idx === featuredItems.length - 1}
                        reversed={idx % 2 === 1}
                      />
                    ))}
                  </div>
                )}
              </Template9Reveal>
            </div>
          </section>
        )}

        {/* 6. 4-Column Culinary Highlights Strip */}
        <section className="relative isolate w-full overflow-hidden bg-[#130d08] py-24 sm:py-28">
          {data.highlights.backgroundImageUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={data.highlights.backgroundImageUrl}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute inset-0 -z-20 size-full object-cover"
            />
          )}
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/70" />

          <div className="mx-auto max-w-6xl px-6 sm:px-10">
            <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {data.highlights.items.map((item, idx) => (
                <Template9Reveal
                  key={item.title}
                  delay={idx * 0.08}
                  className="text-center"
                >
                  <div className="mx-auto flex size-[104px] items-center justify-center rounded-full border-2 border-white/25 bg-black/20">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.iconUrl}
                      alt=""
                      aria-hidden="true"
                      className="size-11 object-contain"
                    />
                  </div>
                  <h3 className="t9-serif mt-6 text-3xl font-normal italic text-white sm:text-[36px]">
                    {item.title}
                  </h3>
                  <p className="t9-body mt-4 text-sm leading-[1.9] font-light text-white/70">
                    {item.description}
                  </p>
                </Template9Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Food Menu Two-Column Dotted List */}
        {data.menu && (
          <section id="menu" className="w-full bg-white py-24 sm:py-28">
            <div className="mx-auto max-w-6xl px-6 sm:px-10">
              <Template9Reveal>
                <Template9SectionHeading
                  title={data.menu.title}
                  subtitle={data.menu.subtitle}
                  iconUrl={TEMPLATE9_DEMO_IMAGES.icons.menuVegan}
                  tone="light"
                  className="mb-16"
                />
              </Template9Reveal>

              <div className="grid grid-cols-1 gap-x-12 gap-y-12 md:grid-cols-2">
                {data.menu.categories.map((category, catIdx) => (
                  <Template9Reveal key={category.id} delay={catIdx * 0.08}>
                    <div>
                      <div className="mb-10 flex items-center gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            category.iconKind === "drinks"
                              ? TEMPLATE9_DEMO_IMAGES.icons.menuDrinks
                              : TEMPLATE9_DEMO_IMAGES.icons.menuDishes
                          }
                          alt=""
                          aria-hidden="true"
                          className="h-12 w-auto object-contain"
                        />
                        <h3 className="t9-serif text-3xl font-normal italic text-black">
                          {category.title}
                        </h3>
                      </div>

                      <ul className="space-y-5">
                        {category.items.slice(0, 4).map((item) => (
                          <li
                            key={item.id}
                            className="flex items-start justify-between gap-4 border-b border-dotted border-[#cccccc] pb-5"
                          >
                            <div className="flex min-w-0 flex-1 items-start gap-4">
                              {item.imageUrl && (
                                <figure className="size-16 shrink-0 overflow-hidden rounded bg-[#f5f5f5]">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    loading="lazy"
                                    className="size-full object-cover"
                                  />
                                </figure>
                              )}
                              <div className="min-w-0">
                                <h4 className="t9-serif text-xl leading-snug font-normal text-black">
                                  {item.name}
                                </h4>
                                {item.description && (
                                  <p className="t9-body mt-1.5 line-clamp-2 text-xs leading-relaxed font-light text-[#5e493a] sm:text-sm">
                                    {item.description}
                                  </p>
                                )}
                              </div>
                            </div>

                            {item.priceLabel && (
                              <span className="t9-serif shrink-0 text-xl font-normal text-[#fb6e14] tabular-nums">
                                {item.priceLabel}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Template9Reveal>
                ))}
              </div>

              <div className="mt-14 text-center">
                <Button
                  asChild
                  variant="outline"
                  className="t9-btn-outline h-auto px-8 py-4 shadow-none"
                >
                  <Link href={data.menu.href}>More Food Menu</Link>
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* 8. Upcoming Events */}
        {data.events && data.events.items.length > 0 && (
          <section
            id="events"
            className="relative isolate w-full overflow-hidden bg-[#130d08] py-24 sm:py-28"
          >
            {data.events.backgroundImageUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={data.events.backgroundImageUrl}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="absolute inset-0 -z-20 size-full object-cover"
              />
            )}
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/70" />

            <div className="mx-auto max-w-6xl px-6 sm:px-10">
              <Template9Reveal>
                <Template9SectionHeading
                  title={data.events.title}
                  subtitle={data.events.subtitle}
                  iconUrl={TEMPLATE9_DEMO_IMAGES.icons.eventsChef}
                  tone="dark"
                  className="mb-16"
                />
              </Template9Reveal>

              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {data.events.items.map((eventItem, idx) => (
                  <Template9Reveal key={eventItem.title} delay={idx * 0.08}>
                    <Card className="t9-event-card flex h-full flex-col items-center justify-between rounded-none border-0 p-12 text-center shadow-none">
                      <div className="relative z-10 w-full">
                        <h3 className="t9-serif text-2xl font-normal text-black">
                          {eventItem.title}
                        </h3>
                        <span className="t9-body t9-price-underline mt-3 text-sm font-light text-[#808080]">
                          {eventItem.meta}
                        </span>
                        <p className="t9-body mt-5 text-sm leading-[1.8] font-light text-[#5e493a]">
                          {eventItem.description}
                        </p>
                      </div>

                      <div className="relative z-10 mt-7">
                        <Button
                          asChild
                          variant="outline"
                          className="t9-btn-outline h-auto px-6 py-3 shadow-none"
                        >
                          <Link href={eventItem.ctaHref}>
                            {eventItem.ctaLabel}
                          </Link>
                        </Button>
                      </div>
                    </Card>
                  </Template9Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 9. Reserve a Table & Contact Info */}
        <section id="reservation" className="w-full bg-white py-24 sm:py-28">
          <div className="mx-auto max-w-6xl px-6 sm:px-10">
            <Template9Reveal>
              <Template9SectionHeading
                title={data.reservation.title}
                subtitle={data.reservation.subtitle}
                iconUrl={TEMPLATE9_DEMO_IMAGES.icons.contactCoffee}
                tone="light"
                className="mb-16"
              />
            </Template9Reveal>

            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
              <Template9Reveal>
                <div>
                  <h3 className="t9-serif mb-8 text-2xl font-normal italic text-black">
                    Contact Info
                  </h3>
                  <ul className="t9-body space-y-6 text-base font-light text-[#5e493a]">
                    {data.reservation.address && (
                      <li className="flex items-start gap-4">
                        <MapPin className="mt-1.5 size-5 shrink-0 text-[#fb6e14]" />
                        <span>{data.reservation.address}</span>
                      </li>
                    )}
                    {data.reservation.phone && (
                      <li className="flex items-center gap-4">
                        <Phone className="size-5 shrink-0 text-[#fb6e14]" />
                        <a
                          href={`tel:${data.reservation.phone}`}
                          className="tabular-nums transition-colors hover:text-[#fb6e14]"
                        >
                          {data.reservation.phone}
                        </a>
                      </li>
                    )}
                    {data.reservation.email && (
                      <li className="flex items-center gap-4">
                        <Mail className="size-5 shrink-0 text-[#fb6e14]" />
                        <a
                          href={`mailto:${data.reservation.email}`}
                          className="transition-colors hover:text-[#fb6e14]"
                        >
                          {data.reservation.email}
                        </a>
                      </li>
                    )}
                    {data.reservation.hoursSummary && (
                      <li className="flex items-center gap-4">
                        <Clock className="size-5 shrink-0 text-[#fb6e14]" />
                        <span>{data.reservation.hoursSummary}</span>
                      </li>
                    )}
                    {data.reservation.reserveHref && (
                      <li className="flex items-center gap-4 pt-2">
                        <Globe className="size-5 shrink-0 text-[#fb6e14]" />
                        <Link
                          href={data.reservation.reserveHref}
                          className="font-normal text-[#fb6e14] underline-offset-4 hover:underline"
                        >
                          Book live table availability &rarr;
                        </Link>
                      </li>
                    )}
                  </ul>
                </div>
              </Template9Reveal>

              <Template9Reveal delay={0.1}>
                <div>
                  <h3 className="t9-serif mb-8 text-2xl font-normal italic text-black">
                    Reservation Form
                  </h3>

                  {resSubmitted ? (
                    <div className="border-2 border-[#fb6e14]/30 bg-[#faebcd]/40 p-8 text-center">
                      <CheckCircle2 className="mx-auto mb-3 size-10 text-[#fb6e14]" />
                      <p className="t9-serif text-2xl italic text-black">
                        Thank You
                      </p>
                      <p className="t9-body mt-2 text-sm font-light text-[#5e493a]">
                        Your table request for {resOccasion.toLowerCase()} has
                        been noted by {data.restaurant.name}.
                      </p>
                      <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <Button
                          type="button"
                          onClick={() => setResSubmitted(false)}
                          className="t9-btn h-auto px-6 py-3 shadow-none"
                        >
                          New Request
                        </Button>
                        {data.reservation.reserveHref && (
                          <Button
                            asChild
                            variant="outline"
                            className="t9-btn-outline h-auto px-6 py-3 shadow-none"
                          >
                            <Link href={data.reservation.reserveHref}>
                              Live Booking
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleInquirySubmit} className="space-y-5">
                      <div>
                        <Label htmlFor="t9-res-name" className="sr-only">
                          Name
                        </Label>
                        <Input
                          id="t9-res-name"
                          required
                          value={resName}
                          onChange={(e) => setResName(e.target.value)}
                          placeholder="Name"
                          className="t9-body h-[54px] rounded border-2 border-black/10 bg-transparent px-4 text-base font-light text-black shadow-none focus-visible:border-[#fb6e14] focus-visible:ring-0"
                        />
                      </div>

                      <div>
                        <Label htmlFor="t9-res-email" className="sr-only">
                          Email
                        </Label>
                        <Input
                          id="t9-res-email"
                          type="email"
                          required
                          value={resEmail}
                          onChange={(e) => setResEmail(e.target.value)}
                          placeholder="Email"
                          className="t9-body h-[54px] rounded border-2 border-black/10 bg-transparent px-4 text-base font-light text-black shadow-none focus-visible:border-[#fb6e14] focus-visible:ring-0"
                        />
                      </div>

                      <div>
                        <Label htmlFor="t9-res-occasion" className="sr-only">
                          Occasion
                        </Label>
                        <Select
                          value={resOccasion}
                          onValueChange={setResOccasion}
                        >
                          <SelectTrigger
                            id="t9-res-occasion"
                            className="t9-body h-[54px] w-full rounded border-2 border-black/10 bg-transparent px-4 text-base font-light text-black shadow-none focus:border-[#fb6e14] focus:ring-0"
                          >
                            <SelectValue placeholder="Select an Occasion" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Dinner Reservation">
                              Dinner Reservation
                            </SelectItem>
                            <SelectItem value="Wedding Ceremony">
                              Wedding Ceremony
                            </SelectItem>
                            <SelectItem value="Birthday">Birthday</SelectItem>
                            <SelectItem value="Others">Others</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="t9-res-date" className="sr-only">
                          Date & Time
                        </Label>
                        <Input
                          id="t9-res-date"
                          type="datetime-local"
                          value={resDate}
                          onChange={(e) => setResDate(e.target.value)}
                          className="t9-body h-[54px] rounded border-2 border-black/10 bg-transparent px-4 text-base font-light text-black shadow-none focus-visible:border-[#fb6e14] focus-visible:ring-0"
                        />
                      </div>

                      <div>
                        <Label htmlFor="t9-res-message" className="sr-only">
                          Message
                        </Label>
                        <Textarea
                          id="t9-res-message"
                          rows={4}
                          value={resMessage}
                          onChange={(e) => setResMessage(e.target.value)}
                          placeholder="Message"
                          className="t9-body rounded border-2 border-black/10 bg-transparent p-4 text-base font-light text-black shadow-none focus-visible:border-[#fb6e14] focus-visible:ring-0"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        <Button
                          type="submit"
                          className="t9-btn h-auto px-7 py-3.5 shadow-none"
                        >
                          Send Message
                        </Button>
                        {data.reservation.reserveHref && (
                          <Button
                            asChild
                            variant="outline"
                            className="t9-btn-outline h-auto px-6 py-3.5 shadow-none"
                          >
                            <Link href={data.reservation.reserveHref}>
                              Pick Exact Time
                            </Link>
                          </Button>
                        )}
                      </div>
                    </form>
                  )}
                </div>
              </Template9Reveal>
            </div>
          </div>
        </section>
      </main>

      {/* 10. Dark Footer */}
      <Template9Footer data={data.chrome} />
    </div>
  );
}
