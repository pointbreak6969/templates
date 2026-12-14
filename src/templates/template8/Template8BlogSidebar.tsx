"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Template8BlogSidebarData } from "./data";

interface Template8BlogSidebarProps {
  sidebar: Template8BlogSidebarData;
  basePath: string;
  activeCategory?: string | null;
  activeTag?: string | null;
  onSelectCategory?: (category: string | null) => void;
  onSelectTag?: (tag: string | null) => void;
}

export function Template8BlogSidebar({
  sidebar,
  basePath,
  activeCategory = null,
  activeTag = null,
  onSelectCategory,
  onSelectTag,
}: Template8BlogSidebarProps) {
  return (
    <aside className="flex flex-col gap-8">
      {sidebar.categories.length > 0 && (
        <div className="bg-[#fbf9ff] p-7">
          <h3 className="t8-serif mb-4 border-b border-[#f0e9ff] pb-3 text-xl font-semibold text-[#2c3033]">
            Category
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
                      "flex items-center justify-between border-b border-[#f0e9ff] py-3 text-left text-sm transition-colors last:border-b-0",
                      isSelected
                        ? "font-semibold text-[#d6ad86]"
                        : "text-[#555555] hover:text-[#d6ad86]"
                    )}
                  >
                    <span>{category.name}</span>
                    <span className="text-xs text-[#7f7f7f]">
                      ({category.count})
                    </span>
                  </button>
                );
              }
              return (
                <Link
                  key={category.name}
                  href={`${basePath}/blog`}
                  className="flex items-center justify-between border-b border-[#f0e9ff] py-3 text-sm text-[#555555] transition-colors last:border-b-0 hover:text-[#d6ad86]"
                >
                  <span>{category.name}</span>
                  <span className="text-xs text-[#7f7f7f]">
                    ({category.count})
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {sidebar.recentPosts.length > 0 && (
        <div className="bg-[#fbf9ff] p-7">
          <h3 className="t8-serif mb-5 border-b border-[#f0e9ff] pb-3 text-xl font-semibold text-[#2c3033]">
            Recent Post
          </h3>
          <div className="flex flex-col gap-5">
            {sidebar.recentPosts.map((post) => (
              <Link
                key={post.slug}
                href={`${basePath}/blog/${post.slug}`}
                className="group flex items-center gap-4"
              >
                {post.coverUrl && (
                  <div className="size-16 shrink-0 overflow-hidden bg-[#f6f5f1]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.coverUrl}
                      alt={post.title}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="t8-serif line-clamp-2 text-base font-medium text-[#2c3033] transition-colors group-hover:text-[#d6ad86]">
                    {post.title}
                  </p>
                  {post.publishedAt && (
                    <p className="mt-1 text-xs text-[#7f7f7f]">
                      {new Date(post.publishedAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {sidebar.tags.length > 0 && (
        <div className="bg-[#fbf9ff] p-7">
          <h3 className="t8-serif mb-4 border-b border-[#f0e9ff] pb-3 text-xl font-semibold text-[#2c3033]">
            Tag Clouds
          </h3>
          <div className="flex flex-wrap gap-2">
            {sidebar.tags.map((tag) => {
              const isSelected = activeTag === tag;
              if (onSelectTag) {
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onSelectTag(isSelected ? null : tag)}
                    className={cn(
                      "border px-3 py-1.5 text-xs transition-colors",
                      isSelected
                        ? "border-[#d6ad86] bg-[#d6ad86] text-white"
                        : "border-[#eeeeee] bg-white text-[#555555] hover:border-[#d6ad86] hover:bg-[#d6ad86] hover:text-white"
                    )}
                  >
                    {tag}
                  </button>
                );
              }
              return (
                <Link key={tag} href={`${basePath}/blog`}>
                  <Badge
                    variant="outline"
                    className="rounded-none border-[#eeeeee] bg-white px-3 py-1.5 text-xs font-normal text-[#555555] hover:border-[#d6ad86] hover:bg-[#d6ad86] hover:text-white"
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
