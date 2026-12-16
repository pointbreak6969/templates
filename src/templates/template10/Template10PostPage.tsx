import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { UmarellaPostDetail } from "@/shared/umarella-types";
import type {
  Template10BlogPostCard,
  Template10ChromeData,
} from "./data";
import { Template10Footer } from "./Template10Footer";
import { Template10Header } from "./Template10Header";
import { Template10PageBanner } from "./Template10PageBanner";

interface Template10PostPageProps {
  chrome: Template10ChromeData;
  bannerImageUrl: string;
  post: UmarellaPostDetail;
  prevPost: Template10BlogPostCard | null;
  nextPost: Template10BlogPostCard | null;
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

export function Template10PostPage({
  chrome,
  bannerImageUrl,
  post,
  prevPost,
  nextPost,
}: Template10PostPageProps) {
  const cleanHtml = sanitizeRichHtml(post.content);

  return (
    <div
      id="top"
      className="t10-root flex min-h-screen w-full flex-col bg-[#f2efe7]"
    >
      <Template10Header data={chrome} transparent />

      <Template10PageBanner
        eyebrow={post.category ?? "Journal"}
        title={post.title}
        subtitle={`${formatDateLabel(post.publishedAt)} · ${post.author ?? chrome.brandName}`}
        imageUrl={bannerImageUrl}
        homeHref={chrome.homeHref}
        parentCrumb={{ label: "Journal", href: `${chrome.basePath}/blog` }}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-20 sm:px-8 lg:py-24">
        <article>
          {post.coverUrl && (
            <div className="mb-8 overflow-hidden bg-[#e5dfd2]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.coverUrl}
                alt={post.title}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          )}

          <div className="mb-6 flex flex-wrap items-center gap-4 text-[15px] text-[#7a7065]">
            {post.category && (
              <Badge className="rounded-[2px] bg-[#3b332c] px-2.5 py-0.5 text-xs tracking-[0.14em] text-[#f9f7f2] uppercase shadow-none">
                {post.category}
              </Badge>
            )}
            {post.author && (
              <span className="inline-flex items-center gap-1.5">
                <User className="size-4" />
                {post.author}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-4" />
              {formatDateLabel(post.publishedAt)}
            </span>
          </div>

          {post.excerpt && (
            <p className="mb-6 border-l-2 border-[#3b332c] bg-[#eae4d7]/60 px-5 py-4 text-[17px] leading-relaxed font-medium text-[#1e1b18]">
              {post.excerpt}
            </p>
          )}

          <div
            className="space-y-5 text-[17px] leading-[1.85] text-[#4a433b] [&_h2]:mt-8 [&_h2]:text-3xl [&_h2]:text-[#1e1b18] [&_h3]:mt-6 [&_h3]:text-2xl [&_h3]:text-[#1e1b18] [&_li]:ml-5 [&_li]:list-disc"
            dangerouslySetInnerHTML={{ __html: cleanHtml }}
          />

          <Separator className="my-10 bg-[#ddd6c8]" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {prevPost ? (
              <Link
                href={`${chrome.basePath}/blog/${encodeURIComponent(prevPost.slug)}`}
                className="border border-[#ddd6c8] p-4 transition-colors hover:bg-[#eae4d7]/50"
              >
                <span className="inline-flex items-center gap-1 text-[13px] tracking-[0.16em] text-[#7a7065] uppercase">
                  <ArrowLeft className="size-3.5" /> Previous
                </span>
                <p className="t10-serif mt-1.5 text-xl text-[#1e1b18]">
                  {prevPost.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {nextPost && (
              <Link
                href={`${chrome.basePath}/blog/${encodeURIComponent(nextPost.slug)}`}
                className="border border-[#ddd6c8] p-4 text-right transition-colors hover:bg-[#eae4d7]/50"
              >
                <span className="inline-flex items-center gap-1 text-[13px] tracking-[0.16em] text-[#7a7065] uppercase">
                  Next <ArrowRight className="size-3.5" />
                </span>
                <p className="t10-serif mt-1.5 text-xl text-[#1e1b18]">
                  {nextPost.title}
                </p>
              </Link>
            )}
          </div>
        </article>
      </main>

      <Template10Footer data={chrome} />
    </div>
  );
}
