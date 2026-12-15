"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Calendar, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Template10BlogIndexData } from "./data";
import { Template10BlogSidebar } from "./Template10BlogSidebar";
import { Template10Footer } from "./Template10Footer";
import { Template10Header } from "./Template10Header";
import { Template10PageBanner } from "./Template10PageBanner";

interface Template10BlogPageProps {
  data: Template10BlogIndexData;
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

export function Template10BlogPage({ data }: Template10BlogPageProps) {
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category");
  const activeTag = searchParams.get("tag");

  const filteredPosts = data.posts.filter((post) => {
    if (activeCategory && post.category !== activeCategory) return false;
    if (activeTag && !post.tags.includes(activeTag)) return false;
    return true;
  });

  return (
    <div
      id="top"
      className="t10-root flex min-h-screen w-full flex-col bg-[#f2efe7]"
    >
      <Template10Header data={data.chrome} transparent />

      <Template10PageBanner
        eyebrow="Journal"
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-20 sm:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            {filteredPosts.length === 0 ? (
              <div className="border border-[#ddd6c8] bg-[#eae4d7]/40 p-12 text-center">
                <p className="t10-serif text-2xl text-[#1e1b18]">
                  No stories match this filter.
                </p>
                <Button
                  asChild
                  className="t10-btn-espresso mt-5 h-9 px-5 shadow-none"
                >
                  <Link href={`${data.chrome.basePath}/blog`}>
                    View All Stories
                  </Link>
                </Button>
              </div>
            ) : (
              filteredPosts.map((post) => (
                <Card
                  key={post.slug}
                  className="overflow-hidden rounded-none border-[#ddd6c8] bg-[#f2efe7] p-0 shadow-none"
                >
                  {post.coverUrl && (
                    <Link
                      href={`${data.chrome.basePath}/blog/${encodeURIComponent(post.slug)}`}
                      className="block aspect-[16/9] w-full overflow-hidden bg-[#e5dfd2]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={post.coverUrl}
                        alt={post.title}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                      />
                    </Link>
                  )}
                  <CardContent className="p-7 sm:p-9">
                    <div className="flex flex-wrap items-center gap-4 text-sm text-[#7a7065]">
                      {post.category && (
                        <Badge className="rounded-[2px] bg-[#3b332c] px-2.5 py-0.5 text-[11px] tracking-[0.14em] text-[#f9f7f2] uppercase shadow-none">
                          {post.category}
                        </Badge>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="size-4" />
                        {formatDateLabel(post.publishedAt)}
                      </span>
                      {post.author && (
                        <span className="inline-flex items-center gap-1.5">
                          <User className="size-4" />
                          {post.author}
                        </span>
                      )}
                    </div>

                    <h2 className="t10-serif mt-4 text-3xl font-normal text-[#1e1b18] sm:text-4xl">
                      <Link
                        href={`${data.chrome.basePath}/blog/${encodeURIComponent(post.slug)}`}
                        className="hover:underline"
                      >
                        {post.title}
                      </Link>
                    </h2>

                    {post.excerpt && (
                      <p className="mt-3 text-[15px] leading-[1.8] text-[#4a433b]">
                        {post.excerpt}
                      </p>
                    )}

                    <Button
                      asChild
                      className="t10-btn-espresso mt-6 h-10 px-6 shadow-none"
                    >
                      <Link
                        href={`${data.chrome.basePath}/blog/${encodeURIComponent(post.slug)}`}
                      >
                        Read Note
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <div className="lg:col-span-4">
            <Template10BlogSidebar
              basePath={data.chrome.basePath}
              sidebar={data.sidebar}
              activeCategory={activeCategory}
              activeTag={activeTag}
            />
          </div>
        </div>
      </main>

      <Template10Footer data={data.chrome} />
    </div>
  );
}
