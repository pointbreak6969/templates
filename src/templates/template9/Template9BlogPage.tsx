"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Folder, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Template9BlogIndexData } from "./data";
import { Template9BlogSidebar } from "./Template9BlogSidebar";
import { Template9Footer } from "./Template9Footer";
import { Template9Header } from "./Template9Header";
import { Template9PageBanner } from "./Template9PageBanner";

interface Template9BlogPageProps {
  data: Template9BlogIndexData;
}

export function Template9BlogPage({ data }: Template9BlogPageProps) {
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
    <div id="top" className="t9-root flex min-h-screen w-full flex-col bg-white">
      <Template9Header data={data.chrome} />

      <Template9PageBanner
        eyebrow="Blog"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="flex-1 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-10 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {(activeCategory || activeTag) && (
                <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border border-[#e6e6e6] bg-[#faebcd]/50 px-4 py-3 text-xs">
                  <span className="t9-body text-black">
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
                    className="h-7 text-xs text-[#fb6e14] hover:bg-transparent hover:text-black"
                  >
                    Clear filter
                  </Button>
                </div>
              )}

              {filteredPosts.length === 0 ? (
                <div className="border-2 border-dashed border-[#e6e6e6] py-16 text-center text-sm text-[#5e493a]">
                  No stories match this filter yet.
                </div>
              ) : (
                <div className="space-y-12">
                  {filteredPosts.map((post) => (
                    <article
                      key={post.slug}
                      className="border border-[#e6e6e6] bg-white"
                    >
                      {post.coverUrl && (
                        <div className="relative">
                          <Link
                            href={`${data.chrome.basePath}/blog/${post.slug}`}
                            className="block aspect-[16/9] w-full overflow-hidden bg-[#f5f5f5]"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={post.coverUrl}
                              alt={post.title}
                              loading="lazy"
                              className="size-full object-cover transition-transform duration-500 hover:scale-105"
                            />
                          </Link>
                          {post.publishedAt && (
                            <div className="absolute -bottom-4 left-6 rounded bg-[#fb6e14] px-5 py-2.5 text-center text-white shadow-sm sm:left-9">
                              <span className="t9-serif block text-xl leading-none font-bold">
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
                          <h2 className="t9-serif text-2xl font-normal italic text-black transition-colors hover:text-[#fb6e14] sm:text-3xl">
                            {post.title}
                          </h2>
                        </Link>
                        {post.excerpt && (
                          <p className="t9-body mt-3 text-[15px] leading-relaxed font-light text-[#5e493a]">
                            {post.excerpt}
                          </p>
                        )}
                        <div className="t9-body mt-5 flex flex-wrap items-center gap-4 text-xs font-light text-[#808080]">
                          {post.author && (
                            <span className="inline-flex items-center gap-1.5">
                              <User className="size-3.5 text-[#fb6e14]" />
                              {post.author}
                            </span>
                          )}
                          {post.category && (
                            <span className="inline-flex items-center gap-1.5">
                              <Folder className="size-3.5 text-[#fb6e14]" />
                              {post.category}
                            </span>
                          )}
                          {post.publishedAt && (
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="size-3.5 text-[#fb6e14]" />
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
              <Template9BlogSidebar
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

      <Template9Footer data={data.chrome} />
    </div>
  );
}
