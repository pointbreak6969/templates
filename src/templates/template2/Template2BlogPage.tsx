"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { joinBase } from "@/shared/site-context";
import { formatDateInZone, sanitizeRichHtml } from "@/shared/umarella-helpers";
import type {
  UmarellaPostDetail,
  UmarellaPostSummary,
} from "@/shared/umarella-types";
import type { Template2ChromeData } from "./data";
import { prefersReducedMotion, T2_EASE_OUT } from "./motion";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2PageBanner } from "./Template2PageBanner";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

export function Template2BlogPage({
  chrome,
  posts,
}: {
  chrome: Template2ChromeData;
  posts: UmarellaPostSummary[];
}) {
  const [activeCategory, setActiveCategory] = useState("all");
  const gridRef = useRef<HTMLDivElement>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const post of posts) {
      if (post.category) set.add(post.category);
    }
    return Array.from(set);
  }, [posts]);

  const filteredPosts = useMemo(
    () =>
      activeCategory === "all"
        ? posts
        : posts.filter((post) => post.category === activeCategory),
    [posts, activeCategory]
  );

  useGSAP(
    () => {
      const container = gridRef.current;
      if (!container || prefersReducedMotion()) return;
      const cards = container.querySelectorAll<HTMLElement>("[data-t2-post-card]");
      if (cards.length === 0) return;
      gsap.fromTo(
        cards,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: { amount: 0.14, from: "start" },
          ease: T2_EASE_OUT,
          overwrite: "auto",
          clearProps: "transform,opacity",
        }
      );
    },
    { dependencies: [activeCategory], scope: gridRef }
  );

  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--t2-bg)] text-[var(--t2-ink)]">
      <Template2Header data={chrome} />

      <Template2PageBanner
        title="Journal"
        homeHref={chrome.homeHref}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-8 sm:py-16 lg:px-12"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <h2 className="template2-display text-[clamp(1.875rem,3vw,2.375rem)] leading-[1.12] font-normal tracking-[-0.02em] text-[var(--t2-ink)]">
              Stories from the kitchen
            </h2>
            <p className="max-w-xl text-base leading-[1.6] text-[var(--t2-ink-secondary)]">
              Seasonal menus, local producers, recipes, and evenings at{" "}
              {chrome.brandName}
            </p>
          </div>

          {categories.length > 0 && (
            <div
              role="group"
              aria-label="Filter journal stories"
              className="flex flex-wrap items-center gap-2"
            >
              <Button
                type="button"
                onClick={() => setActiveCategory("all")}
                variant={activeCategory === "all" ? "default" : "outline"}
                className={cn(
                  "min-h-10 rounded-[8px] px-4 py-2 text-sm font-medium tabular-nums shadow-none",
                  activeCategory === "all"
                    ? "t2-btn-primary border-0"
                    : "t2-btn-outline"
                )}
              >
                All ({posts.length})
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  variant={activeCategory === cat ? "default" : "outline"}
                  className={cn(
                    "min-h-10 rounded-[8px] px-4 py-2 text-sm font-medium shadow-none",
                    activeCategory === cat
                      ? "t2-btn-primary border-0"
                      : "t2-btn-outline"
                  )}
                >
                  {cat}
                </Button>
              ))}
            </div>
          )}
        </div>

        <Separator className="mt-6 mb-10 bg-[var(--t2-border-subtle)]" />

        <div
          ref={gridRef}
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredPosts.map((post) => (
            <Link
              key={post.slug}
              data-t2-post-card
              href={joinBase(chrome.basePath, `/blog/${post.slug}`)}
              className="group flex rounded-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
            >
              <Card className="t2-card t2-card-interactive flex w-full flex-col gap-0 overflow-hidden rounded-[16px] p-2 ring-0">
                {post.coverUrl && (
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[var(--t2-raised)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.coverUrl}
                      alt={post.title}
                      loading="lazy"
                      decoding="async"
                      className="t2-media-zoom block size-full object-cover"
                    />
                  </div>
                )}

                <CardContent className="flex flex-1 flex-col gap-3 px-3 pt-4 pb-3">
                  <div className="flex items-center justify-between gap-2 text-sm text-[var(--t2-ink-secondary)]">
                    <span className="tabular-nums">
                      {formatDateInZone(post.publishedAt)}
                    </span>
                    {post.category && (
                      <span className="font-medium text-[var(--t2-primary)]">
                        {post.category}
                      </span>
                    )}
                  </div>

                  <h3 className="template2-display text-[22px] leading-[1.24] font-normal tracking-[-0.015em] text-[var(--t2-ink)] transition-colors duration-150 ease-[var(--t2-ease)] group-hover:text-[var(--t2-primary)]">
                    {post.title}
                  </h3>

                  <p className="text-[15px] leading-[1.58] text-[var(--t2-ink-secondary)]">
                    {post.excerpt}
                  </p>

                  <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-[var(--t2-ink)]">
                    <span>Read story</span>
                    <ArrowRight className="size-3.5 stroke-[1.5] text-[var(--t2-ink-secondary)] transition-transform duration-150 ease-[var(--t2-ease)] group-hover:translate-x-0.5" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </main>

      <Template2Footer data={chrome} />
    </div>
  );
}

export function Template2PostPage({
  chrome,
  post,
}: {
  chrome: Template2ChromeData;
  post: UmarellaPostDetail;
}) {
  const cleanContent = sanitizeRichHtml(post.content);

  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--t2-bg)] text-[var(--t2-ink)]">
      <Template2Header data={chrome} />

      <Template2PageBanner
        title={post.title}
        homeHref={chrome.homeHref}
        breadcrumbLabel={post.category ?? "Story"}
        parentCrumb={{
          label: "Journal",
          href: joinBase(chrome.basePath, "/blog"),
        }}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 sm:px-8 sm:py-16"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Button
            asChild
            variant="outline"
            className="t2-btn-outline min-h-10 rounded-[8px] px-4 py-2 text-sm font-medium shadow-none"
          >
            <Link
              href={joinBase(chrome.basePath, "/blog")}
              className="inline-flex items-center gap-2"
            >
              <ArrowLeft className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
              <span>Back to journal</span>
            </Link>
          </Button>

          <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--t2-ink-secondary)]">
            {post.category && (
              <span className="font-medium text-[var(--t2-primary)]">
                {post.category}
              </span>
            )}
            <span className="tabular-nums">
              {formatDateInZone(post.publishedAt)}
            </span>
            {post.author && <span>By {post.author}</span>}
          </div>
        </div>

        <article className="mt-8 flex flex-col gap-8">
          {post.coverUrl && (
            <div className="t2-card-elevated rounded-[16px] p-2">
              <div className="overflow-hidden rounded-[8px] bg-[var(--t2-raised)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverUrl}
                  alt={post.title}
                  fetchPriority="high"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          )}

          <div
            className="flex flex-col gap-4 text-base leading-[1.7] text-[var(--t2-ink-secondary)] sm:text-[17px] [&_a]:font-medium [&_a]:text-[var(--t2-primary)] [&_a]:underline [&_a]:decoration-[var(--t2-accent-line)] [&_a]:underline-offset-4 [&_blockquote]:rounded-[8px] [&_blockquote]:border-l-2 [&_blockquote]:border-[var(--t2-accent-line)] [&_blockquote]:bg-[var(--t2-raised)]/60 [&_blockquote]:p-5 [&_blockquote]:font-[family-name:var(--font-template2-display)] [&_blockquote]:text-xl [&_blockquote]:italic [&_blockquote]:text-[var(--t2-ink)] [&_h2]:mt-5 [&_h2]:font-[family-name:var(--font-template2-display)] [&_h2]:text-2xl [&_h2]:font-normal [&_h2]:tracking-[-0.015em] [&_h2]:text-[var(--t2-ink)] [&_h3]:mt-3 [&_h3]:text-xl [&_h3]:font-medium [&_h3]:text-[var(--t2-ink)] [&_img]:my-2 [&_img]:w-full [&_img]:rounded-[8px] [&_img]:object-cover [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_strong]:font-medium [&_strong]:text-[var(--t2-ink)]"
            dangerouslySetInnerHTML={{ __html: cleanContent }}
          />

          {post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--t2-border-subtle)] pt-6">
              <span className="mr-1 text-sm font-medium text-[var(--t2-ink-secondary)]">
                Tags
              </span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[6px] border border-[var(--t2-border-subtle)] bg-[var(--t2-surface)] px-3 py-1 text-sm text-[var(--t2-ink-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {chrome.reserveHref && (
            <Card className="t2-card rounded-[16px] p-6 ring-0">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="template2-display text-2xl font-normal tracking-[-0.015em] text-[var(--t2-ink)]">
                    Join us at {chrome.brandName}
                  </h2>
                  <p className="mt-1 text-base text-[var(--t2-ink-secondary)]">
                    Reserve a table online for your next visit.
                  </p>
                </div>
                <Button
                  asChild
                  className="t2-btn-primary min-h-11 shrink-0 rounded-[8px] border-0 px-5 py-2.5 text-[15px] font-medium shadow-none"
                >
                  <Link
                    href={chrome.reserveHref}
                    className="inline-flex items-center gap-2"
                  >
                    <Calendar className="size-4 stroke-[1.5]" />
                    <span>{chrome.reserveLabel}</span>
                  </Link>
                </Button>
              </div>
            </Card>
          )}
        </article>
      </main>

      <Template2Footer data={chrome} />
    </div>
  );
}
