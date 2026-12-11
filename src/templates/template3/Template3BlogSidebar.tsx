"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatDateInZone } from "@/shared/umarella-helpers";
import {
  TEMPLATE3_BASE_PATH,
  type Template3BlogSidebarData,
} from "./data";

interface Template3BlogSidebarProps {
  sidebar: Template3BlogSidebarData;
  searchQuery?: string;
  activeCategory?: string | null;
  activeTag?: string | null;
  onSearchSubmit?: (query: string) => void;
  onCategorySelect?: (category: string | null) => void;
  onTagSelect?: (tag: string | null) => void;
}

export function Template3BlogSidebar({
  sidebar,
  searchQuery = "",
  activeCategory = null,
  activeTag = null,
  onSearchSubmit,
  onCategorySelect,
  onTagSelect,
}: Template3BlogSidebarProps) {
  const router = useRouter();
  const [draftQuery, setDraftQuery] = useState(searchQuery);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draftQuery.trim();
    if (onSearchSubmit) {
      onSearchSubmit(trimmed);
      return;
    }
    const params = new URLSearchParams();
    if (trimmed) params.set("q", trimmed);
    const qs = params.toString();
    router.push(
      qs ? `${TEMPLATE3_BASE_PATH}/blog?${qs}` : `${TEMPLATE3_BASE_PATH}/blog`
    );
  };

  return (
    <aside aria-label="Journal sidebar" className="flex flex-col gap-6">
      {/* Search Widget */}
      <Card className="rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-none ring-0">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="relative">
              <Input
                type="search"
                value={draftQuery}
                onChange={(event) => {
                  setDraftQuery(event.target.value);
                  if (onSearchSubmit && event.target.value === "") {
                    onSearchSubmit("");
                  }
                }}
                placeholder="Search stories..."
                aria-label="Search stories"
                className="h-11 rounded-full border-[#183D32]/15 bg-[#F4EBDD] pr-11 pl-4 text-sm text-[#183D32] placeholder:text-[#183D32]/45"
              />
              <Search className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-[#285C46]" />
            </div>
            <Button
              type="submit"
              className="h-10 w-full rounded-full border-0 bg-[#183D32] text-sm font-medium text-[#F4EBDD] shadow-none hover:bg-[#285C46]"
            >
              Search
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Categories Widget */}
      <Card className="rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-none ring-0">
        <CardContent className="p-6">
          <h3
            style={{ fontFamily: "var(--font-template3-serif)" }}
            className="border-b border-[#183D32]/10 pb-3 text-2xl font-medium text-[#183D32]"
          >
            Categories
          </h3>
          <ul className="mt-3 divide-y divide-[#183D32]/10 text-sm">
            {sidebar.categories.map((cat) => {
              const isSelected = activeCategory === cat.name;
              const content = (
                <>
                  <span>{cat.name}</span>
                  <span className="tabular-nums text-[#285C46]">
                    ({cat.count})
                  </span>
                </>
              );

              return (
                <li key={cat.name}>
                  {onCategorySelect ? (
                    <button
                      type="button"
                      onClick={() =>
                        onCategorySelect(isSelected ? null : cat.name)
                      }
                      className={cn(
                        "flex w-full items-center justify-between py-3 text-left transition-colors hover:text-[#183D32]",
                        isSelected
                          ? "font-semibold text-[#183D32]"
                          : "text-[#183D32]/75"
                      )}
                    >
                      {content}
                    </button>
                  ) : (
                    <Link
                      href={`${TEMPLATE3_BASE_PATH}/blog?category=${encodeURIComponent(cat.name)}`}
                      className="flex w-full items-center justify-between py-3 text-[#183D32]/75 transition-colors hover:text-[#183D32]"
                    >
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      {/* Recent Posts Widget */}
      <Card className="rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-none ring-0">
        <CardContent className="p-6">
          <h3
            style={{ fontFamily: "var(--font-template3-serif)" }}
            className="border-b border-[#183D32]/10 pb-3 text-2xl font-medium text-[#183D32]"
          >
            Recent Stories
          </h3>
          <div className="mt-4 flex flex-col gap-4">
            {sidebar.recentPosts.map((recent) => (
              <Link
                key={recent.slug}
                href={`${TEMPLATE3_BASE_PATH}/blog/${recent.slug}`}
                className="group flex items-center gap-3.5"
              >
                {recent.coverUrl && (
                  <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-[#183D32]/12 bg-[#EDE2CF]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={recent.coverUrl}
                      alt={recent.title}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <h4
                    style={{ fontFamily: "var(--font-template3-serif)" }}
                    className="truncate text-lg leading-snug font-medium text-[#183D32] transition-colors group-hover:text-[#285C46]"
                  >
                    {recent.title}
                  </h4>
                  <p className="mt-0.5 text-xs tabular-nums text-[#285C46]">
                    {formatDateInZone(recent.publishedAt)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tag Cloud Widget */}
      {sidebar.tags.length > 0 && (
        <Card className="rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-none ring-0">
          <CardContent className="p-6">
            <h3
              style={{ fontFamily: "var(--font-template3-serif)" }}
              className="border-b border-[#183D32]/10 pb-3 text-2xl font-medium text-[#183D32]"
            >
              Tags
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {sidebar.tags.map((tag) => {
                const isSelected = activeTag === tag;
                if (onTagSelect) {
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onTagSelect(isSelected ? null : tag)}
                      className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B]"
                    >
                      <Badge
                        variant={isSelected ? "default" : "outline"}
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors",
                          isSelected
                            ? "border-0 bg-[#C6A15B] text-[#183D32] hover:bg-[#b58f48]"
                            : "border-[#183D32]/15 bg-[#F4EBDD] text-[#285C46] hover:border-[#C6A15B] hover:text-[#183D32]"
                        )}
                      >
                        {tag}
                      </Badge>
                    </button>
                  );
                }

                return (
                  <Link
                    key={tag}
                    href={`${TEMPLATE3_BASE_PATH}/blog?tag=${encodeURIComponent(tag)}`}
                  >
                    <Badge
                      variant="outline"
                      className="rounded-full border-[#183D32]/15 bg-[#F4EBDD] px-3 py-1 text-xs font-medium capitalize text-[#285C46] transition-colors hover:border-[#C6A15B] hover:text-[#183D32]"
                    >
                      {tag}
                    </Badge>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </aside>
  );
}
