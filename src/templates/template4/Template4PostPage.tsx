import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { UmarellaPostDetail } from "@/shared/umarella-types";
import {
  TEMPLATE4_BASE_PATH,
  type Template4BlogPostCard,
  type Template4BlogSidebarData,
  type Template4ChromeData,
} from "./data";
import { Template4Footer } from "./Template4Footer";
import { Template4Header } from "./Template4Header";
import { Template4PageBanner } from "./Template4PageBanner";

interface Template4PostPageProps {
  chrome: Template4ChromeData;
  bannerImageUrl: string;
  post: UmarellaPostDetail;
  prevPost: Template4BlogPostCard | null;
  nextPost: Template4BlogPostCard | null;
  sidebar: Template4BlogSidebarData;
}

function formatDateLabel(isoDate: string | null): string {
  if (!isoDate) return "Seasonal";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function Template4PostPage({
  chrome,
  bannerImageUrl,
  post,
  prevPost,
  nextPost,
  sidebar,
}: Template4PostPageProps) {
  const cleanHtml = sanitizeRichHtml(post.content);

  return (
    <div id="top" className="min-h-screen w-full bg-[#fafafa] text-[#666666]">
      <Template4Header data={chrome} />

      <Template4PageBanner
        title={post.title}
        subtitle={`${formatDateLabel(post.publishedAt)} · ${post.author ?? "The kitchen"}`}
        imageUrl={bannerImageUrl}
        homeHref={chrome.homeHref}
        parentCrumb={{ label: "Blog", href: `${TEMPLATE4_BASE_PATH}/blog` }}
      />

      <main className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-24">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <article className="border border-[#e5e5e5] bg-white p-6 sm:p-10 lg:col-span-8">
            {post.coverUrl && (
              <div className="mb-8 aspect-[16/9] overflow-hidden bg-[#eeeeee]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverUrl}
                  alt={post.title}
                  className="size-full object-cover"
                />
              </div>
            )}

            <div className="mb-6 flex flex-wrap items-center gap-3 text-xs font-medium tracking-wider text-black/55 uppercase">
              {post.category && (
                <Badge className="rounded-[2px] bg-[#e52b34] px-2.5 py-0.5 text-[11px] font-semibold text-white uppercase">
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
              <p className="mb-6 text-lg leading-relaxed font-medium text-black/85">
                {post.excerpt}
              </p>
            )}

            <div
              className="space-y-4 text-[15px] leading-[1.9] text-[#666666] [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-black"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />

            {post.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-[2px] border border-[#e5e5e5] bg-[#fafafa] px-2.5 py-1 text-xs font-medium text-black/70 uppercase"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <Separator className="my-8 bg-[#eeeeee]" />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                {prevPost && (
                  <Link
                    href={`${TEMPLATE4_BASE_PATH}/blog/${prevPost.slug}`}
                    className="group inline-flex flex-col gap-1 text-left"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#e52b34] uppercase">
                      <ArrowLeft className="size-3.5" />
                      <span>Previous</span>
                    </span>
                    <span className="text-sm font-semibold text-black group-hover:underline">
                      {prevPost.title}
                    </span>
                  </Link>
                )}
              </div>

              <div className="sm:text-right">
                {nextPost && (
                  <Link
                    href={`${TEMPLATE4_BASE_PATH}/blog/${nextPost.slug}`}
                    className="group inline-flex flex-col gap-1 sm:items-end"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#e52b34] uppercase">
                      <span>Next</span>
                      <ArrowRight className="size-3.5" />
                    </span>
                    <span className="text-sm font-semibold text-black group-hover:underline">
                      {nextPost.title}
                    </span>
                  </Link>
                )}
              </div>
            </div>
          </article>

          <aside className="flex flex-col gap-8 lg:col-span-4">
            {sidebar.recentPosts.length > 0 && (
              <div className="border border-[#e5e5e5] bg-white p-6">
                <h3 className="mb-4 text-base font-bold tracking-wider text-black uppercase">
                  Recent Stories
                </h3>
                <div className="flex flex-col gap-4">
                  {sidebar.recentPosts.map((recent) => (
                    <Link
                      key={recent.slug}
                      href={`${TEMPLATE4_BASE_PATH}/blog/${recent.slug}`}
                      className="group flex items-start gap-3"
                    >
                      <div className="size-16 shrink-0 overflow-hidden bg-[#eeeeee]">
                        {recent.coverUrl && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={recent.coverUrl}
                            alt={recent.title}
                            loading="lazy"
                            className="size-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <p className="text-sm leading-snug font-semibold text-black transition-colors group-hover:text-[#e52b34]">
                          {recent.title}
                        </p>
                        <span className="mt-1 block text-xs text-black/45">
                          {formatDateLabel(recent.publishedAt)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="border border-[#e5e5e5] bg-white p-6">
              <Link
                href={`${TEMPLATE4_BASE_PATH}/blog`}
                className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#e52b34] uppercase hover:underline"
              >
                <ArrowLeft className="size-3.5" />
                <span>Back to all stories</span>
              </Link>
            </div>
          </aside>
        </div>
      </main>

      <Template4Footer data={chrome} />
    </div>
  );
}
