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
    <div className="flex min-h-screen w-full flex-col bg-[var(--t2-bg)] text-[var(--t2-ink)]">
      <Template2Header data={chrome} />

      <Template2PageBanner title={title} homeHref={chrome.homeHref} />

      <main
        id="main-content"
        className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 sm:px-8 sm:py-16"
      >
        <Button
          asChild
          variant="outline"
          className="t2-btn-outline min-h-10 rounded-[8px] px-4 py-2 text-sm font-medium shadow-none"
        >
          <Link href={chrome.homeHref} className="inline-flex items-center gap-2">
            <ArrowLeft className="size-4 stroke-[1.5] text-[var(--t2-ink-secondary)]" />
            <span>Back to home</span>
          </Link>
        </Button>

        <Card className="t2-card mt-8 rounded-[16px] p-6 ring-0 sm:p-8">
          <CardContent className="flex flex-col gap-4 p-0">
            <p className="text-lg font-medium leading-[1.5] text-[var(--t2-ink)]">
              {excerpt}
            </p>
            <div
              className="flex flex-col gap-3 text-base leading-[1.68] text-[var(--t2-ink-secondary)] sm:text-[17px] [&_h2]:mt-4 [&_h2]:font-[family-name:var(--font-template2-display)] [&_h2]:text-2xl [&_h2]:font-normal [&_h2]:tracking-[-0.015em] [&_h2]:text-[var(--t2-ink)]"
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />
          </CardContent>
        </Card>
      </main>

      <Template2Footer data={chrome} />
    </div>
  );
}
