"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Template5BlogIndexData } from "./data";
import { Template5BlogSidebar } from "./Template5BlogSidebar";
import { Template5Footer } from "./Template5Footer";
import { Template5Header } from "./Template5Header";
import { Template5PageBanner } from "./Template5PageBanner";

interface Template5BlogPageProps {
  data: Template5BlogIndexData;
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

export function Template5BlogPage({ data }: Template5BlogPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    return data.posts.filter((post) => {
      if (selectedCategory && post.category !== selectedCategory) return false;
      if (selectedTag && !post.tags.includes(selectedTag)) return false;
      return true;
    });
  }, [data.posts, selectedCategory, selectedTag]);

  return (
    <div id="top" className="t5-root flex min-h-screen w-full flex-col bg-white">
      <Template5Header data={data.chrome} />

      <Template5PageBanner
        eyebrow="Our New Blog News"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-16 sm:px-10 sm:py-20 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {(selectedCategory || selectedTag) && (
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-neutral-200 bg-[#f7f7fd] px-4 py-3 text-xs">
                <span>
                  Filtering by{" "}
                  <strong className="text-[#212025]">
                    {selectedCategory ?? `#${selectedTag}`}
                  </strong>
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setSelectedCategory(null);
                    setSelectedTag(null);
                  }}
                  className="h-7 text-xs text-[#ff5600] hover:bg-[#ff5600]/10 hover:text-[#ff5600]"
                >
                  Clear filter
                </Button>
              </div>
            )}

            <div className="space-y-10">
              {filteredPosts.map((post) => (
                <Card
                  key={post.slug}
                  className="overflow-hidden rounded-[8px] border border-neutral-200 bg-white shadow-[0_10px_30px_rgba(0,0,0,0.04)] ring-0"
                >
                  {post.coverUrl && (
                    <Link
                      href={`${data.chrome.basePath}/blog/${post.slug}`}
                      className="block overflow-hidden"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={post.coverUrl}
                        alt={post.title}
                        loading="lazy"
                        className="aspect-[16/9] w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </Link>
                  )}
                  <CardContent className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#7e7e7e]">
                      <span className="text-[#ff5600]">
                        {formatDateLabel(post.publishedAt)}
                      </span>
                      {post.category && (
                        <Badge
                          variant="outline"
                          className="rounded-[4px] border-[#ff5600]/30 text-[#ff5600]"
                        >
                          {post.category}
                        </Badge>
                      )}
                      {post.author && <span>By {post.author}</span>}
                    </div>

                    <h2 className="t5-heading mt-3 text-2xl font-bold text-[#212025] transition-colors hover:text-[#ff5600] sm:text-3xl">
                      <Link href={`${data.chrome.basePath}/blog/${post.slug}`}>
                        {post.title}
                      </Link>
                    </h2>

                    {post.excerpt && (
                      <p className="mt-3 text-sm leading-relaxed text-[#5c5c5c] sm:text-base">
                        {post.excerpt}
                      </p>
                    )}

                    <div className="mt-6">
                      <Link
                        href={`${data.chrome.basePath}/blog/${post.slug}`}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#ff5600] transition-colors hover:text-[#e74d00]"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="size-4" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4">
            <Template5BlogSidebar
              sidebar={data.sidebar}
              basePath={data.chrome.basePath}
              activeCategory={selectedCategory}
              activeTag={selectedTag}
              onSelectCategory={setSelectedCategory}
              onSelectTag={setSelectedTag}
            />
          </div>
        </div>
      </main>

      <Template5Footer data={data.chrome} />
    </div>
  );
}
