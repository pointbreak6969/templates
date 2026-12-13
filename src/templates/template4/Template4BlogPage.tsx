"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  TEMPLATE4_BASE_PATH,
  type Template4BlogIndexData,
} from "./data";
import { Template4Footer } from "./Template4Footer";
import { Template4Header } from "./Template4Header";
import { Template4PageBanner } from "./Template4PageBanner";

interface Template4BlogPageProps {
  data: Template4BlogIndexData;
}

function formatDateLabel(isoDate: string | null): string {
  if (!isoDate) return "Seasonal";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function Template4BlogPage({ data }: Template4BlogPageProps) {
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
    <div id="top" className="min-h-screen w-full bg-[#fafafa] text-[#666666]">
      <Template4Header data={data.chrome} />

      <Template4PageBanner
        title={data.banner.title}
        subtitle={data.banner.subtitle}
        imageUrl={data.banner.imageUrl}
        homeHref={data.chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-24">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Posts Grid */}
          <div className="lg:col-span-8">
            {(selectedCategory || selectedTag) && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-[#e5e5e5] bg-white px-4 py-3 text-xs">
                <span>
                  Filtering by{" "}
                  <strong className="text-black">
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
                  className="h-7 rounded-[2px] text-xs text-[#e52b34] hover:bg-[#e52b34]/10 hover:text-[#e52b34]"
                >
                  Clear filter
                </Button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              {filteredPosts.map((post) => (
                <article
                  key={post.slug}
                  className="group relative bg-white pb-1.5"
                >
                  <Link
                    href={`${TEMPLATE4_BASE_PATH}/blog/${post.slug}`}
                    className="block h-[230px] overflow-hidden bg-[#eeeeee]"
                  >
                    {post.coverUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={post.coverUrl}
                        alt={post.title}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </Link>

                  <div className="px-6 pt-5 pb-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wider text-black/55 uppercase">
                      <span>{formatDateLabel(post.publishedAt)}</span>
                      <span>·</span>
                      <span>{post.author}</span>
                    </div>

                    <h2 className="mt-2.5 text-xl leading-snug font-semibold text-black">
                      <Link
                        href={`${TEMPLATE4_BASE_PATH}/blog/${post.slug}`}
                        className="transition-colors hover:text-[#e52b34]"
                      >
                        {post.title}
                      </Link>
                    </h2>

                    <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#666666]">
                      {post.excerpt}
                    </p>

                    <div className="mt-5 flex items-center justify-between">
                      <Button
                        asChild
                        size="sm"
                        className="h-9 rounded-[2px] border border-[#e52b34] bg-[#e52b34] px-4 text-xs font-medium text-white shadow-none hover:bg-transparent hover:text-[#e52b34]"
                      >
                        <Link href={`${TEMPLATE4_BASE_PATH}/blog/${post.slug}`}>
                          Read more
                        </Link>
                      </Button>
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/5 px-2.5 py-1 text-xs text-black/45">
                        <MessageSquare className="size-3" />
                        <span>{post.category ?? "Journal"}</span>
                      </span>
                    </div>
                  </div>

                  <div
                    aria-hidden="true"
                    className="mx-5 h-2 rounded-[2px] bg-[#f0f0f0] transition-all duration-300 group-hover:h-3 group-hover:bg-[#e52b34]"
                  />
                </article>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="flex flex-col gap-8 lg:col-span-4">
            {data.sidebar.categories.length > 0 && (
              <div className="border border-[#e5e5e5] bg-white p-6">
                <h3 className="mb-4 text-base font-bold tracking-wider text-black uppercase">
                  Categories
                </h3>
                <ul className="divide-y divide-[#eeeeee]">
                  {data.sidebar.categories.map((cat) => (
                    <li key={cat.name}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTag(null);
                          setSelectedCategory((prev) =>
                            prev === cat.name ? null : cat.name
                          );
                        }}
                        className={cn(
                          "flex w-full items-center justify-between py-2.5 text-sm transition-colors hover:text-[#e52b34]",
                          selectedCategory === cat.name
                            ? "font-semibold text-[#e52b34]"
                            : "text-[#666666]"
                        )}
                      >
                        <span>{cat.name}</span>
                        <span className="text-xs text-black/45 tabular-nums">
                          ({cat.count})
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {data.sidebar.recentPosts.length > 0 && (
              <div className="border border-[#e5e5e5] bg-white p-6">
                <h3 className="mb-4 text-base font-bold tracking-wider text-black uppercase">
                  Recent Stories
                </h3>
                <div className="flex flex-col gap-4">
                  {data.sidebar.recentPosts.map((recent) => (
                    <Link
                      key={recent.slug}
                      href={`${TEMPLATE4_BASE_PATH}/blog/${recent.slug}`}
                      className="group flex items-start gap-3"
                    >
                      <div className="size-16 shrink-0 overflow-hidden bg-[#eeeeee]">
                        {recent.coverUrl && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={recent.coverUrl}
                            alt={recent.title}
                            loading="lazy"
                            className="size-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <p className="text-sm leading-snug font-semibold text-black transition-colors group-hover:text-[#e52b34]">
                          {recent.title}
                        </p>
                        <span className="mt-1 block text-xs text-black/45">
                          {formatDateLabel(recent.publishedAt)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {data.sidebar.tags.length > 0 && (
              <div className="border border-[#e5e5e5] bg-white p-6">
                <h3 className="mb-4 text-base font-bold tracking-wider text-black uppercase">
                  Tag Cloud
                </h3>
                <div className="flex flex-wrap gap-2">
                  {data.sidebar.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(null);
                        setSelectedTag((prev) => (prev === tag ? null : tag));
                      }}
                      className={cn(
                        "rounded-[2px] border px-2.5 py-1 text-xs font-medium uppercase transition-colors",
                        selectedTag === tag
                          ? "border-[#e52b34] bg-[#e52b34] text-white"
                          : "border-[#e5e5e5] bg-[#fafafa] text-black/70 hover:border-[#e52b34] hover:text-[#e52b34]"
                      )}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>

      <Template4Footer data={data.chrome} />
    </div>
  );
}
