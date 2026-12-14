import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template4ChromeData } from "./data";
import { Template4Footer } from "./Template4Footer";
import { Template4Header } from "./Template4Header";
import { Template4PageBanner } from "./Template4PageBanner";

interface Template4PrivacyPageProps {
  chrome: Template4ChromeData;
  title: string;
  excerpt: string;
  contentHtml: string;
  bannerImage: string;
}

export function Template4PrivacyPage({
  chrome,
  title,
  excerpt,
  contentHtml,
  bannerImage,
}: Template4PrivacyPageProps) {
  const cleanHtml = sanitizeRichHtml(contentHtml);

  return (
    <div
      id="top"
      className="flex min-h-screen w-full flex-col bg-white text-[#666666]"
    >
      <Template4Header data={chrome} />

      <Template4PageBanner
        title={title}
        subtitle={excerpt}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:py-20">
        <Button
          asChild
          variant="outline"
          className="h-10 rounded-[2px] border-black/15 bg-white px-4 text-xs font-semibold tracking-wider text-black uppercase shadow-none hover:border-[#e52b34] hover:text-[#e52b34]"
        >
          <Link href={chrome.homeHref} className="inline-flex items-center gap-2">
            <ArrowLeft className="size-4" />
            <span>Back to home</span>
          </Link>
        </Button>

        <Card className="mt-8 rounded-[2px] border border-[#e5e5e5] bg-[#fafafa] p-6 shadow-none ring-0 sm:p-10">
          <CardContent className="flex flex-col gap-4 p-0">
            {excerpt && (
              <p className="text-lg font-semibold text-black">{excerpt}</p>
            )}
            <div
              className="flex flex-col gap-3 text-[15px] leading-[1.85] text-[#666666] [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-black"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />
          </CardContent>
        </Card>
      </main>

      <Template4Footer data={chrome} />
    </div>
  );
}
