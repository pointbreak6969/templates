import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template7ChromeData } from "./data";
import { Template7Footer } from "./Template7Footer";
import { Template7Header } from "./Template7Header";
import { Template7PageBanner } from "./Template7PageBanner";

interface Template7PrivacyPageProps {
  chrome: Template7ChromeData;
  title: string;
  excerpt: string;
  contentHtml: string;
  bannerImage: string;
}

export function Template7PrivacyPage({
  chrome,
  title,
  excerpt,
  contentHtml,
  bannerImage,
}: Template7PrivacyPageProps) {
  const cleanHtml = sanitizeRichHtml(contentHtml);

  return (
    <div id="top" className="t7-root flex min-h-screen w-full flex-col bg-white">
      <Template7Header data={chrome} />

      <Template7PageBanner
        eyebrow="Information"
        title={title}
        subtitle={excerpt}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:py-20">
        <Button
          asChild
          variant="outline"
          className="t7-btn-outline h-10 rounded-full px-5 text-xs font-semibold tracking-wider uppercase shadow-none"
        >
          <Link href={chrome.homeHref} className="inline-flex items-center gap-2">
            <ArrowLeft className="size-4" />
            <span>Back to Home</span>
          </Link>
        </Button>

        <div className="mt-8 rounded-lg border border-[#e9e2d6] bg-[#FFFCF8] p-6 sm:p-10">
          {excerpt && (
            <p className="text-base font-semibold text-[#050709]">
              {excerpt}
            </p>
          )}
          <div
            className="mt-4 space-y-3 text-sm leading-[1.85] text-[#7d7468] [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[#050709] [&_li]:ml-5 [&_li]:list-disc"
            dangerouslySetInnerHTML={{ __html: cleanHtml }}
          />
        </div>
      </main>

      <Template7Footer data={chrome} />
    </div>
  );
}
