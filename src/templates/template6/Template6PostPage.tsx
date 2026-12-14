import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { UmarellaPostDetail } from "@/shared/umarella-types";
import type {
  Template6BlogPostCard,
  Template6BlogSidebarData,
  Template6ChromeData,
} from "./data";
import { Template6BlogSidebar } from "./Template6BlogSidebar";
import { Template6Footer } from "./Template6Footer";
import { Template6Header } from "./Template6Header";
import { Template6PageBanner } from "./Template6PageBanner";

interface Template6PostPageProps {
  chrome: Template6ChromeData;
  bannerImageUrl: string;
  post: UmarellaPostDetail;
  prevPost: Template6BlogPostCard | null;
  nextPost: Template6BlogPostCard | null;
  sidebar: Template6BlogSidebarData;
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

export function Template6PostPage({
  chrome,
  bannerImageUrl,
  post,
  prevPost,
  nextPost,
  sidebar,
}: Template6PostPageProps) {
  const cleanHtml = sanitizeRichHtml(post.content);

  return (
    <div id="top" className="t6-root flex min-h-screen w-full flex-col bg-white">
      <Template6Header data={chrome} />

      <Template6PageBanner
        scriptEyebrow={post.category ?? "Journal"}
        title={post.title}
        subtitle={`${formatDateLabel(post.publishedAt)} · ${post.author ?? chrome.brandName}`}
        imageUrl={bannerImageUrl}
        homeHref={chrome.homeHref}
        parentCrumb={{ label: "Blog", href: `${chrome.basePath}/blog` }}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-20 sm:px-10 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <article className="lg:col-span-8">
            {post.coverUrl && (
              <div className="mb-8 overflow-hidden rounded-[10px] bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverUrl}
                  alt={post.title}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            )}

            <div className="mb-6 flex flex-wrap items-center gap-3 text-xs text-[#808080]">
              {post.category && (
                <Badge className="rounded-[6px] bg-[#ec1d25] px-2.5 py-0.5 text-white">
                  {post.category}
                </Badge>
              )}
              <span>{formatDateLabel(post.publishedAt)}</span>
              {post.author && (
                <>
                  <span>|</span>
                  <span>By {post.author}</span>
                </>
              )}
            </div>

            {post.excerpt && (
              <p className="mb-6 text-lg leading-relaxed font-medium text-[#222222]">
                {post.excerpt}
              </p>
            )}

            <div
              className="space-y-4 text-[15px] leading-[1.85] text-[#666666] [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-wider [&_h2]:text-[#222222] [&_h2]:uppercase"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />

            {post.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="rounded-[6px] border-[#d9d9d9] text-xs text-[#666666]"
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
                  className="flex items-center gap-2 text-xs tracking-wider text-[#222222] uppercase hover:text-[#ec1d25]"
                >
                  <ArrowLeft className="size-3.5 text-[#ec1d25]" />
                  <span className="line-clamp-1">{prevPost.title}</span>
                </Link>
              ) : (
                <span />
              )}

              {nextPost && (
                <Link
                  href={`${chrome.basePath}/blog/${nextPost.slug}`}
                  className="flex items-center gap-2 text-xs tracking-wider text-[#222222] uppercase hover:text-[#ec1d25]"
                >
                  <span className="line-clamp-1">{nextPost.title}</span>
                  <ArrowRight className="size-3.5 text-[#ec1d25]" />
                </Link>
              )}
            </div>
          </article>

          <div className="lg:col-span-4">
            <Template6BlogSidebar
              sidebar={sidebar}
              basePath={chrome.basePath}
            />
          </div>
        </div>
      </main>

      <Template6Footer data={chrome} />
    </div>
  );
}
