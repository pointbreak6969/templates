import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { UmarellaPostDetail } from "@/shared/umarella-types";
import type {
  Template8BlogPostCard,
  Template8BlogSidebarData,
  Template8ChromeData,
} from "./data";
import { Template8BlogSidebar } from "./Template8BlogSidebar";
import { Template8Footer } from "./Template8Footer";
import { Template8Header } from "./Template8Header";
import { Template8PageBanner } from "./Template8PageBanner";

interface Template8PostPageProps {
  chrome: Template8ChromeData;
  bannerImageUrl: string;
  post: UmarellaPostDetail;
  prevPost: Template8BlogPostCard | null;
  nextPost: Template8BlogPostCard | null;
  sidebar: Template8BlogSidebarData;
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

export function Template8PostPage({
  chrome,
  bannerImageUrl,
  post,
  prevPost,
  nextPost,
  sidebar,
}: Template8PostPageProps) {
  const cleanHtml = sanitizeRichHtml(post.content);

  return (
    <div id="top" className="t8-root flex min-h-screen w-full flex-col bg-white">
      <Template8Header data={chrome} transparent />

      <Template8PageBanner
        eyebrow={post.category ?? "Blog"}
        title={post.title}
        subtitle={`${formatDateLabel(post.publishedAt)} · ${post.author ?? chrome.brandName}`}
        imageUrl={bannerImageUrl}
        homeHref={chrome.homeHref}
        parentCrumb={{ label: "Blog", href: `${chrome.basePath}/blog` }}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-20 sm:px-10 lg:px-12 lg:py-24">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <article className="lg:col-span-8">
            {post.coverUrl && (
              <div className="mb-8 overflow-hidden bg-[#f6f5f1]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverUrl}
                  alt={post.title}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            )}

            <div className="mb-6 flex flex-wrap items-center gap-4 text-xs text-[#7f7f7f]">
              {post.category && (
                <Badge className="rounded-none bg-[#d6ad86] px-3 py-1 text-white uppercase">
                  {post.category}
                </Badge>
              )}
              {post.author && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="size-3.5 text-[#d6ad86]" />
                  {post.author}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5 text-[#d6ad86]" />
                {formatDateLabel(post.publishedAt)}
              </span>
            </div>

            {post.excerpt && (
              <p className="mb-6 border-l-2 border-[#d6ad86] bg-[#f6f5f1] px-5 py-4 text-base leading-relaxed font-medium text-[#2c3033]">
                {post.excerpt}
              </p>
            )}

            <div
              className="space-y-4 text-[15px] leading-[1.9] text-[#555555] [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-[#2c3033] [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-[#2c3033] [&_li]:ml-5 [&_li]:list-disc"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />

            {post.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="rounded-none border-[#f3e6da] px-3 py-1 text-xs font-normal text-[#555555]"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            <Separator className="my-10 bg-[#f3e6da]" />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {prevPost ? (
                <Link
                  href={`${chrome.basePath}/blog/${prevPost.slug}`}
                  className="group border border-[#f3e6da] p-5 transition-colors hover:border-[#d6ad86]"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wider text-[#d6ad86] uppercase">
                    <ArrowLeft className="size-3.5" />
                    Previous Post
                  </span>
                  <p className="t8-serif mt-2 line-clamp-2 text-lg font-medium text-[#2c3033] group-hover:text-[#d6ad86]">
                    {prevPost.title}
                  </p>
                </Link>
              ) : (
                <div />
              )}

              {nextPost && (
                <Link
                  href={`${chrome.basePath}/blog/${nextPost.slug}`}
                  className="group border border-[#f3e6da] p-5 text-right transition-colors hover:border-[#d6ad86]"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wider text-[#d6ad86] uppercase">
                    Next Post
                    <ArrowRight className="size-3.5" />
                  </span>
                  <p className="t8-serif mt-2 line-clamp-2 text-lg font-medium text-[#2c3033] group-hover:text-[#d6ad86]">
                    {nextPost.title}
                  </p>
                </Link>
              )}
            </div>
          </article>

          <div className="lg:col-span-4">
            <Template8BlogSidebar
              sidebar={sidebar}
              basePath={chrome.basePath}
            />
          </div>
        </div>
      </main>

      <Template8Footer data={chrome} />
    </div>
  );
}
