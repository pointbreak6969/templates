"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Template6BlogIndexData } from "./data";
import { Template6BlogSidebar } from "./Template6BlogSidebar";
import { Template6Footer } from "./Template6Footer";
import { Template6Header } from "./Template6Header";
import { Template6PageBanner } from "./Template6PageBanner";

interface Template6BlogPageProps {
  data: Template6BlogIndexData;
}

function splitDateBadge(isoDate: string | null): { day: string; monthYear: string } {
  if (!isoDate) return { day: "—", monthYear: "Seasonal" };
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return { day: "—", monthYear: isoDate };
  const day = new Intl.DateTimeFormat("en-US", { day: "2-digit" }).format(parsed);
  const monthYear = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(parsed);
  return { day, monthYear };
}

export function Template6BlogPage({ data }: Template6BlogPageProps) {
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
    <div id="top" className="t6-root flex min-h-screen w-full flex-col bg-white">
      <Template6Header data={data.chrome} />

      <Template6PageBanner
        scriptEyebrow="Latest News"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-20 sm:px-10 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {(selectedCategory || selectedTag) && (
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#e6e6e6] bg-[#f6f4f0] px-4 py-3 text-xs">
                <span>
                  Filtering by{" "}
                  <strong className="text-[#222222]">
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
                  className="h-7 text-xs text-[#ec1d25] hover:bg-[#ec1d25]/10 hover:text-[#ec1d25]"
                >
                  Clear filter
                </Button>
              </div>
            )}

            <div className="space-y-14">
              {filteredPosts.map((post) => {
                const { day, monthYear } = splitDateBadge(post.publishedAt);
                return (
                  <article key={post.slug} className="flex flex-col">
                    {post.coverUrl && (
                      <Link
                        href={`${data.chrome.basePath}/blog/${post.slug}`}
                        className="t6-zoom-frame relative overflow-hidden rounded-[10px] bg-neutral-100"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={post.coverUrl}
                          alt={post.title}
                          loading="lazy"
                          className="aspect-[16/9] w-full object-cover"
                        />
                        {/* Signature Pato crimson date block */}
                        <div className="absolute top-5 left-5 flex h-20 w-[74px] flex-col items-center justify-center rounded-[10px] bg-[#ec1d25] text-white">
                          <span className="text-3xl leading-none font-bold">
                            {day}
                          </span>
                          <span className="mt-1 text-[11px]">{monthYear}</span>
                        </div>
                      </Link>
                    )}

                    <div className="pt-8">
                      <h2 className="t6-display text-2xl font-medium tracking-[0.08em] text-[#333333] uppercase transition-colors hover:text-[#ec1d25] sm:text-3xl">
                        <Link href={`${data.chrome.basePath}/blog/${post.slug}`}>
                          {post.title}
                        </Link>
                      </h2>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#808080]">
                        {post.author && <span>by {post.author}</span>}
                        {post.category && (
                          <>
                            <span>|</span>
                            <span>{post.category}</span>
                          </>
                        )}
                      </div>

                      {post.excerpt && (
                        <p className="mt-4 text-[15px] leading-[1.7] text-[#666666]">
                          {post.excerpt}
                        </p>
                      )}

                      <Link
                        href={`${data.chrome.basePath}/blog/${post.slug}`}
                        className="mt-6 inline-flex items-center gap-2 text-xs tracking-wider text-[#222222] uppercase transition-colors hover:text-[#ec1d25]"
                      >
                        <span>Continue Reading</span>
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4">
            <Template6BlogSidebar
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

      <Template6Footer data={data.chrome} />
    </div>
  );
}
