"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Template6BlogSidebarData } from "./data";

interface Template6BlogSidebarProps {
  sidebar: Template6BlogSidebarData;
  basePath: string;
  activeCategory?: string | null;
  activeTag?: string | null;
  onSelectCategory?: (category: string | null) => void;
  onSelectTag?: (tag: string | null) => void;
}

export function Template6BlogSidebar({
  sidebar,
  basePath,
  activeCategory = null,
  activeTag = null,
  onSelectCategory,
  onSelectTag,
}: Template6BlogSidebarProps) {
  return (
    <aside className="flex flex-col gap-8">
      {sidebar.categories.length > 0 && (
        <Card className="rounded-[10px] border border-[#e6e6e6] bg-white shadow-none ring-0">
          <CardHeader className="pb-3">
            <CardTitle className="t6-display text-lg font-medium tracking-[0.14em] text-[#222222] uppercase">
              Categories
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col pt-0">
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
                      "flex items-center justify-between border-t border-[#e6e6e6] py-3 text-left text-xs tracking-wider uppercase transition-colors",
                      isSelected
                        ? "font-bold text-[#ec1d25]"
                        : "text-[#222222] hover:text-[#ec1d25]"
                    )}
                  >
                    <span>{cat.name}</span>
                    <span className="tabular-nums text-[#999999]">
                      ({cat.count})
                    </span>
                  </button>
                );
              }
              return (
                <Link
                  key={cat.name}
                  href={`${basePath}/blog`}
                  className="flex items-center justify-between border-t border-[#e6e6e6] py-3 text-xs tracking-wider text-[#222222] uppercase transition-colors hover:text-[#ec1d25]"
                >
                  <span>{cat.name}</span>
                  <span className="tabular-nums text-[#999999]">
                    ({cat.count})
                  </span>
                </Link>
              );
            })}
          </CardContent>
        </Card>
      )}

      {sidebar.recentPosts.length > 0 && (
        <Card className="rounded-[10px] border border-[#e6e6e6] bg-white shadow-none ring-0">
          <CardHeader className="pb-3">
            <CardTitle className="t6-display text-lg font-medium tracking-[0.14em] text-[#222222] uppercase">
              Most Popular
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
                  <div className="size-16 shrink-0 overflow-hidden rounded-[8px] bg-neutral-100">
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
                  <p className="t6-display line-clamp-2 text-xs font-medium tracking-wider text-[#222222] uppercase transition-colors group-hover:text-[#ec1d25]">
                    {post.title}
                  </p>
                  {post.category && (
                    <span className="mt-1 block text-xs text-[#999999]">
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
        <Card className="rounded-[10px] border border-[#e6e6e6] bg-white shadow-none ring-0">
          <CardHeader className="pb-3">
            <CardTitle className="t6-display text-lg font-medium tracking-[0.14em] text-[#222222] uppercase">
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
                        "cursor-pointer rounded-[6px] px-3 py-1 text-xs",
                        isSelected
                          ? "bg-[#ec1d25] text-white"
                          : "border-[#d9d9d9] text-[#666666] hover:border-[#ec1d25] hover:text-[#ec1d25]"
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
                    className="rounded-[6px] border-[#d9d9d9] px-3 py-1 text-xs text-[#666666] hover:border-[#ec1d25] hover:text-[#ec1d25]"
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
