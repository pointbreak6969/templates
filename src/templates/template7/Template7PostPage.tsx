import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { UmarellaPostDetail } from "@/shared/umarella-types";
import type {
  Template7BlogPostCard,
  Template7BlogSidebarData,
  Template7ChromeData,
} from "./data";
import { Template7BlogSidebar } from "./Template7BlogSidebar";
import { Template7Footer } from "./Template7Footer";
import { Template7Header } from "./Template7Header";
import { Template7PageBanner } from "./Template7PageBanner";
import { Template7Reveal } from "./Template7Reveal";

interface Template7PostPageProps {
  chrome: Template7ChromeData;
  bannerImageUrl: string;
  post: UmarellaPostDetail;
  prevPost: Template7BlogPostCard | null;
  nextPost: Template7BlogPostCard | null;
  sidebar: Template7BlogSidebarData;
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

export function Template7PostPage({
  chrome,
  bannerImageUrl,
  post,
  prevPost,
  nextPost,
  sidebar,
}: Template7PostPageProps) {
  const cleanHtml = sanitizeRichHtml(post.content);

  return (
    <div id="top" className="t7-root flex min-h-screen w-full flex-col bg-white">
      <Template7Header data={chrome} />

      <Template7PageBanner
        eyebrow={post.category ?? "Journal"}
        title={post.title}
        subtitle={`${formatDateLabel(post.publishedAt)} · ${post.author ?? chrome.brandName}`}
        imageUrl={bannerImageUrl}
        homeHref={chrome.homeHref}
        parentCrumb={{ label: "Blog", href: `${chrome.basePath}/blog` }}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-20 sm:px-10 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <Template7Reveal variant="up" className="lg:col-span-8">
            <article>
              {post.coverUrl && (
                <div className="mb-8 overflow-hidden rounded-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.coverUrl}
                    alt={post.title}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}

              <div className="mb-6 flex flex-wrap items-center gap-3 text-xs text-[#a2988a]">
                {post.category && (
                  <Badge className="rounded bg-[#d4a762] px-2.5 py-0.5 text-white">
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
                <p className="mb-6 text-lg leading-relaxed font-semibold text-[#050709]">
                  {post.excerpt}
                </p>
              )}

              <div
                className="space-y-4 text-[15px] leading-[1.85] text-[#7d7468] [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#050709] [&_li]:ml-5 [&_li]:list-disc"
                dangerouslySetInnerHTML={{ __html: cleanHtml }}
              />

              {post.tags.length > 0 && (
                <div className="mt-8 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="rounded border-[#e9e2d6] text-xs text-[#7d7468]"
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
                    className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#050709] uppercase hover:text-[#d4a762]"
                  >
                    <ArrowLeft className="size-3.5 text-[#d4a762]" />
                    <span className="line-clamp-1">{prevPost.title}</span>
                  </Link>
                ) : (
                  <span />
                )}

                {nextPost && (
                  <Link
                    href={`${chrome.basePath}/blog/${nextPost.slug}`}
                    className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#050709] uppercase hover:text-[#d4a762]"
                  >
                    <span className="line-clamp-1">{nextPost.title}</span>
                    <ArrowRight className="size-3.5 text-[#d4a762]" />
                  </Link>
                )}
              </div>
            </article>
          </Template7Reveal>

          <div className="lg:col-span-4">
            <Template7BlogSidebar
              sidebar={sidebar}
              basePath={chrome.basePath}
            />
          </div>
        </div>
      </main>

      <Template7Footer data={chrome} />
    </div>
  );
}
