"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Template7BlogSidebarData } from "./data";

interface Template7BlogSidebarProps {
  sidebar: Template7BlogSidebarData;
  basePath: string;
  activeCategory?: string | null;
  activeTag?: string | null;
  onSelectCategory?: (category: string | null) => void;
  onSelectTag?: (tag: string | null) => void;
}

export function Template7BlogSidebar({
  sidebar,
  basePath,
  activeCategory = null,
  activeTag = null,
  onSelectCategory,
  onSelectTag,
}: Template7BlogSidebarProps) {
  return (
    <aside className="flex flex-col gap-8">
      {sidebar.categories.length > 0 && (
        <div className="rounded-lg border border-[#e9e2d6] bg-white p-6">
          <h3 className="t7-script mb-4 text-2xl text-[#050709]">
            Categories
          </h3>
          <div className="flex flex-col">
            {sidebar.categories.map((category) => {
              const isSelected = activeCategory === category.name;
              if (onSelectCategory) {
                return (
                  <button
                    key={category.name}
                    type="button"
                    onClick={() =>
                      onSelectCategory(isSelected ? null : category.name)
                    }
                    className={cn(
                      "flex items-center justify-between border-t border-[#efe7da] py-3 text-left text-sm transition-colors",
                      isSelected
                        ? "font-bold text-[#d4a762]"
                        : "text-[#050709] hover:text-[#d4a762]"
                    )}
                  >
                    <span>{category.name}</span>
                    <span className="text-xs text-[#a2988a]">
                      ({category.count})
                    </span>
                  </button>
                );
              }
              return (
                <Link
                  key={category.name}
                  href={`${basePath}/blog`}
                  className="flex items-center justify-between border-t border-[#efe7da] py-3 text-sm text-[#050709] transition-colors hover:text-[#d4a762]"
                >
                  <span>{category.name}</span>
                  <span className="text-xs text-[#a2988a]">
                    ({category.count})
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {sidebar.recentPosts.length > 0 && (
        <div className="rounded-lg border border-[#e9e2d6] bg-white p-6">
          <h3 className="t7-script mb-4 text-2xl text-[#050709]">
            Most Popular
          </h3>
          <div className="flex flex-col gap-4">
            {sidebar.recentPosts.map((post) => (
              <Link
                key={post.slug}
                href={`${basePath}/blog/${post.slug}`}
                className="group flex items-center gap-3.5"
              >
                {post.coverUrl && (
                  <div className="size-16 shrink-0 overflow-hidden rounded-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.coverUrl}
                      alt={post.title}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-semibold text-[#050709] transition-colors group-hover:text-[#d4a762]">
                    {post.title}
                  </p>
                  {post.category && (
                    <span className="mt-1 block text-xs text-[#a2988a]">
                      {post.category}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {sidebar.tags.length > 0 && (
        <div className="rounded-lg border border-[#e9e2d6] bg-white p-6">
          <h3 className="t7-script mb-4 text-2xl text-[#050709]">Tags</h3>
          <div className="flex flex-wrap gap-2">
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
                        "cursor-pointer rounded px-3 py-1 text-xs",
                        isSelected
                          ? "bg-[#d4a762] text-white"
                          : "border-[#e9e2d6] text-[#7d7468] hover:border-[#d4a762] hover:text-[#d4a762]"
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
                    className="rounded border-[#e9e2d6] px-3 py-1 text-xs text-[#7d7468] hover:border-[#d4a762] hover:text-[#d4a762]"
                  >
                    {tag}
                  </Badge>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
