"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Template7BlogIndexData } from "./data";
import { Template7BlogSidebar } from "./Template7BlogSidebar";
import { Template7Footer } from "./Template7Footer";
import { Template7Header } from "./Template7Header";
import { Template7PageBanner } from "./Template7PageBanner";
import { Template7Reveal } from "./Template7Reveal";

interface Template7BlogPageProps {
  data: Template7BlogIndexData;
}

function splitDateBadge(isoDate: string | null): {
  day: string;
  month: string;
} {
  if (!isoDate) return { day: "—", month: "Seasonal" };
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return { day: "—", month: isoDate };
  return {
    day: new Intl.DateTimeFormat("en-US", { day: "2-digit" }).format(parsed),
    month: new Intl.DateTimeFormat("en-US", { month: "short" }).format(parsed),
  };
}

export function Template7BlogPage({ data }: Template7BlogPageProps) {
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
    <div id="top" className="t7-root flex min-h-screen w-full flex-col bg-white">
      <Template7Header data={data.chrome} />

      <Template7PageBanner
        eyebrow="Latest News"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-20 sm:px-10 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {(selectedCategory || selectedTag) && (
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e9e2d6] bg-[#FFFCF8] px-4 py-3 text-xs">
                <span>
                  Filtering by{" "}
                  <strong className="text-[#050709]">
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
                  className="h-7 text-xs text-[#d4a762] hover:bg-[#d4a762]/10 hover:text-[#d4a762]"
                >
                  Clear filter
                </Button>
              </div>
            )}

            <div className="space-y-14">
              {filteredPosts.map((post, idx) => {
                const badge = splitDateBadge(post.publishedAt);
                const href = `${data.chrome.basePath}/blog/${post.slug}`;
                return (
                  <Template7Reveal key={post.slug} variant="up" delay={0.05 * (idx % 3)}>
                    <article className="t7-blog-item flex flex-col">
                      {post.coverUrl && (
                        <Link
                          href={href}
                          className="t7-zoom-frame relative overflow-hidden rounded-lg"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={post.coverUrl}
                            alt={post.title}
                            loading="lazy"
                            className="aspect-[16/9] w-full object-cover"
                          />
                          <span className="absolute top-5 left-5 flex h-20 w-[72px] flex-col items-center justify-center rounded-lg bg-[#d4a762] text-white">
                            <span className="text-3xl leading-none font-bold">
                              {badge.day}
                            </span>
                            <span className="mt-1 text-[11px]">{badge.month}</span>
                          </span>
                        </Link>
                      )}

                      <div className="pt-7">
                        <h2 className="t7-script text-3xl leading-tight text-[#050709] transition-colors hover:text-[#d4a762]">
                          <Link href={href}>{post.title}</Link>
                        </h2>

                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#a2988a]">
                          {post.author && <span>by {post.author}</span>}
                          {post.category && (
                            <>
                              <span>|</span>
                              <span>{post.category}</span>
                            </>
                          )}
                        </div>

                        {post.excerpt && (
                          <p className="mt-4 text-[15px] leading-[1.8] text-[#7d7468]">
                            {post.excerpt}
                          </p>
                        )}

                        <Link
                          href={href}
                          className="mt-5 inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#050709] uppercase transition-colors hover:text-[#d4a762]"
                        >
                          <span>Continue Reading</span>
                          <ArrowRight className="size-3.5" />
                        </Link>
                      </div>
                    </article>
                  </Template7Reveal>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4">
            <Template7BlogSidebar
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

      <Template7Footer data={data.chrome} />
    </div>
  );
}
