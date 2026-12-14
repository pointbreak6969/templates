import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template8ChromeData } from "./data";
import { Template8Footer } from "./Template8Footer";
import { Template8Header } from "./Template8Header";
import { Template8PageBanner } from "./Template8PageBanner";

interface Template8PrivacyPageProps {
  chrome: Template8ChromeData;
  title: string;
  excerpt: string;
  contentHtml: string;
  bannerImage: string;
}

export function Template8PrivacyPage({
  chrome,
  title,
  excerpt,
  contentHtml,
  bannerImage,
}: Template8PrivacyPageProps) {
  const cleanHtml = sanitizeRichHtml(contentHtml);

  return (
    <div id="top" className="t8-root flex min-h-screen w-full flex-col bg-white">
      <Template8Header data={chrome} transparent />

      <Template8PageBanner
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
          className="mb-8 rounded-none px-0 text-xs font-medium tracking-wider text-[#d6ad86] uppercase hover:bg-transparent hover:text-[#2c3033]"
        >
          <Link href={chrome.homeHref} className="inline-flex items-center gap-2">
            <ArrowLeft className="size-3.5" />
            <span>Back to Home</span>
          </Link>
        </Button>

        <div className="border border-[#f3e6da] bg-white p-8 sm:p-12">
          <div
            className="space-y-4 text-sm leading-[1.9] text-[#555555] [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-[#2c3033] [&_li]:ml-5 [&_li]:list-disc"
            dangerouslySetInnerHTML={{ __html: cleanHtml }}
          />
        </div>
      </main>

      <Template8Footer data={chrome} />
    </div>
  );
}
