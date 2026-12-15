import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template9ChromeData } from "./data";
import { Template9Footer } from "./Template9Footer";
import { Template9Header } from "./Template9Header";
import { Template9PageBanner } from "./Template9PageBanner";

interface Template9PrivacyPageProps {
  chrome: Template9ChromeData;
  title: string;
  excerpt: string;
  contentHtml: string;
  bannerImage: string;
}

export function Template9PrivacyPage({
  chrome,
  title,
  excerpt,
  contentHtml,
  bannerImage,
}: Template9PrivacyPageProps) {
  const cleanHtml = sanitizeRichHtml(contentHtml);

  return (
    <div id="top" className="t9-root flex min-h-screen w-full flex-col bg-white">
      <Template9Header data={chrome} />

      <Template9PageBanner
        eyebrow="Information"
        title={title}
        subtitle={excerpt}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-20 sm:px-10">
        <Button
          asChild
          variant="ghost"
          className="t9-serif mb-8 rounded px-0 text-xs font-bold tracking-[1.5px] text-[#fb6e14] uppercase hover:bg-transparent hover:text-black"
        >
          <Link href={chrome.homeHref} className="inline-flex items-center gap-2">
            <ArrowLeft className="size-3.5" />
            <span>Back to Home</span>
          </Link>
        </Button>

        <div className="border border-[#e6e6e6] bg-white p-8 sm:p-12">
          <div
            className="t9-body space-y-4 text-sm leading-[1.9] font-light text-[#5e493a] [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:italic [&_h2]:text-black [&_li]:ml-5 [&_li]:list-disc"
            dangerouslySetInnerHTML={{ __html: cleanHtml }}
          />
        </div>
      </main>

      <Template9Footer data={chrome} />
    </div>
  );
}
