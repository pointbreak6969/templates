"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Folder, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Template8BlogIndexData } from "./data";
import { Template8BlogSidebar } from "./Template8BlogSidebar";
import { Template8Footer } from "./Template8Footer";
import { Template8Header } from "./Template8Header";
import { Template8PageBanner } from "./Template8PageBanner";

interface Template8BlogPageProps {
  data: Template8BlogIndexData;
}

export function Template8BlogPage({ data }: Template8BlogPageProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    return data.posts.filter((post) => {
      if (activeCategory && post.category !== activeCategory) return false;
      if (activeTag && !post.tags.includes(activeTag)) return false;
      return true;
    });
  }, [activeCategory, activeTag, data.posts]);

  return (
    <div id="top" className="t8-root flex min-h-screen w-full flex-col bg-white">
      <Template8Header data={data.chrome} transparent />

      <Template8PageBanner
        eyebrow="Blog"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="flex-1 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-12 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {(activeCategory || activeTag) && (
                <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border border-[#f3e6da] bg-[#f6f5f1] px-4 py-3 text-xs">
                  <span className="text-[#2c3033]">
                    Filtering by{" "}
                    <strong>{activeCategory || activeTag}</strong>
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setActiveCategory(null);
                      setActiveTag(null);
                    }}
                    className="h-7 text-xs text-[#d6ad86] hover:bg-transparent hover:text-[#2c3033]"
                  >
                    Clear filter
                  </Button>
                </div>
              )}

              {filteredPosts.length === 0 ? (
                <div className="border border-dashed border-[#f3e6da] py-16 text-center text-sm text-[#7f7f7f]">
                  No stories match this filter yet.
                </div>
              ) : (
                <div className="space-y-12">
                  {filteredPosts.map((post) => (
                    <article
                      key={post.slug}
                      className="bg-white shadow-[0_10px_20px_rgba(221,221,221,0.3)]"
                    >
                      {post.coverUrl && (
                        <div className="relative">
                          <Link
                            href={`${data.chrome.basePath}/blog/${post.slug}`}
                            className="t8-zoom-frame block aspect-[16/9] w-full bg-[#f6f5f1]"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={post.coverUrl}
                              alt={post.title}
                              loading="lazy"
                              className="size-full object-cover"
                            />
                          </Link>
                          {post.publishedAt && (
                            <div className="absolute -bottom-4 left-6 bg-[#d6ad86] px-5 py-2.5 text-center text-white shadow-sm sm:left-9">
                              <span className="t8-serif block text-xl leading-none font-bold">
                                {new Date(post.publishedAt).getDate()}
                              </span>
                              <span className="mt-1 block text-xs uppercase">
                                {new Date(post.publishedAt).toLocaleDateString(
                                  "en-GB",
                                  { month: "short" }
                                )}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="px-6 pt-10 pb-8 sm:px-9">
                        <Link
                          href={`${data.chrome.basePath}/blog/${post.slug}`}
                        >
                          <h2 className="t8-serif text-2xl font-semibold text-[#2c3033] transition-colors hover:text-[#d6ad86]">
                            {post.title}
                          </h2>
                        </Link>
                        {post.excerpt && (
                          <p className="mt-3 text-[15px] leading-relaxed text-[#555555]">
                            {post.excerpt}
                          </p>
                        )}
                        <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#7f7f7f]">
                          {post.author && (
                            <span className="inline-flex items-center gap-1.5">
                              <User className="size-3.5 text-[#d6ad86]" />
                              {post.author}
                            </span>
                          )}
                          {post.category && (
                            <span className="inline-flex items-center gap-1.5">
                              <Folder className="size-3.5 text-[#d6ad86]" />
                              {post.category}
                            </span>
                          )}
                          {post.publishedAt && (
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="size-3.5 text-[#d6ad86]" />
                              {new Date(post.publishedAt).toLocaleDateString(
                                "en-GB",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                }
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-4">
              <Template8BlogSidebar
                sidebar={data.sidebar}
                basePath={data.chrome.basePath}
                activeCategory={activeCategory}
                activeTag={activeTag}
                onSelectCategory={setActiveCategory}
                onSelectTag={setActiveTag}
              />
            </div>
          </div>
        </div>
      </main>

      <Template8Footer data={data.chrome} />
    </div>
  );
}
