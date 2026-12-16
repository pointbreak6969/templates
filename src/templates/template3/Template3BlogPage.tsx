"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ChevronLeft, ChevronRight, User, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Template3BlogIndexData } from "./data";
import { Template3BlogSidebar } from "./Template3BlogSidebar";
import { Template3Footer } from "./Template3Footer";
import { Template3Header } from "./Template3Header";
import { Template3PageBanner } from "./Template3PageBanner";

interface Template3BlogPageProps {
  data: Template3BlogIndexData;
}

const POSTS_PER_PAGE = 3;

function formatBadgeParts(
  iso: string | null
): { day: string; month: string } | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const day = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    timeZone: "UTC",
  }).format(date);
  const month = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(date);
  return { day, month };
}

export function Template3BlogPage({ data }: Template3BlogPageProps) {
  const basePath = data.chrome.basePath;
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("q") ?? ""
  );
  const [activeCategory, setActiveCategory] = useState<string | null>(
    () => searchParams.get("category")
  );
  const [activeTag, setActiveTag] = useState<string | null>(
    () => searchParams.get("tag")
  );
  const [currentPage, setCurrentPage] = useState(1);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return data.posts.filter((post) => {
      if (activeCategory && post.category !== activeCategory) return false;
      if (activeTag && !post.tags.includes(activeTag)) return false;
      if (query) {
        const haystack = [
          post.title,
          post.excerpt,
          post.category ?? "",
          ...post.tags,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [data.posts, searchQuery, activeCategory, activeTag]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPosts.length / POSTS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const pagedPosts = filteredPosts.slice(
    (safePage - 1) * POSTS_PER_PAGE,
    safePage * POSTS_PER_PAGE
  );

  const hasActiveFilter = Boolean(
    searchQuery.trim() || activeCategory || activeTag
  );

  const clearFilters = () => {
    setSearchQuery("");
    setActiveCategory(null);
    setActiveTag(null);
    setCurrentPage(1);
  };

  return (
    <div id="top" className="min-h-screen bg-[#F4EBDD] text-[#183D32]">
      <Template3Header data={data.chrome} />

      <Template3PageBanner
        eyebrow={data.banner.eyebrow}
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
      />

      <main className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-24 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-10 lg:col-span-8">
            {hasActiveFilter && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] px-5 py-3.5 text-xs sm:text-sm">
                <div className="flex flex-wrap items-center gap-2 text-[#285C46]">
                  <span>Showing {filteredPosts.length} stories</span>
                  {searchQuery.trim() && (
                    <Badge
                      variant="secondary"
                      className="rounded-full bg-[#E9DEC9] text-[#183D32]"
                    >
                      Search: {searchQuery.trim()}
                    </Badge>
                  )}
                  {activeCategory && (
                    <Badge
                      variant="secondary"
                      className="rounded-full bg-[#E9DEC9] text-[#183D32]"
                    >
                      Category: {activeCategory}
                    </Badge>
                  )}
                  {activeTag && (
                    <Badge
                      variant="secondary"
                      className="rounded-full bg-[#E9DEC9] text-[#183D32]"
                    >
                      Tag: {activeTag}
                    </Badge>
                  )}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-8 rounded-full px-3 text-xs text-[#183D32] hover:bg-[#EDE2CF]"
                >
                  <X className="mr-1 size-3.5" />
                  Clear filters
                </Button>
              </div>
            )}

            {pagedPosts.length === 0 ? (
              <Card className="rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-none ring-0">
                <CardContent className="px-6 py-16 text-center">
                  <p
                    style={{ fontFamily: "var(--font-template3-serif)" }}
                    className="text-3xl font-medium text-[#183D32]"
                  >
                    No stories match that filter
                  </p>
                  <p className="mt-2 text-sm text-[#183D32]/75">
                    Try another keyword or clear your active filters.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={clearFilters}
                    className="mt-6 rounded-full border-[#285C46]/30 text-[#183D32] hover:bg-[#183D32] hover:text-[#F4EBDD]"
                  >
                    View all stories
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="flex flex-col gap-10">
                {pagedPosts.map((post) => {
                  const badge = formatBadgeParts(post.publishedAt);
                  const postHref = `${basePath}/blog/${post.slug}`;

                  return (
                    <article key={post.slug}>
                      <Card className="group overflow-hidden rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-[0_12px_36px_rgba(24,61,50,0.06)] ring-0 transition-shadow duration-300 hover:shadow-[0_20px_48px_rgba(24,61,50,0.1)]">
                        {post.coverUrl && (
                          <div className="relative">
                            <Link
                              href={postHref}
                              className="block overflow-hidden bg-[#EDE2CF]"
                            >

                              <img
                                src={post.coverUrl}
                                alt={post.title}
                                loading="lazy"
                                className="aspect-[16/9] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                              />
                            </Link>

                            {/* Floating date badge */}
                            {badge && (
                              <Link
                                href={postHref}
                                className="absolute -bottom-5 left-6 flex flex-col items-center rounded-xl bg-[#C6A15B] px-5 py-2.5 text-center text-[#183D32] shadow-sm transition-colors hover:bg-[#b58f48] sm:left-8"
                              >
                                <span
                                  style={{
                                    fontFamily: "var(--font-template3-serif)",
                                  }}
                                  className="text-2xl leading-none font-semibold tabular-nums"
                                >
                                  {badge.day}
                                </span>
                                <span className="mt-0.5 text-xs font-medium uppercase">
                                  {badge.month}
                                </span>
                              </Link>
                            )}
                          </div>
                        )}

                        <CardContent className="px-6 pt-10 pb-8 sm:px-8">
                          <Link href={postHref} className="block">
                            <h2
                              style={{
                                fontFamily: "var(--font-template3-serif)",
                              }}
                              className="text-3xl leading-tight font-medium text-[#183D32] transition-colors group-hover:text-[#285C46] sm:text-4xl"
                            >
                              {post.title}
                            </h2>
                          </Link>

                          <p className="mt-3 text-base leading-relaxed text-[#183D32]/78">
                            {post.excerpt}
                          </p>

                          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#183D32]/10 pt-5">
                            <div className="flex flex-wrap items-center gap-3 text-xs text-[#285C46]">
                              {post.category && (
                                <Badge
                                  variant="secondary"
                                  className="rounded-full bg-[#C6A15B]/25 px-3 py-0.5 text-xs font-medium text-[#183D32]"
                                >
                                  {post.category}
                                </Badge>
                              )}
                              {post.author && (
                                <span className="inline-flex items-center gap-1.5">
                                  <User className="size-3.5 text-[#C6A15B]" />
                                  <span>{post.author}</span>
                                </span>
                              )}
                            </div>

                            <Link
                              href={postHref}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#183D32] transition-colors hover:text-[#285C46]"
                            >
                              <span>Read story</span>
                              <ArrowRight className="size-3.5 stroke-[1.75] text-[#C6A15B]" />
                            </Link>
                          </div>
                        </CardContent>
                      </Card>
                    </article>
                  );
                })}
              </div>
            )}

            {totalPages > 1 && (
              <nav
                aria-label="Blog pagination"
                className="flex items-center justify-center gap-2 pt-4"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Previous page"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="rounded-full border-[#183D32]/20 bg-[#FAF5EC] text-[#183D32]"
                >
                  <ChevronLeft className="size-4" />
                </Button>

                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNumber = idx + 1;
                  const active = pageNumber === safePage;
                  return (
                    <Button
                      key={pageNumber}
                      type="button"
                      variant={active ? "default" : "outline"}
                      size="icon"
                      aria-current={active ? "page" : undefined}
                      onClick={() => setCurrentPage(pageNumber)}
                      className={cn(
                        "rounded-full tabular-nums",
                        active
                          ? "border-0 bg-[#183D32] text-[#F4EBDD] hover:bg-[#285C46]"
                          : "border-[#183D32]/20 bg-[#FAF5EC] text-[#183D32]"
                      )}
                    >
                      {pageNumber}
                    </Button>
                  );
                })}

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Next page"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="rounded-full border-[#183D32]/20 bg-[#FAF5EC] text-[#183D32]"
                >
                  <ChevronRight className="size-4" />
                </Button>
              </nav>
            )}
          </div>

          <div className="lg:col-span-4">
            <Template3BlogSidebar
              sidebar={data.sidebar}
              basePath={basePath}
              searchQuery={searchQuery}
              activeCategory={activeCategory}
              activeTag={activeTag}
              onSearchSubmit={(query) => {
                setSearchQuery(query);
                setCurrentPage(1);
              }}
              onCategorySelect={(category) => {
                setActiveCategory(category);
                setCurrentPage(1);
              }}
              onTagSelect={(tag) => {
                setActiveTag(tag);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </main>

      <Template3Footer data={data.chrome} />
    </div>
  );
}
