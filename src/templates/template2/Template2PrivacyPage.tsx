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
    <div className="flex min-h-screen w-full flex-col bg-white text-[#231E41]">
      <Template2Header data={chrome} />

      <Template2PageBanner title={title} homeHref={chrome.homeHref} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 sm:px-10 sm:py-16">
        <Button
          asChild
          variant="outline"
          className="h-10 rounded-none border-[#E2E5EE] bg-white px-4 text-xs font-semibold text-[#231E41] shadow-none hover:border-[#231E41] hover:bg-[#F3F4F8]"
        >
          <Link href={chrome.homeHref} className="inline-flex items-center gap-2">
            <ArrowLeft className="size-3.5" />
            <span>Back to Home</span>
          </Link>
        </Button>

        <Card className="mt-8 rounded-none border border-[#ECEEF4] bg-white p-6 shadow-[0_12px_32px_rgba(35,30,65,0.04)] ring-0 sm:p-8">
          <CardContent className="flex flex-col gap-4 p-0">
            <p className="text-base font-semibold text-[#231E41]">{excerpt}</p>
            <div
              className="flex flex-col gap-3 text-[15px] leading-relaxed text-[#6F6F87] [&_h2]:mt-3 [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-[#231E41]"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />
          </CardContent>
        </Card>
      </main>

      <Template2Footer data={chrome} />
    </div>
  );
}
