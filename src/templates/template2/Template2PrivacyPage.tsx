import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template2ChromeData } from "./data";
import { Template2Footer } from "./Template2Footer";
import { Template2Header } from "./Template2Header";
import { Template2PageBanner } from "./Template2PageBanner";

interface Template2PrivacyPageProps {
  chrome: Template2ChromeData;
  title: string;
  excerpt: string;
  contentHtml: string;
}

export function Template2PrivacyPage({
  chrome,
  title,
  excerpt,
  contentHtml,
}: Template2PrivacyPageProps) {
  const cleanHtml = sanitizeRichHtml(contentHtml);

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F0ED] text-[#30262D]">
      <Template2Header data={chrome} />

      <Template2PageBanner title={title} homeHref={chrome.homeHref} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 sm:px-8 sm:py-16">
        <Button
          asChild
          variant="outline"
          className="h-10 rounded-[8px] border-[#30262D]/12 bg-[#FCF9F7] px-4 text-sm font-medium text-[#30262D] shadow-none transition-colors duration-150 ease-[var(--t2-ease)] hover:bg-[#EFE4DF]"
        >
          <Link href={chrome.homeHref} className="inline-flex items-center gap-2">
            <ArrowLeft className="size-4 stroke-[1.5] text-[#79576D]" />
            <span>Back to home</span>
          </Link>
        </Button>

        <Card className="mt-8 rounded-[16px] border border-[#30262D]/8 bg-[#FCF9F7] p-6 shadow-[0_1px_2px_rgba(48,38,45,0.04)] ring-0 sm:p-8">
          <CardContent className="flex flex-col gap-4 p-0">
            <p className="text-lg font-medium text-[#30262D]">{excerpt}</p>
            <div
              className="flex flex-col gap-3 text-base leading-[1.65] text-[#79576D] sm:text-lg [&_h2]:mt-3 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:text-[#30262D]"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />
          </CardContent>
        </Card>
      </main>

      <Template2Footer data={chrome} />
    </div>
  );
}
