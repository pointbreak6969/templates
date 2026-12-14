"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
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
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2PageBanner } from "./Template2PageBanner";

export function Template2BlogPage({
  chrome,
  posts,
}: {
  chrome: Template2ChromeData;
  posts: UmarellaPostSummary[];
}) {
  const [activeCategory, setActiveCategory] = useState("all");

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

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F0ED] text-[#30262D]">
      <Template2Header data={chrome} />

      <Template2PageBanner
        title="Journal"
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <h2 className="text-3xl leading-[1.2] font-medium tracking-[-0.015em] text-[#30262D]">
              Stories from the kitchen
            </h2>
            <p className="max-w-xl text-base text-[#79576D]">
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
                  "h-10 rounded-[8px] px-4 text-sm font-medium tabular-nums shadow-none transition-colors duration-150 ease-[var(--t2-ease)]",
                  activeCategory === "all"
                    ? "bg-[#513449] text-[#FCF9F7] hover:bg-[#79576D]"
                    : "border-[#30262D]/12 bg-[#FCF9F7] text-[#30262D] hover:bg-[#EFE4DF]"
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
                    "h-10 rounded-[8px] px-4 text-sm font-medium shadow-none transition-colors duration-150 ease-[var(--t2-ease)]",
                    activeCategory === cat
                      ? "bg-[#513449] text-[#FCF9F7] hover:bg-[#79576D]"
                      : "border-[#30262D]/12 bg-[#FCF9F7] text-[#30262D] hover:bg-[#EFE4DF]"
                  )}
                >
                  {cat}
                </Button>
              ))}
            </div>
          )}
        </div>

        <Separator className="mt-6 mb-10 bg-[#513449]/8" />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <Link
              key={post.slug}
              href={joinBase(chrome.basePath, `/blog/${post.slug}`)}
              className="group flex rounded-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A6A8]/70"
            >
              <Card className="flex w-full flex-col gap-0 overflow-hidden rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-2 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0 transition-colors duration-150 ease-[var(--t2-ease)] group-hover:border-[#30262D]/16">
                {post.coverUrl && (
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[#EFE4DF]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.coverUrl}
                      alt={post.title}
                      loading="lazy"
                      className="block size-full object-cover"
                    />
                  </div>
                )}

                <CardContent className="flex flex-1 flex-col gap-3 px-3 pt-4 pb-3">
                  <div className="flex items-center justify-between gap-2 text-sm text-[#79576D]">
                    <span className="tabular-nums">
                      {formatDateInZone(post.publishedAt)}
                    </span>
                    {post.category && (
                      <span className="font-medium text-[#513449]">
                        {post.category}
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl leading-[1.3] font-medium text-[#30262D] transition-colors duration-150 ease-[var(--t2-ease)] group-hover:text-[#513449]">
                    {post.title}
                  </h3>

                  <p className="text-base leading-[1.55] text-[#79576D]">
                    {post.excerpt}
                  </p>

                  <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-[#30262D]">
                    <span>Read story</span>
                    <ArrowRight className="size-3.5 stroke-[1.5] text-[#79576D] transition-transform duration-150 ease-[var(--t2-ease)] group-hover:translate-x-0.5" />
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
    <div className="flex min-h-screen w-full flex-col bg-[#F7F0ED] text-[#30262D]">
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

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Button
            asChild
            variant="outline"
            className="h-10 rounded-[8px] border-[#30262D]/12 bg-[#FCF9F7] px-4 text-sm font-medium text-[#30262D] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#EFE4DF]"
          >
            <Link
              href={joinBase(chrome.basePath, "/blog")}
              className="inline-flex items-center gap-2"
            >
              <ArrowLeft className="size-4 stroke-[1.5] text-[#79576D]" />
              <span>Back to journal</span>
            </Link>
          </Button>

          <div className="flex flex-wrap items-center gap-3 text-sm text-[#79576D]">
            {post.category && (
              <span className="font-medium text-[#513449]">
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
            <div className="rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-2 shadow-[0_1px_2px_rgba(48,38,45,0.04)]">
              <div className="overflow-hidden rounded-[8px] bg-[#EFE4DF]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverUrl}
                  alt={post.title}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          )}

          <div
            className="flex flex-col gap-4 text-base leading-[1.65] text-[#79576D] sm:text-lg [&_a]:font-medium [&_a]:text-[#513449] [&_a]:underline [&_a]:decoration-[#C9A6A8] [&_a]:underline-offset-4 [&_blockquote]:rounded-[8px] [&_blockquote]:border-l-2 [&_blockquote]:border-[#C9A6A8] [&_blockquote]:bg-[#EFE4DF]/60 [&_blockquote]:p-5 [&_blockquote]:font-medium [&_blockquote]:text-[#30262D] [&_h2]:mt-4 [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:text-[#30262D] [&_h3]:mt-2 [&_h3]:text-xl [&_h3]:font-medium [&_h3]:text-[#30262D] [&_img]:my-2 [&_img]:w-full [&_img]:rounded-[8px] [&_img]:object-cover [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_strong]:font-medium [&_strong]:text-[#30262D]"
            dangerouslySetInnerHTML={{ __html: cleanContent }}
          />

          {post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-[#30262D]/8 pt-6">
              <span className="mr-1 text-sm font-medium text-[#79576D]">
                Tags
              </span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[6px] border border-[#30262D]/10 bg-[#FCF9F7] px-3 py-1 text-sm text-[#79576D]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {chrome.reserveHref && (
            <Card className="rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-6 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-medium text-[#30262D]">
                    Join us at {chrome.brandName}
                  </h2>
                  <p className="mt-1 text-base text-[#79576D]">
                    Reserve a table online for your next visit.
                  </p>
                </div>
                <Button
                  asChild
                  className="h-10 shrink-0 rounded-[8px] bg-[#513449] px-5 text-base font-medium text-[#FCF9F7] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#79576D]"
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
