import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { UmarellaPostDetail } from "@/shared/umarella-types";
import type {
  Template5BlogPostCard,
  Template5BlogSidebarData,
  Template5ChromeData,
} from "./data";
import { Template5BlogSidebar } from "./Template5BlogSidebar";
import { Template5Footer } from "./Template5Footer";
import { Template5Header } from "./Template5Header";
import { Template5PageBanner } from "./Template5PageBanner";

interface Template5PostPageProps {
  chrome: Template5ChromeData;
  bannerImageUrl: string;
  post: UmarellaPostDetail;
  prevPost: Template5BlogPostCard | null;
  nextPost: Template5BlogPostCard | null;
  sidebar: Template5BlogSidebarData;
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

export function Template5PostPage({
  chrome,
  bannerImageUrl,
  post,
  prevPost,
  nextPost,
  sidebar,
}: Template5PostPageProps) {
  const cleanHtml = sanitizeRichHtml(post.content);

  return (
    <div id="top" className="t5-root flex min-h-screen w-full flex-col bg-white">
      <Template5Header data={chrome} />

      <Template5PageBanner
        eyebrow={post.category ?? "Journal"}
        title={post.title}
        subtitle={`${formatDateLabel(post.publishedAt)} · ${post.author ?? chrome.brandName}`}
        imageUrl={bannerImageUrl}
        homeHref={chrome.homeHref}
        parentCrumb={{ label: "Blog", href: `${chrome.basePath}/blog` }}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-16 sm:px-10 sm:py-20 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <article className="rounded-[8px] border border-neutral-200 bg-white p-6 sm:p-10 lg:col-span-8">
            {post.coverUrl && (
              <div className="mb-8 overflow-hidden rounded-[6px] bg-[#f7f7fd]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverUrl}
                  alt={post.title}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            )}

            <div className="mb-6 flex flex-wrap items-center gap-3 text-xs font-medium text-[#7e7e7e]">
              {post.category && (
                <Badge className="rounded-[4px] bg-[#ff5600] px-2.5 py-0.5 text-white">
                  {post.category}
                </Badge>
              )}
              <span>{formatDateLabel(post.publishedAt)}</span>
              {post.author && (
                <>
                  <span>·</span>
                  <span>By {post.author}</span>
                </>
              )}
            </div>

            {post.excerpt && (
              <p className="mb-6 text-lg leading-relaxed font-medium text-[#212025]">
                {post.excerpt}
              </p>
            )}

            <div
              className="space-y-4 text-[15px] leading-[1.9] text-[#5c5c5c] [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#212025]"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />

            {post.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="rounded-[4px] border-neutral-200 text-xs text-[#5c5c5c]"
                  >
                    #{tag}
                  </Badge>
                ))}
              </div>
            )}

            <Separator className="my-10" />

            <div className="flex flex-col justify-between gap-4 sm:flex-row">
              {prevPost ? (
                <Link
                  href={`${chrome.basePath}/blog/${prevPost.slug}`}
                  className="group flex items-center gap-2 text-sm font-medium text-[#212025] hover:text-[#ff5600]"
                >
                  <ArrowLeft className="size-4 text-[#ff5600]" />
                  <span className="line-clamp-1">{prevPost.title}</span>
                </Link>
              ) : (
                <span />
              )}

              {nextPost && (
                <Link
                  href={`${chrome.basePath}/blog/${nextPost.slug}`}
                  className="group flex items-center gap-2 text-sm font-medium text-[#212025] hover:text-[#ff5600]"
                >
                  <span className="line-clamp-1">{nextPost.title}</span>
                  <ArrowRight className="size-4 text-[#ff5600]" />
                </Link>
              )}
            </div>
          </article>

          <div className="lg:col-span-4">
            <Template5BlogSidebar
              sidebar={sidebar}
              basePath={chrome.basePath}
            />
          </div>
        </div>
      </main>

      <Template5Footer data={chrome} />
    </div>
  );
}
