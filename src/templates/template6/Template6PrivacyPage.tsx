import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template6ChromeData } from "./data";
import { Template6Footer } from "./Template6Footer";
import { Template6Header } from "./Template6Header";
import { Template6PageBanner } from "./Template6PageBanner";

interface Template6PrivacyPageProps {
  chrome: Template6ChromeData;
  title: string;
  excerpt: string;
  contentHtml: string;
  bannerImage: string;
}

export function Template6PrivacyPage({
  chrome,
  title,
  excerpt,
  contentHtml,
  bannerImage,
}: Template6PrivacyPageProps) {
  const cleanHtml = sanitizeRichHtml(contentHtml);

  return (
    <div id="top" className="t6-root flex min-h-screen w-full flex-col bg-white">
      <Template6Header data={chrome} />

      <Template6PageBanner
        scriptEyebrow="Information"
        title={title}
        subtitle={excerpt}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:py-20">
        <Button
          asChild
          variant="outline"
          className="h-10 rounded-[10px] border-2 border-[#d9d9d9] bg-white px-5 text-xs font-normal tracking-widest text-[#222222] uppercase shadow-none hover:border-[#ec1d25] hover:text-[#ec1d25]"
        >
          <Link href={chrome.homeHref} className="inline-flex items-center gap-2">
            <ArrowLeft className="size-4" />
            <span>Back to Home</span>
          </Link>
        </Button>

        <Card className="mt-8 rounded-[10px] border-2 border-[#d9d9d9] bg-[#f6f4f0] p-6 shadow-none ring-0 sm:p-10">
          <CardContent className="flex flex-col gap-4 p-0">
            {excerpt && (
              <p className="t6-display text-lg font-medium tracking-wide text-[#222222] uppercase">
                {excerpt}
              </p>
            )}
            <div
              className="flex flex-col gap-3 text-sm leading-[1.85] text-[#666666] [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-bold [&_h2]:tracking-wider [&_h2]:text-[#222222] [&_h2]:uppercase"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />
          </CardContent>
        </Card>
      </main>

      <Template6Footer data={chrome} />
    </div>
  );
}
