import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateInZone, sanitizeRichHtml } from "@/shared/umarella-helpers";
import type {
  UmarellaPostDetail,
  UmarellaPostSummary,
} from "@/shared/umarella-types";
import { joinBase } from "@/shared/site-context";
import type { Template1ChromeData } from "./data";
import { Template1Footer } from "./Template1Footer";
import { Template1Header } from "./Template1Header";

export function Template1BlogPage({
  chrome,
  posts,
}: {
  chrome: Template1ChromeData;
  posts: UmarellaPostSummary[];
}) {
  return (
    <div id="top" className="min-h-screen bg-white text-neutral-900">
      <Template1Header data={chrome} />

      <main className="mx-auto w-full max-w-7xl px-6 pb-24 sm:px-10 sm:pb-32 lg:px-12">
        <section
          aria-label="Journal overview"
          className="flex w-full flex-col items-center py-16 text-center sm:py-20"
        >
          <span className="text-xs font-medium text-neutral-500 sm:text-sm">
            {chrome.brandName}
          </span>
          <h1
            style={{ fontFamily: "var(--font-template1-serif)" }}
            className="mt-3 text-6xl leading-[0.98] font-medium tracking-[-0.02em] text-neutral-900 sm:text-8xl lg:text-9xl"
          >
            Journal
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
            Stories from our kitchen, seasonal menus, suppliers, and evenings at
            the grill.
          </p>
        </section>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={joinBase(chrome.basePath, `/blog/${post.slug}`)}
              className="group flex"
            >
              <Card className="flex w-full flex-col overflow-hidden rounded-2xl border border-neutral-900/8 bg-white pt-0 shadow-none ring-0 transition-colors duration-150 group-hover:border-neutral-900/20">
                {post.coverUrl && (
                  <div className="overflow-hidden bg-neutral-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.coverUrl}
                      alt={post.title}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                )}
                <CardContent className="flex flex-1 flex-col gap-3 p-6">
                  <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
                    {post.category && (
                      <Badge variant="secondary" className="text-xs font-medium">
                        {post.category}
                      </Badge>
                    )}
                    <span className="tabular-nums">
                      {formatDateInZone(post.publishedAt)}
                    </span>
                  </div>

                  <h2
                    style={{ fontFamily: "var(--font-template1-serif)" }}
                    className="text-3xl leading-tight font-medium text-neutral-900 transition-colors duration-150 group-hover:text-[#3f5973]"
                  >
                    {post.title}
                  </h2>

                  <p className="text-sm leading-relaxed text-neutral-600">
                    {post.excerpt}
                  </p>

                  <span className="mt-auto inline-flex items-center gap-2 pt-2 text-sm font-medium text-[#3f5973]">
                    <span>Read story</span>
                    <ArrowRight className="size-4 stroke-[1.5]" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </main>

      <Template1Footer data={chrome} />
    </div>
  );
}

export function Template1PostPage({
  chrome,
  post,
}: {
  chrome: Template1ChromeData;
  post: UmarellaPostDetail;
}) {
  const cleanContent = sanitizeRichHtml(post.content);

  return (
    <div id="top" className="min-h-screen bg-white text-neutral-900">
      <Template1Header data={chrome} />

      <main className="mx-auto w-full max-w-3xl px-6 pt-10 pb-24 sm:px-10 sm:pb-32">
        <Link
          href={joinBase(chrome.basePath, "/blog")}
          className="inline-flex items-center gap-2 text-sm font-medium text-neutral-500 transition-colors duration-150 hover:text-neutral-900"
        >
          <ArrowLeft className="size-4 stroke-[1.5]" />
          <span>Back to journal</span>
        </Link>

        <article className="mt-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500">
            {post.category && (
              <Badge variant="secondary" className="text-xs font-medium">
                {post.category}
              </Badge>
            )}
            <span className="tabular-nums">
              {formatDateInZone(post.publishedAt)}
            </span>
            {post.author && <span>· By {post.author}</span>}
          </div>

          <h1
            style={{ fontFamily: "var(--font-template1-serif)" }}
            className="text-5xl leading-[1.04] font-medium tracking-[-0.02em] text-neutral-900 sm:text-6xl"
          >
            {post.title}
          </h1>

          {post.coverUrl && (
            <div className="overflow-hidden rounded-2xl border border-neutral-900/8 bg-neutral-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.coverUrl}
                alt={post.title}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          )}

          <div
            className="flex flex-col gap-4 text-base leading-relaxed text-neutral-700 [&_a]:text-[#3f5973] [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-[#3f5973] [&_blockquote]:pl-4 [&_blockquote]:text-neutral-900 [&_h2]:mt-4 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:font-medium [&_h2]:text-neutral-900 [&_h3]:mt-2 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:font-medium [&_h3]:text-neutral-900 [&_img]:rounded-xl [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_strong]:font-semibold [&_strong]:text-neutral-900"
            dangerouslySetInnerHTML={{ __html: cleanContent }}
          />

          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 border-t border-neutral-900/8 pt-6">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </article>
      </main>

      <Template1Footer data={chrome} />
    </div>
  );
}
