"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const listRef = useRef<HTMLDivElement>(null);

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
      const container = listRef.current;
      if (!container || prefersReducedMotion()) return;
      const items = container.querySelectorAll<HTMLElement>("[data-t2-post-card]");
      if (items.length === 0) return;
      gsap.fromTo(
        items,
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
    { dependencies: [activeCategory], scope: listRef }
  );

  const [leadPost, ...restPosts] = filteredPosts;

  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--t2-bg)] text-[var(--t2-ink)]">
      <Template2Header data={chrome} />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 sm:px-8 sm:py-14 lg:px-12"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h1 className="template2-display text-[clamp(2.75rem,6vw,4.5rem)] leading-[1.02] font-medium tracking-[-0.03em] text-[var(--t2-ink)]">
            Journal
          </h1>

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
                  "min-h-10 rounded-[8px] px-4 py-2 text-sm font-medium shadow-none",
                  activeCategory === "all"
                    ? "t2-btn-primary border-0"
                    : "t2-btn-outline"
                )}
              >
                All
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

        <Separator className="mt-8 bg-[var(--t2-border-subtle)]" />

        <div ref={listRef} className="mt-10 flex flex-col">
          {/* Lead featured story (breaks up matching grid) */}
          {leadPost && (
            <Link
              key={leadPost.slug}
              data-t2-post-card
              href={joinBase(chrome.basePath, `/blog/${leadPost.slug}`)}
              className="group grid grid-cols-1 items-center gap-8 border-b border-[var(--t2-border-subtle)] pb-12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] lg:grid-cols-12"
            >
              {leadPost.coverUrl && (
                <div className="aspect-[16/10] w-full overflow-hidden rounded-[6px] bg-[var(--t2-surface)] lg:col-span-7">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={leadPost.coverUrl}
                    alt={leadPost.title}
                    fetchPriority="high"
                    decoding="async"
                    className="t2-media-zoom block size-full object-cover"
                  />
                </div>
              )}
              <div className="flex flex-col gap-3 lg:col-span-5">
                <span className="text-sm text-[var(--t2-ink-secondary)] tabular-nums">
                  {formatDateInZone(leadPost.publishedAt)}
                  {leadPost.category ? ` · ${leadPost.category}` : ""}
                </span>
                <h2 className="template2-display text-[clamp(1.875rem,3vw,2.625rem)] leading-[1.08] font-medium tracking-[-0.02em] text-[var(--t2-ink)] transition-colors duration-150 ease-[var(--t2-ease)] group-hover:text-[var(--t2-accent)]">
                  {leadPost.title}
                </h2>
                <p className="text-base leading-[1.6] text-[var(--t2-ink-secondary)]">
                  {leadPost.excerpt}
                </p>
                <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--t2-accent)]">
                  <span>Read story</span>
                  <ArrowRight className="size-4 stroke-[1.5] transition-transform duration-150 ease-[var(--t2-ease)] group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          )}

          {/* Hairline-divided story list */}
          {restPosts.map((post) => (
            <Link
              key={post.slug}
              data-t2-post-card
              href={joinBase(chrome.basePath, `/blog/${post.slug}`)}
              className="group grid grid-cols-1 items-center gap-6 border-b border-[var(--t2-border-subtle)] py-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] md:grid-cols-12"
            >
              <span className="text-sm text-[var(--t2-ink-secondary)] tabular-nums md:col-span-2">
                {formatDateInZone(post.publishedAt)}
              </span>
              <div className="min-w-0 md:col-span-7">
                <h3 className="template2-display text-2xl leading-[1.2] font-medium tracking-[-0.015em] text-[var(--t2-ink)] transition-colors duration-150 ease-[var(--t2-ease)] group-hover:text-[var(--t2-accent)]">
                  {post.title}
                </h3>
                <p className="mt-1 line-clamp-1 text-sm text-[var(--t2-ink-secondary)]">
                  {post.excerpt}
                </p>
              </div>
              <div className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
                {post.category && (
                  <span className="text-sm text-[var(--t2-accent)]">
                    {post.category}
                  </span>
                )}
                <ArrowRight className="size-4 shrink-0 stroke-[1.5] text-[var(--t2-ink-secondary)] transition-transform duration-150 ease-[var(--t2-ease)] group-hover:translate-x-1 group-hover:text-[var(--t2-ink)]" />
              </div>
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

      <main
        id="main-content"
        className="mx-auto w-full max-w-3xl flex-1 px-6 py-10 sm:px-8 sm:py-14"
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
              <span className="font-medium text-[var(--t2-accent)]">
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
          <h1 className="template2-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.06] font-medium tracking-[-0.025em] text-[var(--t2-ink)]">
            {post.title}
          </h1>

          {post.coverUrl && (
            <div className="overflow-hidden rounded-[6px] bg-[var(--t2-surface)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.coverUrl}
                alt={post.title}
                fetchPriority="high"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          )}

          <div
            className="flex flex-col gap-4 text-base leading-[1.7] text-[var(--t2-ink-secondary)] sm:text-[17px] [&_a]:font-medium [&_a]:text-[var(--t2-accent)] [&_a]:underline [&_a]:decoration-[var(--t2-accent-line)] [&_a]:underline-offset-4 [&_blockquote]:border-l-2 [&_blockquote]:border-[var(--t2-accent)] [&_blockquote]:pl-5 [&_blockquote]:font-[family-name:var(--font-template2-display)] [&_blockquote]:text-xl [&_blockquote]:text-[var(--t2-ink)] [&_h2]:mt-5 [&_h2]:font-[family-name:var(--font-template2-display)] [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:tracking-[-0.015em] [&_h2]:text-[var(--t2-ink)] [&_h3]:mt-3 [&_h3]:text-xl [&_h3]:font-medium [&_h3]:text-[var(--t2-ink)] [&_img]:my-2 [&_img]:w-full [&_img]:rounded-[6px] [&_img]:object-cover [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_strong]:font-medium [&_strong]:text-[var(--t2-ink)]"
            dangerouslySetInnerHTML={{ __html: cleanContent }}
          />

          {post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--t2-border-subtle)] pt-6 text-sm text-[var(--t2-ink-secondary)]">
              {post.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          )}

          {chrome.reserveHref && (
            <div className="flex flex-col items-start justify-between gap-4 border-t border-[var(--t2-border-subtle)] pt-8 sm:flex-row sm:items-center">
              <h2 className="template2-display text-2xl font-medium tracking-[-0.015em] text-[var(--t2-ink)]">
                Dinner at {chrome.brandName}
              </h2>
              <Button
                asChild
                className="t2-btn-primary min-h-11 shrink-0 rounded-[8px] border-0 px-6 py-2.5 text-[15px] font-medium shadow-none"
              >
                <Link
                  href={chrome.reserveHref}
                  className="inline-flex items-center gap-2"
                >
                  <span>Book a table online</span>
                  <ArrowRight className="size-4 stroke-[1.75]" />
                </Link>
              </Button>
            </div>
          )}
        </article>
      </main>

      <Template2Footer data={chrome} />
    </div>
  );
}
