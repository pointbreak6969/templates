import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Template10BlogSidebarData } from "./data";

interface Template10BlogSidebarProps {
  basePath: string;
  sidebar: Template10BlogSidebarData;
  activeCategory?: string | null;
  activeTag?: string | null;
}

export function Template10BlogSidebar({
  basePath,
  sidebar,
  activeCategory,
  activeTag,
}: Template10BlogSidebarProps) {
  const blogHref = `${basePath}/blog`;

  return (
    <aside className="space-y-8">
      {sidebar.categories.length > 0 && (
        <Card className="rounded-none border-[#ddd6c8] bg-[#eae4d7]/40 p-6 shadow-none">
          <h3 className="t10-eyebrow text-[#1e1b18]">Categories</h3>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            <li>
              <Link
                href={blogHref}
                className={
                  !activeCategory && !activeTag
                    ? "font-semibold text-[#1e1b18] underline underline-offset-4"
                    : "text-[#4a433b] hover:text-[#1e1b18]"
                }
              >
                All Stories
              </Link>
            </li>
            {sidebar.categories.map((cat) => (
              <li
                key={cat.name}
                className="flex items-center justify-between gap-2"
              >
                <Link
                  href={`${blogHref}?category=${encodeURIComponent(cat.name)}`}
                  className={
                    activeCategory === cat.name
                      ? "font-semibold text-[#1e1b18] underline underline-offset-4"
                      : "text-[#4a433b] hover:text-[#1e1b18]"
                  }
                >
                  {cat.name}
                </Link>
                <span className="text-[#7a7065] tabular-nums">{cat.count}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {sidebar.recentPosts.length > 0 && (
        <Card className="rounded-none border-[#ddd6c8] bg-[#eae4d7]/40 p-6 shadow-none">
          <h3 className="t10-eyebrow text-[#1e1b18]">Recent Notes</h3>
          <CardContent className="mt-4 space-y-4 p-0">
            {sidebar.recentPosts.map((post) => (
              <Link
                key={post.slug}
                href={`${blogHref}/${encodeURIComponent(post.slug)}`}
                className="group flex items-start gap-3"
              >
                {post.coverUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={post.coverUrl}
                    alt={post.title}
                    loading="lazy"
                    className="size-14 shrink-0 bg-[#e5dfd2] object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p className="t10-serif line-clamp-2 text-lg leading-snug text-[#1e1b18] group-hover:underline">
                    {post.title}
                  </p>
                  {post.category && (
                    <p className="mt-1 text-[13px] tracking-[0.14em] text-[#7a7065] uppercase">
                      {post.category}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      )}

      {sidebar.tags.length > 0 && (
        <Card className="rounded-none border-[#ddd6c8] bg-[#eae4d7]/40 p-6 shadow-none">
          <h3 className="t10-eyebrow text-[#1e1b18]">Tags</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {sidebar.tags.map((tag) => (
              <Link
                key={tag}
                href={`${blogHref}?tag=${encodeURIComponent(tag)}`}
              >
                <Badge
                  variant="outline"
                  className={
                    activeTag === tag
                      ? "rounded-[2px] border-[#3b332c] bg-[#3b332c] text-[13px] tracking-[0.12em] text-[#f9f7f2] uppercase"
                      : "rounded-[2px] border-[#ddd6c8] text-[13px] tracking-[0.12em] text-[#4a433b] uppercase hover:border-[#3b332c]"
                  }
                >
                  {tag}
                </Badge>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </aside>
  );
}
