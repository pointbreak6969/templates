import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateInZone, sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { UmarellaPostDetail } from "@/shared/umarella-types";
import {
  TEMPLATE3_BASE_PATH,
  type Template3BlogPostCard,
  type Template3BlogSidebarData,
  type Template3ChromeData,
} from "./data";
import { Template3BlogSidebar } from "./Template3BlogSidebar";
import { Template3Footer } from "./Template3Footer";
import { Template3Header } from "./Template3Header";
import { Template3PageBanner } from "./Template3PageBanner";

interface Template3PostPageProps {
  chrome: Template3ChromeData;
  bannerImageUrl: string;
  post: UmarellaPostDetail;
  prevPost: Template3BlogPostCard | null;
  nextPost: Template3BlogPostCard | null;
  sidebar: Template3BlogSidebarData;
}

export function Template3PostPage({
  chrome,
  bannerImageUrl,
  post,
  prevPost,
  nextPost,
  sidebar,
}: Template3PostPageProps) {
  const cleanContent = sanitizeRichHtml(post.content);

  return (
    <div id="top" className="min-h-screen bg-[#F4EBDD] text-[#183D32]">
      <Template3Header data={chrome} />

      <Template3PageBanner
        eyebrow={post.category ?? "Journal"}
        title={post.title}
        subtitle={post.excerpt}
        imageUrl={bannerImageUrl}
        backHref={`${TEMPLATE3_BASE_PATH}/blog`}
        backLabel="Back to journal"
      />

      <main className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-24 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <article className="flex flex-col gap-8 lg:col-span-8">
            {post.coverUrl && (
              <div className="overflow-hidden rounded-2xl border border-[#183D32]/12 bg-[#EDE2CF]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverUrl}
                  alt={post.title}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 border-b border-[#183D32]/12 pb-5 text-xs text-[#285C46] sm:text-sm">
              {post.category && (
                <Badge
                  variant="secondary"
                  className="rounded-full bg-[#C6A15B]/25 px-3 py-0.5 text-xs font-medium text-[#183D32]"
                >
                  {post.category}
                </Badge>
              )}
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="size-3.5 text-[#C6A15B]" />
                <span>{formatDateInZone(post.publishedAt)}</span>
              </span>
              {post.author && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="size-3.5 text-[#C6A15B]" />
                  <span>By {post.author}</span>
                </span>
              )}
            </div>

            <div
              className="flex flex-col gap-4 text-base leading-relaxed text-[#183D32]/85 [&_a]:text-[#285C46] [&_a]:underline [&_blockquote]:my-2 [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-2 [&_blockquote]:border-[#C6A15B] [&_blockquote]:bg-[#FAF5EC] [&_blockquote]:px-6 [&_blockquote]:py-4 [&_blockquote]:italic [&_blockquote]:text-[#183D32] [&_h2]:mt-4 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:font-medium [&_h2]:text-[#183D32] [&_h3]:mt-2 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:font-medium [&_h3]:text-[#183D32] [&_img]:my-2 [&_img]:rounded-xl [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_strong]:font-semibold [&_strong]:text-[#183D32]"
              dangerouslySetInnerHTML={{ __html: cleanContent }}
            />

            {post.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-[#183D32]/12 pt-6">
                <span className="mr-1 text-xs font-medium tracking-wider text-[#285C46] uppercase">
                  Tags:
                </span>
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`${TEMPLATE3_BASE_PATH}/blog?tag=${encodeURIComponent(tag)}`}
                  >
                    <Badge
                      variant="outline"
                      className="rounded-full border-[#183D32]/15 bg-[#FAF5EC] px-3 py-1 text-xs font-medium capitalize text-[#285C46] transition-colors hover:border-[#C6A15B] hover:text-[#183D32]"
                    >
                      {tag}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}

            {/* Prev / Next post navigation */}
            {(prevPost || nextPost) && (
              <div className="grid grid-cols-1 gap-4 border-t border-[#183D32]/12 pt-8 sm:grid-cols-2">
                <div>
                  {prevPost && (
                    <Link
                      href={`${TEMPLATE3_BASE_PATH}/blog/${prevPost.slug}`}
                      className="group flex items-center gap-4 rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] p-4 transition-colors hover:border-[#C6A15B]"
                    >
                      {prevPost.coverUrl && (
                        <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-[#EDE2CF]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={prevPost.coverUrl}
                            alt={prevPost.title}
                            className="size-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#285C46]">
                          <ArrowLeft className="size-3 text-[#C6A15B]" />
                          Prev Story
                        </span>
                        <p
                          style={{ fontFamily: "var(--font-template3-serif)" }}
                          className="truncate text-lg font-medium text-[#183D32] group-hover:text-[#285C46]"
                        >
                          {prevPost.title}
                        </p>
                      </div>
                    </Link>
                  )}
                </div>

                <div>
                  {nextPost && (
                    <Link
                      href={`${TEMPLATE3_BASE_PATH}/blog/${nextPost.slug}`}
                      className="group flex items-center justify-end gap-4 rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] p-4 text-right transition-colors hover:border-[#C6A15B]"
                    >
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#285C46]">
                          Next Story
                          <ArrowRight className="size-3 text-[#C6A15B]" />
                        </span>
                        <p
                          style={{ fontFamily: "var(--font-template3-serif)" }}
                          className="truncate text-lg font-medium text-[#183D32] group-hover:text-[#285C46]"
                        >
                          {nextPost.title}
                        </p>
                      </div>
                      {nextPost.coverUrl && (
                        <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-[#EDE2CF]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={nextPost.coverUrl}
                            alt={nextPost.title}
                            className="size-full object-cover"
                          />
                        </div>
                      )}
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Author card */}
            <Card className="rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-none ring-0">
              <CardContent className="flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-full border border-[#C6A15B]/50 bg-[#183D32] text-[#C6A15B]">
                  <span
                    style={{ fontFamily: "var(--font-template3-serif)" }}
                    className="text-xl font-medium"
                  >
                    CD
                  </span>
                </div>
                <div>
                  <p className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
                    Written by
                  </p>
                  <h3
                    style={{ fontFamily: "var(--font-template3-serif)" }}
                    className="mt-0.5 text-2xl font-medium text-[#183D32]"
                  >
                    {post.author ?? "The kitchen"} · {chrome.brandName}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#183D32]/78">
                    {chrome.footer.tagline}
                  </p>
                </div>
              </CardContent>
            </Card>
          </article>

          <div className="lg:col-span-4">
            <Template3BlogSidebar sidebar={sidebar} />
          </div>
        </div>
      </main>

      <Template3Footer data={chrome} />
    </div>
  );
}
