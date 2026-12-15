import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { UmarellaPostDetail } from "@/shared/umarella-types";
import type {
  Template9BlogPostCard,
  Template9BlogSidebarData,
  Template9ChromeData,
} from "./data";
import { Template9BlogSidebar } from "./Template9BlogSidebar";
import { Template9Footer } from "./Template9Footer";
import { Template9Header } from "./Template9Header";
import { Template9PageBanner } from "./Template9PageBanner";

interface Template9PostPageProps {
  chrome: Template9ChromeData;
  bannerImageUrl: string;
  post: UmarellaPostDetail;
  prevPost: Template9BlogPostCard | null;
  nextPost: Template9BlogPostCard | null;
  sidebar: Template9BlogSidebarData;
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

export function Template9PostPage({
  chrome,
  bannerImageUrl,
  post,
  prevPost,
  nextPost,
  sidebar,
}: Template9PostPageProps) {
  const cleanHtml = sanitizeRichHtml(post.content);

  return (
    <div id="top" className="t9-root flex min-h-screen w-full flex-col bg-white">
      <Template9Header data={chrome} />

      <Template9PageBanner
        eyebrow={post.category ?? "Blog"}
        title={post.title}
        subtitle={`${formatDateLabel(post.publishedAt)} · ${post.author ?? chrome.brandName}`}
        imageUrl={bannerImageUrl}
        homeHref={chrome.homeHref}
        parentCrumb={{ label: "Blog", href: `${chrome.basePath}/blog` }}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-20 sm:px-10 lg:py-24">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <article className="lg:col-span-8">
            {post.coverUrl && (
              <div className="mb-8 overflow-hidden bg-[#f5f5f5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverUrl}
                  alt={post.title}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            )}

            <div className="t9-body mb-6 flex flex-wrap items-center gap-4 text-xs font-light text-[#808080]">
              {post.category && (
                <Badge className="rounded bg-[#fb6e14] px-3 py-1 text-white uppercase">
                  {post.category}
                </Badge>
              )}
              {post.author && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="size-3.5 text-[#fb6e14]" />
                  {post.author}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5 text-[#fb6e14]" />
                {formatDateLabel(post.publishedAt)}
              </span>
            </div>

            {post.excerpt && (
              <p className="t9-body mb-6 border-l-4 border-[#fb6e14] bg-[#faebcd]/45 px-5 py-4 text-base leading-relaxed font-normal text-black">
                {post.excerpt}
              </p>
            )}

            <div
              className="t9-body space-y-4 text-[15px] leading-[1.9] font-light text-[#5e493a] [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:italic [&_h2]:text-black [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:italic [&_h3]:text-black [&_li]:ml-5 [&_li]:list-disc"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />

            {post.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="t9-body rounded border-[#e6e6e6] px-3 py-1 text-xs font-light text-[#5e493a]"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            <Separator className="my-10 bg-[#e6e6e6]" />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {prevPost ? (
                <Link
                  href={`${chrome.basePath}/blog/${prevPost.slug}`}
                  className="group border border-[#e6e6e6] p-5 transition-colors hover:border-[#fb6e14]"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#fb6e14] uppercase">
                    <ArrowLeft className="size-3.5" />
                    Previous Post
                  </span>
                  <p className="t9-serif mt-2 line-clamp-2 text-lg font-normal text-black group-hover:text-[#fb6e14]">
                    {prevPost.title}
                  </p>
                </Link>
              ) : (
                <div />
              )}

              {nextPost && (
                <Link
                  href={`${chrome.basePath}/blog/${nextPost.slug}`}
                  className="group border border-[#e6e6e6] p-5 text-right transition-colors hover:border-[#fb6e14]"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#fb6e14] uppercase">
                    Next Post
                    <ArrowRight className="size-3.5" />
                  </span>
                  <p className="t9-serif mt-2 line-clamp-2 text-lg font-normal text-black group-hover:text-[#fb6e14]">
                    {nextPost.title}
                  </p>
                </Link>
              )}
            </div>
          </article>

          <div className="lg:col-span-4">
            <Template9BlogSidebar
              sidebar={sidebar}
              basePath={chrome.basePath}
            />
          </div>
        </div>
      </main>

      <Template9Footer data={chrome} />
    </div>
  );
}
