"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Template9BlogSidebarData } from "./data";

interface Template9BlogSidebarProps {
  sidebar: Template9BlogSidebarData;
  basePath: string;
  activeCategory?: string | null;
  activeTag?: string | null;
  onSelectCategory?: (category: string | null) => void;
  onSelectTag?: (tag: string | null) => void;
}

export function Template9BlogSidebar({
  sidebar,
  basePath,
  activeCategory = null,
  activeTag = null,
  onSelectCategory,
  onSelectTag,
}: Template9BlogSidebarProps) {
  return (
    <aside className="flex flex-col gap-8">
      {sidebar.categories.length > 0 && (
        <div className="border border-[#e6e6e6] bg-[#f5f5f5] p-7">
          <h3 className="t9-serif mb-4 border-b border-dotted border-[#cccccc] pb-3 text-2xl font-normal italic text-black">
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
                      "t9-body flex cursor-pointer items-center justify-between border-b border-dotted border-[#cccccc] py-3 text-left text-sm font-light transition-colors last:border-b-0",
                      isSelected
                        ? "font-normal text-[#fb6e14]"
                        : "text-[#5e493a] hover:text-[#fb6e14]"
                    )}
                  >
                    <span>{category.name}</span>
                    <span className="text-xs text-[#808080]">
                      ({category.count})
                    </span>
                  </button>
                );
              }
              return (
                <Link
                  key={category.name}
                  href={`${basePath}/blog`}
                  className="t9-body flex items-center justify-between border-b border-dotted border-[#cccccc] py-3 text-sm font-light text-[#5e493a] transition-colors last:border-b-0 hover:text-[#fb6e14]"
                >
                  <span>{category.name}</span>
                  <span className="text-xs text-[#808080]">
                    ({category.count})
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {sidebar.recentPosts.length > 0 && (
        <div className="border border-[#e6e6e6] bg-[#f5f5f5] p-7">
          <h3 className="t9-serif mb-5 border-b border-dotted border-[#cccccc] pb-3 text-2xl font-normal italic text-black">
            Recent Posts
          </h3>
          <div className="flex flex-col gap-5">
            {sidebar.recentPosts.map((post) => (
              <Link
                key={post.slug}
                href={`${basePath}/blog/${post.slug}`}
                className="group flex items-center gap-4"
              >
                {post.coverUrl && (
                  <div className="size-16 shrink-0 overflow-hidden rounded bg-[#faebcd]">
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
                  <p className="t9-serif line-clamp-2 text-base font-normal text-black transition-colors group-hover:text-[#fb6e14]">
                    {post.title}
                  </p>
                  {post.publishedAt && (
                    <p className="t9-body mt-1 text-xs font-light text-[#808080]">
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
        <div className="border border-[#e6e6e6] bg-[#f5f5f5] p-7">
          <h3 className="t9-serif mb-4 border-b border-dotted border-[#cccccc] pb-3 text-2xl font-normal italic text-black">
            Tags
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
                      "t9-body cursor-pointer rounded border px-3 py-1.5 text-xs font-light transition-colors",
                      isSelected
                        ? "border-[#fb6e14] bg-[#fb6e14] text-white"
                        : "border-[#e6e6e6] bg-white text-[#5e493a] hover:border-[#fb6e14] hover:bg-[#fb6e14] hover:text-white"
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
                    className="t9-body rounded border-[#e6e6e6] bg-white px-3 py-1.5 text-xs font-light text-[#5e493a] hover:border-[#fb6e14] hover:bg-[#fb6e14] hover:text-white"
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
