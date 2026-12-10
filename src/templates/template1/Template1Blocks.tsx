import Link from "next/link";
import { ArrowRight, ExternalLink, MapPin } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  formatBranchHours,
  formatDateInZone,
  formatMoney,
  getMainBranch,
  sanitizeRichHtml,
} from "@/shared/umarella-helpers";
import type {
  UmarellaBlock,
  UmarellaMenuItem,
  UmarellaPostSummary,
  UmarellaRestaurant,
} from "@/shared/umarella-types";
import { resolveTemplate1Href, TEMPLATE1_BASE_PATH } from "./umarella-data";
import {
  Template1PricingSection,
  type Template1PricingPlan,
} from "./Template1PricingSection";
import { Template1ReserveButton } from "./Template1ReserveButton";

export interface Template1BlocksContext {
  restaurant: UmarellaRestaurant;
  dishes: UmarellaMenuItem[];
  posts: UmarellaPostSummary[];
}

interface Template1BlocksProps {
  blocks: UmarellaBlock[];
  context: Template1BlocksContext;
  topLevel?: boolean;
}

const GRID_COLS: Record<string, string> = {
  "2": "sm:grid-cols-2",
  "3": "sm:grid-cols-2 lg:grid-cols-3",
  "4": "sm:grid-cols-2 lg:grid-cols-4",
};

const RATIO_COLS: Record<string, string> = {
  "1:1": "md:grid-cols-2",
  "2:1": "md:grid-cols-[2fr_1fr]",
  "1:2": "md:grid-cols-[1fr_2fr]",
  "1:1:1": "md:grid-cols-3",
};

const ALIGN_MAP: Record<string, string> = {
  top: "items-start",
  middle: "items-center",
  bottom: "items-end",
};

const GAP_MAP: Record<string, string> = {
  small: "gap-4",
  medium: "gap-8",
  large: "gap-12",
};

const SPACER_MAP: Record<string, string> = {
  small: "h-6",
  medium: "h-12",
  large: "h-20",
};

const SECTION_BG: Record<string, string> = {
  none: "bg-transparent text-neutral-900",
  soft: "bg-neutral-50 text-neutral-900",
  dark: "bg-neutral-950 text-white",
  brand: "bg-[#4b6a88] text-white",
};

const SECTION_SPACING: Record<string, string> = {
  small: "py-10",
  medium: "py-16",
  large: "py-24",
};

function hideClasses(block: UmarellaBlock): string {
  const hide = block.props.look?.hide;
  if (!hide) return "";
  return cn(
    hide.phone && "max-sm:hidden",
    hide.tablet && "sm:max-lg:hidden",
    hide.desktop && "lg:hidden"
  );
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

export function Template1Blocks({
  blocks,
  context,
  topLevel = false,
}: Template1BlocksProps) {
  const mainBranch = getMainBranch(context.restaurant);
  const isBookable = context.restaurant.branches.some(
    (b) => b.booking.enabled
  );

  return (
    <>
      {blocks.map((block) => {
        const isFullSection =
          block.type === "Section" && block.props.width === "full";
        const rendered = renderBlock(block, context, mainBranch, isBookable);
        if (!rendered) return null;

        const visibilityClass = hideClasses(block);
        if (topLevel) {
          return (
            <div
              key={block.props.id}
              className={cn(
                visibilityClass,
                isFullSection
                  ? "w-full"
                  : "mx-auto w-full max-w-6xl px-6 sm:px-10"
              )}
            >
              {rendered}
            </div>
          );
        }

        return visibilityClass ? (
          <div key={block.props.id} className={visibilityClass}>
            {rendered}
          </div>
        ) : (
          <div key={block.props.id}>{rendered}</div>
        );
      })}
    </>
  );
}

function renderBlock(
  block: UmarellaBlock,
  context: Template1BlocksContext,
  mainBranch: ReturnType<typeof getMainBranch>,
  isBookable: boolean
) {
  const p = block.props;

  switch (block.type) {
    case "Section": {
      const content = Array.isArray(p.content)
        ? (p.content as UmarellaBlock[])
        : [];
      const bg = asString(p.background, "none");
      const spacing = asString(p.spacing, "medium");
      const gap = asString(p.gap, "medium");
      const imageUrl = asString(p.imageUrl);
      const isFull = p.width === "full";

      return (
        <section
          className={cn(
            "relative flex flex-col justify-center overflow-hidden px-6",
            isFull ? "" : "rounded-2xl",
            imageUrl ? SECTION_BG.dark : (SECTION_BG[bg] ?? SECTION_BG.none),
            SECTION_SPACING[spacing] ?? SECTION_SPACING.medium
          )}
        >
          {imageUrl && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-cover bg-center opacity-40"
              style={{ backgroundImage: `url(${JSON.stringify(imageUrl)})` }}
            />
          )}
          <div
            className={cn(
              "relative mx-auto flex w-full max-w-6xl flex-col",
              GAP_MAP[gap] ?? GAP_MAP.medium
            )}
          >
            <Template1Blocks blocks={content} context={context} />
          </div>
        </section>
      );
    }

    case "Columns": {
      const ratio = asString(p.ratio, "1:1");
      const align = asString(p.align, "top");
      const gap = asString(p.gap, "medium");
      const first = Array.isArray(p.first) ? (p.first as UmarellaBlock[]) : [];
      const second = Array.isArray(p.second)
        ? (p.second as UmarellaBlock[])
        : [];
      const third = Array.isArray(p.third) ? (p.third as UmarellaBlock[]) : [];
      const columns = ratio === "1:1:1" ? [first, second, third] : [first, second];

      return (
        <div
          className={cn(
            "grid grid-cols-1",
            RATIO_COLS[ratio] ?? RATIO_COLS["1:1"],
            ALIGN_MAP[align] ?? ALIGN_MAP.top,
            GAP_MAP[gap] ?? GAP_MAP.medium
          )}
        >
          {columns.map((col, idx) => (
            <div key={idx} className="flex min-w-0 flex-col gap-4">
              <Template1Blocks blocks={col} context={context} />
            </div>
          ))}
        </div>
      );
    }

    case "Grid": {
      const cols = asString(p.columns, "3");
      const align = asString(p.align, "top");
      const gap = asString(p.gap, "medium");
      const items = Array.isArray(p.items) ? (p.items as UmarellaBlock[]) : [];
      return (
        <div
          className={cn(
            "grid grid-cols-1",
            GRID_COLS[cols] ?? GRID_COLS["3"],
            ALIGN_MAP[align] ?? ALIGN_MAP.top,
            GAP_MAP[gap] ?? GAP_MAP.medium
          )}
        >
          {items.map((item) => (
            <div
              key={item.props.id}
              className="min-w-0 rounded-xl border border-neutral-200/80 bg-neutral-50/50 p-6"
            >
              <Template1Blocks blocks={[item]} context={context} />
            </div>
          ))}
        </div>
      );
    }

    case "Spacer": {
      const size = asString(p.size, "medium");
      return <div className={SPACER_MAP[size] ?? SPACER_MAP.medium} />;
    }

    case "Divider":
      return <Separator className="bg-neutral-200" />;

    case "Announcement": {
      const text = asString(p.text);
      const buttonLabel = asString(p.buttonLabel);
      const buttonHref = asString(p.buttonHref);
      if (!text) return null;
      return (
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl bg-[#4b6a88] px-4 py-2.5 text-center text-xs font-medium tracking-[0.1em] text-white uppercase">
          <span>{text}</span>
          {buttonLabel && buttonHref && (
            <Link
              href={resolveTemplate1Href(buttonHref)}
              className="inline-flex items-center gap-1 underline underline-offset-4 hover:opacity-85"
            >
              <span>{buttonLabel}</span>
              <ArrowRight className="size-3" />
            </Link>
          )}
        </div>
      );
    }

    case "Hero": {
      const title = asString(p.title);
      const subtitle = asString(p.subtitle);
      const imageUrl = asString(p.imageUrl);
      const buttonLabel = asString(p.buttonLabel);
      const buttonHref = asString(p.buttonHref);
      const note = asString(p.note);
      const align = asString(p.align, "center");
      const isLeft = align === "left";

      return (
        <section
          className={cn(
            "relative grid min-h-[420px] overflow-hidden rounded-2xl bg-neutral-900 text-white",
            isLeft
              ? "place-items-center justify-items-start text-left"
              : "place-items-center text-center"
          )}
        >
          {imageUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={imageUrl}
              alt=""
              className="absolute inset-0 size-full object-cover opacity-55"
            />
          )}
          <div
            className={cn(
              "relative flex max-w-3xl flex-col gap-3 px-6 py-16 md:px-12",
              isLeft ? "items-start" : "items-center"
            )}
          >
            {title && (
              <h2
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className="text-5xl leading-[0.98] font-medium tracking-[-0.01em] sm:text-6xl md:text-7xl"
              >
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="max-w-xl text-base leading-relaxed whitespace-pre-line text-white/90 sm:text-lg">
                {subtitle}
              </p>
            )}
            {buttonLabel && buttonHref && (
              <div className="mt-2">
                <Template1ReserveButton
                  href={resolveTemplate1Href(buttonHref)}
                  label={buttonLabel}
                  className="h-11 px-8 text-xs tracking-[0.14em]"
                />
              </div>
            )}
            {note && <p className="text-xs text-white/75">{note}</p>}
          </div>
        </section>
      );
    }

    case "Stats": {
      const items = Array.isArray(p.items)
        ? (p.items as { value?: string; label?: string }[])
        : [];
      if (items.length === 0) return null;
      return (
        <dl className="grid grid-cols-1 gap-6 rounded-2xl border border-neutral-200 bg-neutral-50/60 p-8 sm:grid-cols-3">
          {items.map((item, idx) => (
            <div key={idx} className="flex flex-col items-center text-center">
              <dd
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className="text-4xl font-semibold text-neutral-900 sm:text-5xl"
              >
                {item.value}
              </dd>
              <dt className="mt-1 text-xs font-medium tracking-[0.16em] text-neutral-500 uppercase">
                {item.label}
              </dt>
            </div>
          ))}
        </dl>
      );
    }

    case "Heading": {
      const text = asString(p.text);
      if (!text) return null;
      const level = asString(p.level, "2");
      const align = asString(p.align, "left");
      const alignClass =
        align === "center"
          ? "text-center"
          : align === "right"
            ? "text-right"
            : "text-left";
      const sizeClass =
        level === "1"
          ? "text-4xl sm:text-5xl"
          : level === "3"
            ? "text-2xl sm:text-3xl"
            : level === "4"
              ? "text-xl sm:text-2xl"
              : "text-3xl sm:text-4xl";

      const Tag = (["1", "2", "3", "4"].includes(level)
        ? `h${level}`
        : "h2") as "h1" | "h2" | "h3" | "h4";

      return (
        <Tag
          style={{ fontFamily: "var(--font-template1-serif)" }}
          className={cn(
            "font-normal tracking-[-0.01em]",
            sizeClass,
            alignClass
          )}
        >
          {text}
        </Tag>
      );
    }

    case "Text": {
      const body = sanitizeRichHtml(asString(p.body));
      if (!body) return null;
      const align = asString(p.align, "left");
      return (
        <div
          className={cn(
            "flex flex-col gap-3 text-base leading-relaxed opacity-85 [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold",
            align === "center" && "text-center",
            align === "right" && "text-right"
          )}
          dangerouslySetInnerHTML={{ __html: body }}
        />
      );
    }

    case "Image": {
      const imageUrl = asString(p.imageUrl);
      if (!imageUrl) return null;
      return (
        <figure className="flex flex-col gap-2">
          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={asString(p.alt)}
              loading="lazy"
              className="block aspect-[4/3] w-full object-cover"
            />
          </div>
          {asString(p.caption) && (
            <figcaption className="text-xs text-neutral-500">
              {asString(p.caption)}
            </figcaption>
          )}
        </figure>
      );
    }

    case "ImageText": {
      const imageUrl = asString(p.imageUrl);
      const title = asString(p.title);
      const body = sanitizeRichHtml(asString(p.body));
      const buttonLabel = asString(p.buttonLabel);
      const buttonHref = asString(p.buttonHref);
      const imageRight = p.side === "right";

      return (
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12">
          {imageUrl && (
            <div
              className={cn(
                "overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 md:col-span-6",
                imageRight && "md:order-2"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={title}
                loading="lazy"
                className="block aspect-[4/3] w-full object-cover"
              />
            </div>
          )}
          <div
            className={cn(
              "flex flex-col items-start gap-4 md:col-span-6",
              imageRight && "md:order-1"
            )}
          >
            {title && (
              <h3
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className="text-3xl font-normal tracking-[-0.01em] text-neutral-900 sm:text-4xl"
              >
                {title}
              </h3>
            )}
            {body && (
              <div
                className="text-base leading-relaxed text-neutral-600"
                dangerouslySetInnerHTML={{ __html: body }}
              />
            )}
            {buttonLabel && buttonHref && (
              <Button
                asChild
                variant="outline"
                className="rounded-full border-neutral-300 px-6 text-xs tracking-[0.14em] uppercase"
              >
                <Link href={resolveTemplate1Href(buttonHref)}>
                  {buttonLabel}
                </Link>
              </Button>
            )}
          </div>
        </div>
      );
    }

    case "Pricing": {
      const plans = Array.isArray(p.plans)
        ? (p.plans as Template1PricingPlan[])
        : [];
      if (plans.length === 0) return null;

      return (
        <Template1PricingSection plans={plans} currency={mainBranch.currency} />
      );
    }

    case "Cards": {
      const cols = asString(p.columns, "3");
      const items = Array.isArray(p.items)
        ? (p.items as {
            imageUrl?: string;
            title?: string;
            text?: string;
            buttonLabel?: string;
            buttonHref?: string;
          }[])
        : [];
      if (items.length === 0) return null;

      return (
        <div
          className={cn(
            "grid grid-cols-1 gap-6",
            GRID_COLS[cols] ?? GRID_COLS["3"]
          )}
        >
          {items.map((item, idx) => (
            <Card
              key={idx}
              className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white pt-0 shadow-none ring-0"
            >
              {item.imageUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.imageUrl}
                  alt={item.title ?? ""}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              )}
              <CardContent className="flex flex-1 flex-col gap-2 pt-5">
                {item.title && (
                  <h3
                    style={{ fontFamily: "var(--font-template1-serif)" }}
                    className="text-2xl font-medium text-neutral-900"
                  >
                    {item.title}
                  </h3>
                )}
                {item.text && (
                  <p className="text-sm text-neutral-600">{item.text}</p>
                )}
                {item.buttonLabel && item.buttonHref && (
                  <Link
                    href={resolveTemplate1Href(item.buttonHref)}
                    className="mt-auto inline-flex items-center gap-1 pt-2 text-xs font-medium tracking-[0.12em] text-[#4b6a88] uppercase hover:underline"
                  >
                    <span>{item.buttonLabel}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      );
    }

    case "Carousel": {
      const items = Array.isArray(p.items)
        ? (p.items as { imageUrl?: string; title?: string; text?: string }[])
        : [];
      if (items.length === 0) return null;
      return (
        <Carousel opts={{ loop: true }} className="w-full">
          <CarouselContent>
            {items.map((item, idx) => (
              <CarouselItem key={idx}>
                <div className="relative aspect-[16/8] min-h-[280px] overflow-hidden rounded-2xl bg-neutral-900">
                  {item.imageUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.imageUrl}
                      alt={item.title ?? ""}
                      className="size-full object-cover opacity-75"
                    />
                  )}
                  <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/20 to-transparent p-6 text-white sm:p-10">
                    {item.title && (
                      <h3
                        style={{ fontFamily: "var(--font-template1-serif)" }}
                        className="text-3xl font-medium sm:text-4xl"
                      >
                        {item.title}
                      </h3>
                    )}
                    {item.text && (
                      <p className="mt-1 text-sm text-white/85">{item.text}</p>
                    )}
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-4" />
          <CarouselNext className="right-4" />
        </Carousel>
      );
    }

    case "Gallery": {
      const images = Array.isArray(p.images)
        ? (p.images as { imageUrl?: string; alt?: string }[])
        : [];
      if (images.length === 0) return null;
      return (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {images.map((img, idx) =>
            img.imageUrl ? (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.imageUrl}
                  alt={img.alt ?? ""}
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </div>
            ) : null
          )}
        </div>
      );
    }

    case "Testimonials": {
      const title = asString(p.title);
      const items = Array.isArray(p.items)
        ? (p.items as { quote?: string; name?: string }[])
        : [];
      if (items.length === 0) return null;
      return (
        <div className="flex flex-col gap-6">
          {title && (
            <h3
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="text-center text-3xl font-normal"
            >
              {title}
            </h3>
          )}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {items.map((item, idx) => (
              <Card
                key={idx}
                className="rounded-2xl border border-white/15 bg-white/10 text-inherit shadow-none ring-0 backdrop-blur-sm"
              >
                <CardContent className="flex flex-col gap-3 pt-6">
                  <blockquote
                    style={{ fontFamily: "var(--font-template1-serif)" }}
                    className="text-xl leading-snug"
                  >
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  {item.name && (
                    <span className="text-xs font-medium tracking-[0.12em] uppercase opacity-75">
                      {item.name}
                    </span>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      );
    }

    case "Team": {
      const title = asString(p.title);
      const members = Array.isArray(p.members)
        ? (p.members as { imageUrl?: string | null; name?: string; role?: string }[])
        : [];
      if (members.length === 0) return null;
      return (
        <div className="flex flex-col gap-6">
          {title && (
            <h3
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="text-3xl font-normal text-neutral-900 sm:text-4xl"
            >
              {title}
            </h3>
          )}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {members.map((member, idx) => (
              <Card
                key={idx}
                className="rounded-2xl border border-neutral-200 bg-white shadow-none ring-0"
              >
                <CardContent className="flex items-center gap-4 pt-6">
                  <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-100 text-lg font-medium text-neutral-600">
                    {member.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={member.imageUrl}
                        alt={member.name ?? ""}
                        className="size-full object-cover"
                      />
                    ) : (
                      <span>{member.name?.slice(0, 1) ?? "?"}</span>
                    )}
                  </div>
                  <div>
                    <p
                      style={{ fontFamily: "var(--font-template1-serif)" }}
                      className="text-xl font-medium text-neutral-900"
                    >
                      {member.name}
                    </p>
                    {member.role && (
                      <p className="text-xs tracking-[0.1em] text-neutral-500 uppercase">
                        {member.role}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      );
    }

    case "Video": {
      const embedUrl = asString(p.embedUrl);
      const caption = asString(p.caption);
      if (!embedUrl || !/^https:\/\/(www\.)?(youtube-nocookie\.com|youtube\.com|player\.vimeo\.com)\//.test(embedUrl)) {
        return null;
      }
      return (
        <figure className="flex flex-col gap-2">
          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-950">
            <iframe
              src={embedUrl}
              title={caption || "Embedded video"}
              className="aspect-video w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          {caption && (
            <figcaption className="text-xs text-neutral-500">
              {caption}
            </figcaption>
          )}
        </figure>
      );
    }

    case "Tabs": {
      const items = Array.isArray(p.items)
        ? (p.items as { title?: string; body?: string }[])
        : [];
      if (items.length === 0) return null;
      return (
        <Tabs defaultValue="tab-0" className="w-full">
          <TabsList className="w-full justify-start">
            {items.map((item, idx) => (
              <TabsTrigger key={idx} value={`tab-${idx}`}>
                {item.title}
              </TabsTrigger>
            ))}
          </TabsList>
          {items.map((item, idx) => (
            <TabsContent
              key={idx}
              value={`tab-${idx}`}
              className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50/50 p-6 text-sm leading-relaxed text-neutral-700"
            >
              {item.body}
            </TabsContent>
          ))}
        </Tabs>
      );
    }

    case "Faq": {
      const title = asString(p.title);
      const items = Array.isArray(p.items)
        ? (p.items as { question?: string; answer?: string }[])
        : [];
      if (items.length === 0) return null;
      return (
        <div className="flex flex-col gap-4">
          {title && (
            <h3
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="text-3xl font-normal text-neutral-900 sm:text-4xl"
            >
              {title}
            </h3>
          )}
          <Accordion type="single" collapsible className="w-full">
            {items.map((item, idx) => (
              <AccordionItem key={idx} value={`faq-${idx}`}>
                <AccordionTrigger className="text-left text-base font-medium text-neutral-900">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-neutral-600">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      );
    }

    case "Logos": {
      const images = Array.isArray(p.images)
        ? (p.images as { imageUrl?: string; alt?: string }[])
        : [];
      if (images.length === 0) return null;
      return (
        <div className="flex flex-wrap items-center justify-center gap-8 rounded-2xl border border-neutral-200/80 bg-neutral-900 px-6 py-6">
          {images.map((logo, idx) =>
            logo.imageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={idx}
                src={logo.imageUrl}
                alt={logo.alt ?? ""}
                loading="lazy"
                className="h-10 w-auto object-contain opacity-85"
              />
            ) : null
          )}
        </div>
      );
    }

    case "Menu": {
      const title = asString(p.title, "From the menu");
      const limit = typeof p.limit === "number" ? p.limit : 4;
      const items = context.dishes.slice(0, limit);
      if (items.length === 0) return null;
      return (
        <div className="flex flex-col gap-6">
          <div className="flex items-baseline justify-between border-b border-neutral-200 pb-3">
            <h3
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="text-3xl font-normal text-neutral-900"
            >
              {title}
            </h3>
            <Link
              href={`${TEMPLATE1_BASE_PATH}/menu`}
              className="text-xs font-medium tracking-[0.14em] text-[#4b6a88] uppercase hover:underline"
            >
              Full Menu
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {items.map((dish) => (
              <div
                key={dish.id}
                className="flex items-baseline justify-between gap-4 border-b border-neutral-200/70 pb-4"
              >
                <div>
                  <h4
                    style={{ fontFamily: "var(--font-template1-serif)" }}
                    className="text-2xl font-medium text-neutral-900"
                  >
                    {dish.name}
                  </h4>
                  {dish.description && (
                    <p className="mt-0.5 text-sm text-neutral-600">
                      {dish.description}
                    </p>
                  )}
                </div>
                <span className="shrink-0 text-sm font-medium tabular-nums text-neutral-900">
                  {formatMoney(dish.price)}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "Posts": {
      const title = asString(p.title, "From the journal");
      const limit = typeof p.limit === "number" ? p.limit : 3;
      const items = context.posts.slice(0, limit);
      if (items.length === 0) return null;
      return (
        <div className="flex flex-col gap-6">
          <div className="flex items-baseline justify-between border-b border-neutral-200 pb-3">
            <h3
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="text-3xl font-normal text-neutral-900"
            >
              {title}
            </h3>
            <Link
              href={`${TEMPLATE1_BASE_PATH}/blog`}
              className="text-xs font-medium tracking-[0.14em] text-[#4b6a88] uppercase hover:underline"
            >
              All Stories
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {items.map((post) => (
              <Link
                key={post.slug}
                href={`${TEMPLATE1_BASE_PATH}/blog/${post.slug}`}
                className="group flex flex-col gap-2.5 rounded-2xl border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-300"
              >
                {post.coverUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={post.coverUrl}
                    alt={post.title}
                    className="aspect-[16/10] w-full rounded-xl object-cover"
                  />
                )}
                <span className="text-[11px] font-medium tracking-[0.12em] text-neutral-500 uppercase">
                  {post.category} · {formatDateInZone(post.publishedAt)}
                </span>
                <h4
                  style={{ fontFamily: "var(--font-template1-serif)" }}
                  className="text-2xl font-medium text-neutral-900 group-hover:text-[#4b6a88]"
                >
                  {post.title}
                </h4>
                <p className="text-sm text-neutral-600">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      );
    }

    case "Hours": {
      const title = asString(p.title, "Opening hours");
      const hours = formatBranchHours(mainBranch);
      return (
        <Card className="rounded-2xl border border-neutral-200 bg-white shadow-none ring-0">
          <CardHeader>
            <CardTitle
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="text-2xl font-medium text-neutral-900"
            >
              {title} — {mainBranch.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {hours.map((entry) => (
              <div
                key={entry.label}
                className="flex items-center justify-between rounded-lg bg-neutral-50 px-4 py-2.5 text-sm"
              >
                <span className="font-medium text-neutral-900">
                  {entry.label}
                </span>
                <span className="text-neutral-600">{entry.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      );
    }

    case "Map": {
      const title = asString(p.title, "Find us");
      const mapUrl = mainBranch.location
        ? `https://www.google.com/maps?q=${mainBranch.location.latitude},${mainBranch.location.longitude}`
        : null;
      return (
        <Card className="rounded-2xl border border-neutral-200 bg-neutral-50/60 shadow-none ring-0">
          <CardContent className="flex flex-col items-start justify-between gap-4 pt-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <MapPin className="mt-1 size-5 shrink-0 text-[#4b6a88]" />
              <div>
                <h3
                  style={{ fontFamily: "var(--font-template1-serif)" }}
                  className="text-2xl font-medium text-neutral-900"
                >
                  {title}
                </h3>
                <p className="mt-1 text-sm text-neutral-600">
                  {mainBranch.name} · {mainBranch.address.line1},{" "}
                  {mainBranch.address.postalCode} {mainBranch.address.city}
                </p>
              </div>
            </div>
            {mapUrl && (
              <Button
                asChild
                variant="outline"
                className="rounded-full border-neutral-300 text-xs tracking-[0.12em] uppercase"
              >
                <a href={mapUrl} target="_blank" rel="noopener noreferrer">
                  <span>Open in Maps</span>
                  <ExternalLink className="ml-1.5 size-3.5" />
                </a>
              </Button>
            )}
          </CardContent>
        </Card>
      );
    }

    case "Banner": {
      const title = asString(p.title);
      const text = asString(p.text);
      const buttonLabel = asString(p.buttonLabel);
      const buttonHref = asString(p.buttonHref);
      const bg = asString(p.background, "brand");
      if (!title && !text) return null;
      return (
        <section
          className={cn(
            "flex flex-col items-start justify-between gap-4 rounded-2xl px-8 py-10 md:flex-row md:items-center",
            SECTION_BG[bg] ?? SECTION_BG.brand
          )}
        >
          <div className="flex flex-col gap-1">
            {title && (
              <h3
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className="text-3xl font-medium sm:text-4xl"
              >
                {title}
              </h3>
            )}
            {text && <p className="text-sm opacity-90 sm:text-base">{text}</p>}
          </div>
          {buttonLabel && buttonHref && (
            <Button
              asChild
              variant="secondary"
              className="rounded-full px-7 text-xs font-medium tracking-[0.14em] uppercase"
            >
              <Link href={resolveTemplate1Href(buttonHref)}>
                {buttonLabel}
              </Link>
            </Button>
          )}
        </section>
      );
    }

    case "Booking": {
      if (!isBookable) return null;
      const title = asString(p.title, "Book a table");
      const body = asString(p.body);
      const buttonLabel = asString(p.buttonLabel, "Reserve");
      return (
        <Card className="rounded-2xl border border-neutral-200 bg-white shadow-none ring-0">
          <CardContent className="flex flex-col items-start justify-between gap-4 pt-6 sm:flex-row sm:items-center">
            <div>
              <h3
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className="text-3xl font-medium text-neutral-900"
              >
                {title}
              </h3>
              {body && <p className="mt-1 text-sm text-neutral-600">{body}</p>}
            </div>
            <Template1ReserveButton
              href={`${TEMPLATE1_BASE_PATH}/reserve`}
              label={buttonLabel}
              className="h-11 px-8 text-xs tracking-[0.14em]"
            />
          </CardContent>
        </Card>
      );
    }

    case "Button": {
      const label = asString(p.label);
      const href = asString(p.href);
      if (!label || !href) return null;
      const align = asString(p.align, "center");
      return (
        <div
          className={cn(
            "flex",
            align === "center"
              ? "justify-center"
              : align === "right"
                ? "justify-end"
                : "justify-start"
          )}
        >
          <Button
            asChild
            variant={p.style === "outline" ? "outline" : "default"}
            className={cn(
              "rounded-full px-8 text-xs font-medium tracking-[0.14em] uppercase",
              p.style !== "outline" &&
                "bg-[#4b6a88] text-white hover:bg-[#3f5973]"
            )}
          >
            <Link href={resolveTemplate1Href(href)}>{label}</Link>
          </Button>
        </div>
      );
    }

    default:
      return null;
  }
}
