import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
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
import { Template1PageHeader } from "./Template1PageHeader";
import { Template1PageMotion } from "./Template1PageMotion";

export function Template1BlogPage({
  chrome,
  posts,
}: {
  chrome: Template1ChromeData;
  posts: UmarellaPostSummary[];
}) {
  const [featuredPost, ...remainingPosts] = posts;

  return (
    <div id="top" className="template1-scope min-h-screen bg-[#f8f6f2] text-neutral-900">
      <Template1Header data={chrome} />

      <Template1PageMotion>
        <main className="w-full max-w-full overflow-x-clip">
          <Template1PageHeader
            ariaLabel="Journal overview"
            eyebrow={chrome.brandName}
            title="Journal"
            description="Stories from our kitchen, seasonal menus, producers, and evenings around the table."
          />

          <section className="w-full bg-white py-16 sm:py-24 lg:py-28">
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-12 px-5 sm:gap-16 sm:px-8 lg:px-12">
              {posts.length === 0 ? (
                <div className="rounded-[2rem] border border-neutral-900/8 bg-[#f8f6f2] p-12 text-center">
                  <p className="text-base text-neutral-600">
                    New stories are on the way. Check back soon.
                  </p>
                </div>
              ) : (
                <>
                  {featuredPost && (
                    <Link
                      data-section-reveal
                      href={joinBase(chrome.basePath, `/blog/${featuredPost.slug}`)}
                      className="group block focus-visible:rounded-[2rem] focus-visible:ring-2 focus-visible:ring-[#3f5973] focus-visible:ring-offset-2 focus-visible:outline-none"
                    >
                      <Card className="grid grid-cols-1 overflow-hidden rounded-[2rem] border border-neutral-900/10 bg-[#111418] py-0 text-[#f5f2ec] shadow-[0_28px_80px_-42px_rgba(17,20,24,0.4)] ring-0 md:grid-cols-12">
                        {featuredPost.coverUrl && (
                          <div className="relative overflow-hidden bg-[#0c0f13] md:col-span-7">
                            <div className="aspect-[16/10] w-full overflow-hidden md:aspect-auto md:h-full md:min-h-[380px] lg:min-h-[460px]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={featuredPost.coverUrl}
                                alt={featuredPost.title}
                                className="block size-full object-cover contrast-[1.05] saturate-[0.96] transition-transform duration-700 ease-out group-hover:scale-105"
                              />
                            </div>
                          </div>
                        )}
                        <CardContent
                          className={
                            featuredPost.coverUrl
                              ? "flex flex-col justify-between gap-8 p-7 sm:p-10 md:col-span-5 lg:p-12 xl:p-14"
                              : "flex flex-col justify-between gap-8 p-8 sm:p-12 md:col-span-12"
                          }
                        >
                          <div className="flex flex-col gap-5">
                            <div className="flex flex-wrap items-center gap-3 text-xs text-[#f5f2ec]/70">
                              {featuredPost.category && (
                                <Badge
                                  variant="secondary"
                                  className="rounded-full border-0 bg-[#8bb1d4]/18 px-3 py-1 text-xs font-medium text-[#8bb1d4]"
                                >
                                  {featuredPost.category}
                                </Badge>
                              )}
                              <span className="tabular-nums">
                                {formatDateInZone(featuredPost.publishedAt)}
                              </span>
                            </div>

                            <h2
                              style={{ fontFamily: "var(--font-template1-serif)" }}
                              className="text-3xl leading-[1.05] font-normal tracking-[-0.02em] text-white transition-colors duration-200 group-hover:text-[#8bb1d4] sm:text-5xl lg:text-[3.25rem]"
                            >
                              {featuredPost.title}
                            </h2>

                            <p className="max-w-lg text-[15px] leading-relaxed text-[#f5f2ec]/75 sm:text-base">
                              {featuredPost.excerpt}
                            </p>
                          </div>

                          <span className="inline-flex items-center gap-2 text-sm font-medium text-white">
                            <span>Read story</span>
                            <ArrowUpRight className="size-4 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </CardContent>
                      </Card>
                    </Link>
                  )}

                  {remainingPosts.length > 0 && (
                    <div
                      data-section-reveal
                      className="grid grid-flow-dense grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3"
                    >
                      {remainingPosts.map((post) => (
                        <Link
                          key={post.slug}
                          href={joinBase(chrome.basePath, `/blog/${post.slug}`)}
                          className="group flex focus-visible:rounded-[1.75rem] focus-visible:ring-2 focus-visible:ring-[#3f5973] focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                          <Card className="flex w-full flex-col overflow-hidden rounded-[1.75rem] border border-neutral-900/8 bg-[#f8f6f2] pt-0 shadow-none ring-0 transition-[border-color,box-shadow,transform] duration-300 ease-out group-hover:-translate-y-1 group-hover:border-neutral-900/18 group-hover:shadow-[0_24px_60px_-34px_rgba(17,20,24,0.22)]">
                            {post.coverUrl && (
                              <div className="overflow-hidden bg-neutral-200">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={post.coverUrl}
                                  alt={post.title}
                                  loading="lazy"
                                  className="aspect-[16/10] w-full object-cover contrast-[1.04] saturate-[0.96] transition-transform duration-700 ease-out group-hover:scale-105"
                                />
                              </div>
                            )}
                            <CardContent className="flex flex-1 flex-col gap-3.5 p-6 sm:p-7">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
                                {post.category && (
                                  <Badge
                                    variant="secondary"
                                    className="rounded-full bg-white text-xs font-medium text-[#3f5973]"
                                  >
                                    {post.category}
                                  </Badge>
                                )}
                                <span className="tabular-nums">
                                  {formatDateInZone(post.publishedAt)}
                                </span>
                              </div>

                              <h3
                                style={{ fontFamily: "var(--font-template1-serif)" }}
                                className="text-2xl leading-[1.12] font-medium tracking-[-0.015em] text-neutral-950 transition-colors duration-200 group-hover:text-[#3f5973] sm:text-3xl"
                              >
                                {post.title}
                              </h3>

                              <p className="line-clamp-3 text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
                                {post.excerpt}
                              </p>

                              <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-medium text-[#3f5973]">
                                <span>Read story</span>
                                <ArrowUpRight className="size-4 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </span>
                            </CardContent>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </main>
      </Template1PageMotion>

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
  const metaLine = [
    formatDateInZone(post.publishedAt),
    post.author ? `By ${post.author}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div id="top" className="template1-scope min-h-screen bg-[#f8f6f2] text-neutral-900">
      <Template1Header data={chrome} />

      <Template1PageMotion>
        <main className="w-full max-w-full overflow-x-clip">
          <Template1PageHeader
            ariaLabel={post.title}
            align="center"
            leading={
              <Link
                href={joinBase(chrome.basePath, "/blog")}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-900/12 bg-white/80 px-4 py-2 text-sm font-medium text-neutral-700 backdrop-blur-sm transition-colors hover:border-neutral-950 hover:text-neutral-950"
              >
                <ArrowLeft className="size-4 stroke-[1.6]" />
                <span>Back to journal</span>
              </Link>
            }
            eyebrow={post.category ?? chrome.brandName}
            title={post.title}
            meta={
              metaLine ? (
                <span className="tabular-nums text-neutral-600">{metaLine}</span>
              ) : undefined
            }
          />

          <article className="w-full bg-white py-14 sm:py-20 lg:py-24">
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-5 sm:gap-14 sm:px-8 lg:px-12">
              {post.coverUrl && (
                <div
                  data-page-reveal
                  className="overflow-hidden rounded-[2rem] border border-neutral-900/10 bg-neutral-100 shadow-[0_28px_80px_-42px_rgba(17,20,24,0.3)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.coverUrl}
                    alt={post.title}
                    className="block aspect-[16/9] w-full object-cover contrast-[1.04] saturate-[0.96]"
                  />
                </div>
              )}

              <div
                data-section-reveal
                className="mx-auto flex w-full max-w-[68ch] flex-col gap-5 text-base leading-[1.82] text-neutral-700 sm:text-[17px] [&_a]:text-[#3f5973] [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:my-4 [&_blockquote]:rounded-r-2xl [&_blockquote]:border-l-2 [&_blockquote]:border-[#3f5973] [&_blockquote]:bg-[#f8f6f2] [&_blockquote]:px-6 [&_blockquote]:py-5 [&_blockquote]:font-serif [&_blockquote]:text-2xl [&_blockquote]:leading-snug [&_blockquote]:text-neutral-950 [&_h2]:mt-6 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:font-normal [&_h2]:tracking-[-0.02em] [&_h2]:text-neutral-950 sm:[&_h2]:text-4xl [&_h3]:mt-4 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:font-medium [&_h3]:text-neutral-950 [&_img]:my-4 [&_img]:rounded-2xl [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_strong]:font-semibold [&_strong]:text-neutral-950"
                dangerouslySetInnerHTML={{ __html: cleanContent }}
              />

              {post.tags.length > 0 && (
                <div className="mx-auto flex w-full max-w-[68ch] flex-wrap items-center gap-2 border-t border-neutral-900/10 pt-8">
                  {post.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="rounded-full border-neutral-900/15 bg-[#f8f6f2] px-3.5 py-1 text-xs font-medium text-neutral-700"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </article>
        </main>
      </Template1PageMotion>

      <Template1Footer data={chrome} />
    </div>
  );
}
