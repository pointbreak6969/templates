"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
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
    <div className="flex min-h-screen w-full flex-col bg-white text-[#231E41]">
      <Template2Header data={chrome} />

      <Template2PageBanner
        title="Journal"
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12 sm:px-10 sm:py-16 lg:px-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-6 w-1.5 bg-[#F5C332]" />
              <h2 className="text-2xl font-extrabold tracking-tight text-[#231E41] sm:text-3xl">
                Stories from the Grill
              </h2>
            </div>
            <p className="max-w-xl text-sm text-[#6F6F87]">
              Seasonal menus, local producers, recipes, and evenings at{" "}
              {chrome.brandName}.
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
                  "h-10 rounded-none px-4 text-xs font-semibold shadow-none",
                  activeCategory === "all"
                    ? "bg-[#F5C332] text-[#231E41] hover:bg-[#e7b524]"
                    : "border-[#E2E5EE] bg-white text-[#231E41] hover:bg-[#F3F4F8]"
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
                    "h-10 rounded-none px-4 text-xs font-semibold shadow-none",
                    activeCategory === cat
                      ? "bg-[#F5C332] text-[#231E41] hover:bg-[#e7b524]"
                      : "border-[#E2E5EE] bg-white text-[#231E41] hover:bg-[#F3F4F8]"
                  )}
                >
                  {cat}
                </Button>
              ))}
            </div>
          )}
        </div>

        <Separator className="mt-6 mb-10 bg-[#ECEEF4]" />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <Link
              key={post.slug}
              href={`${chrome.homeHref}/blog/${post.slug}`}
              className="group flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C332]"
            >
              <Card className="flex w-full flex-col gap-0 overflow-hidden rounded-none border border-[#ECEEF4] bg-white p-0 shadow-[0_12px_32px_rgba(35,30,65,0.04)] ring-0 transition-[transform,border-color,box-shadow] duration-200 ease-out group-hover:-translate-y-1.5 group-hover:border-[#F5C332] group-hover:shadow-[0_20px_48px_rgba(35,30,65,0.12)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                {post.coverUrl && (
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3F4F8]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.coverUrl}
                      alt={post.title}
                      loading="lazy"
                      className="block size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                    />
                    {post.category && (
                      <Badge className="absolute top-3 left-3 rounded-none bg-[#F5C332] px-2.5 py-1 text-xs font-bold text-[#231E41]">
                        {post.category}
                      </Badge>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between bg-[#F3F4F8] px-5 py-3 text-xs font-semibold text-[#6F6F87] transition-colors duration-200 group-hover:bg-[#231E41] group-hover:text-white">
                  <span className="tabular-nums">
                    {formatDateInZone(post.publishedAt)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#231E41] group-hover:text-[#F5C332]">
                    <span>Read story</span>
                    <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>

                <CardContent className="flex flex-1 flex-col gap-3 p-5">
                  <h3 className="text-xl leading-snug font-extrabold text-[#231E41] transition-colors duration-200 group-hover:text-[#D49B00]">
                    {post.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#6F6F87]">
                    {post.excerpt}
                  </p>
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
    <div className="flex min-h-screen w-full flex-col bg-white text-[#231E41]">
      <Template2Header data={chrome} />

      <Template2PageBanner
        title={post.title}
        homeHref={chrome.homeHref}
        breadcrumbLabel={post.category ?? "Story"}
        parentCrumb={{ label: "Journal", href: `${chrome.homeHref}/blog` }}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 sm:px-10 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Button
            asChild
            variant="outline"
            className="h-10 rounded-none border-[#E2E5EE] bg-white px-4 text-xs font-semibold text-[#231E41] shadow-none hover:border-[#231E41] hover:bg-[#F3F4F8]"
          >
            <Link
              href={`${chrome.homeHref}/blog`}
              className="inline-flex items-center gap-2"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to Journal</span>
            </Link>
          </Button>

          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#6F6F87]">
            {post.category && (
              <Badge className="rounded-none bg-[#F5C332] px-2.5 py-1 text-xs font-bold text-[#231E41]">
                {post.category}
              </Badge>
            )}
            <span className="tabular-nums">
              {formatDateInZone(post.publishedAt)}
            </span>
            {post.author && <span>· By {post.author}</span>}
          </div>
        </div>

        <article className="mt-8 flex flex-col gap-8">
          {post.coverUrl && (
            <div className="overflow-hidden bg-[#F3F4F8] shadow-[0_20px_48px_rgba(35,30,65,0.08)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.coverUrl}
                alt={post.title}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          )}

          <div
            className="flex flex-col gap-4 text-[15px] leading-relaxed text-[#6F6F87] [&_a]:font-semibold [&_a]:text-[#231E41] [&_a]:underline [&_a]:decoration-[#F5C332] [&_a]:underline-offset-4 [&_blockquote]:border-l-4 [&_blockquote]:border-[#F5C332] [&_blockquote]:bg-[#F3F4F8] [&_blockquote]:p-5 [&_blockquote]:font-semibold [&_blockquote]:text-[#231E41] [&_h2]:mt-4 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-[#231E41] [&_h3]:mt-2 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[#231E41] [&_img]:my-2 [&_img]:w-full [&_img]:object-cover [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_strong]:font-semibold [&_strong]:text-[#231E41]"
            dangerouslySetInnerHTML={{ __html: cleanContent }}
          />

          {post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-[#ECEEF4] pt-6">
              <span className="mr-1 text-xs font-bold tracking-wide text-[#231E41] uppercase">
                Tags:
              </span>
              {post.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="rounded-none bg-[#F3F4F8] px-2.5 py-1 text-xs font-semibold text-[#231E41]"
                >
                  #{tag}
                </Badge>
              ))}
            </div>
          )}

          {chrome.reserveHref && (
            <Card className="rounded-none border border-[#ECEEF4] bg-[#F3F4F8] p-6 shadow-none ring-0">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-extrabold text-[#231E41]">
                    Join us at {chrome.brandName}
                  </h2>
                  <p className="mt-1 text-sm text-[#6F6F87]">
                    Book a table online for lunch or dinner over oak charcoal.
                  </p>
                </div>
                <Button
                  asChild
                  className="h-11 shrink-0 rounded-none bg-[#F5C332] px-6 text-sm font-semibold text-[#231E41] shadow-none hover:bg-[#e7b524]"
                >
                  <Link
                    href={chrome.reserveHref}
                    className="inline-flex items-center gap-2"
                  >
                    <Calendar className="size-4 stroke-[2]" />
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
