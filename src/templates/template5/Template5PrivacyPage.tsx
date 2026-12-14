import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template5ChromeData } from "./data";
import { Template5Footer } from "./Template5Footer";
import { Template5Header } from "./Template5Header";
import { Template5PageBanner } from "./Template5PageBanner";

interface Template5PrivacyPageProps {
  chrome: Template5ChromeData;
  title: string;
  excerpt: string;
  contentHtml: string;
  bannerImage: string;
}

export function Template5PrivacyPage({
  chrome,
  title,
  excerpt,
  contentHtml,
  bannerImage,
}: Template5PrivacyPageProps) {
  const cleanHtml = sanitizeRichHtml(contentHtml);

  return (
    <div id="top" className="t5-root flex min-h-screen w-full flex-col bg-white">
      <Template5Header data={chrome} />

      <Template5PageBanner
        eyebrow="Legal"
        title={title}
        subtitle={excerpt}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:py-20">
        <Button
          asChild
          variant="outline"
          className="h-10 rounded-[5px] border-[#ff5600] bg-white px-5 text-xs font-semibold tracking-wider text-[#212025] uppercase shadow-none hover:bg-[#ff5600] hover:text-white"
        >
          <Link href={chrome.homeHref} className="inline-flex items-center gap-2">
            <ArrowLeft className="size-4" />
            <span>Back to Home</span>
          </Link>
        </Button>

        <Card className="mt-8 rounded-[10px] border border-neutral-200 bg-[#f7f7fd] p-6 shadow-none ring-0 sm:p-10">
          <CardContent className="flex flex-col gap-4 p-0">
            {excerpt && (
              <p className="t5-heading text-xl font-semibold text-[#212025]">
                {excerpt}
              </p>
            )}
            <div
              className="flex flex-col gap-3 text-sm leading-[1.85] text-[#5c5c5c] [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[#212025]"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />
          </CardContent>
        </Card>
      </main>

      <Template5Footer data={chrome} />
    </div>
  );
}
