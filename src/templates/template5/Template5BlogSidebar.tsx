"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Template5BlogSidebarData } from "./data";

interface Template5BlogSidebarProps {
  sidebar: Template5BlogSidebarData;
  basePath: string;
  activeCategory?: string | null;
  activeTag?: string | null;
  onSelectCategory?: (category: string | null) => void;
  onSelectTag?: (tag: string | null) => void;
}

export function Template5BlogSidebar({
  sidebar,
  basePath,
  activeCategory = null,
  activeTag = null,
  onSelectCategory,
  onSelectTag,
}: Template5BlogSidebarProps) {
  return (
    <aside className="flex flex-col gap-8">
      {sidebar.categories.length > 0 && (
        <Card className="rounded-[8px] border border-neutral-200 bg-[#fbf9ff] shadow-none ring-0">
          <CardHeader className="pb-3">
            <CardTitle className="t5-heading text-xl font-bold text-[#212025]">
              Categories
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 pt-0">
            {sidebar.categories.map((cat) => {
              const isSelected = activeCategory === cat.name;
              if (onSelectCategory) {
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() =>
                      onSelectCategory(isSelected ? null : cat.name)
                    }
                    className={cn(
                      "flex items-center justify-between border-b border-neutral-200/80 py-2.5 text-left text-sm transition-colors last:border-b-0",
                      isSelected
                        ? "font-semibold text-[#ff5600]"
                        : "text-[#5c5c5c] hover:text-[#ff5600]"
                    )}
                  >
                    <span>{cat.name}</span>
                    <span className="tabular-nums text-xs text-[#7e7e7e]">
                      ({cat.count})
                    </span>
                  </button>
                );
              }

              return (
                <Link
                  key={cat.name}
                  href={`${basePath}/blog`}
                  className="flex items-center justify-between border-b border-neutral-200/80 py-2.5 text-sm text-[#5c5c5c] transition-colors last:border-b-0 hover:text-[#ff5600]"
                >
                  <span>{cat.name}</span>
                  <span className="tabular-nums text-xs text-[#7e7e7e]">
                    ({cat.count})
                  </span>
                </Link>
              );
            })}
          </CardContent>
        </Card>
      )}

      {sidebar.recentPosts.length > 0 && (
        <Card className="rounded-[8px] border border-neutral-200 bg-[#fbf9ff] shadow-none ring-0">
          <CardHeader className="pb-3">
            <CardTitle className="t5-heading text-xl font-bold text-[#212025]">
              Recent Posts
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 pt-0">
            {sidebar.recentPosts.map((post) => (
              <Link
                key={post.slug}
                href={`${basePath}/blog/${post.slug}`}
                className="group flex items-center gap-3.5"
              >
                {post.coverUrl && (
                  <div className="size-16 shrink-0 overflow-hidden rounded-[4px] bg-neutral-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.coverUrl}
                      alt={post.title}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="t5-heading line-clamp-2 text-sm font-semibold text-[#212025] transition-colors group-hover:text-[#ff5600]">
                    {post.title}
                  </p>
                  {post.category && (
                    <span className="mt-1 block text-xs text-[#7e7e7e]">
                      {post.category}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      )}

      {sidebar.tags.length > 0 && (
        <Card className="rounded-[8px] border border-neutral-200 bg-[#fbf9ff] shadow-none ring-0">
          <CardHeader className="pb-3">
            <CardTitle className="t5-heading text-xl font-bold text-[#212025]">
              Tags
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 pt-0">
            {sidebar.tags.map((tag) => {
              const isSelected = activeTag === tag;
              if (onSelectTag) {
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onSelectTag(isSelected ? null : tag)}
                  >
                    <Badge
                      variant={isSelected ? "default" : "outline"}
                      className={cn(
                        "cursor-pointer rounded-[4px] px-3 py-1 text-xs",
                        isSelected
                          ? "bg-[#ff5600] text-white"
                          : "border-neutral-200 bg-white text-[#5c5c5c] hover:border-[#ff5600] hover:text-[#ff5600]"
                      )}
                    >
                      {tag}
                    </Badge>
                  </button>
                );
              }
              return (
                <Link key={tag} href={`${basePath}/blog`}>
                  <Badge
                    variant="outline"
                    className="rounded-[4px] border-neutral-200 bg-white px-3 py-1 text-xs text-[#5c5c5c] hover:border-[#ff5600] hover:text-[#ff5600]"
                  >
                    {tag}
                  </Badge>
                </Link>
              );
            })}
          </CardContent>
        </Card>
      )}
    </aside>
  );
}
