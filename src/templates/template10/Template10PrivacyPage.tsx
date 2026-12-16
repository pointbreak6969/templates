import { sanitizeRichHtml } from "@/shared/umarella-helpers";
import type { Template10ChromeData } from "./data";
import { Template10Footer } from "./Template10Footer";
import { Template10Header } from "./Template10Header";
import { Template10PageBanner } from "./Template10PageBanner";

interface Template10PrivacyPageProps {
  chrome: Template10ChromeData;
  title: string;
  excerpt: string;
  contentHtml: string;
  bannerImage: string;
}

export function Template10PrivacyPage({
  chrome,
  title,
  excerpt,
  contentHtml,
  bannerImage,
}: Template10PrivacyPageProps) {
  const cleanHtml = sanitizeRichHtml(contentHtml);

  return (
    <div
      id="top"
      className="t10-root flex min-h-screen w-full flex-col bg-[#f2efe7]"
    >
      <Template10Header data={chrome} transparent />

      <Template10PageBanner
        eyebrow="Legal"
        title={title}
        subtitle={excerpt || undefined}
        imageUrl={bannerImage}
        homeHref={chrome.homeHref}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-20 sm:px-8 lg:py-24">
        <article
          className="space-y-5 text-[17px] leading-[1.85] text-[#4a433b] [&_h2]:mt-8 [&_h2]:text-3xl [&_h2]:text-[#1e1b18] [&_h3]:mt-6 [&_h3]:text-2xl [&_h3]:text-[#1e1b18] [&_li]:ml-5 [&_li]:list-disc"
          dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />
      </main>

      <Template10Footer data={chrome} />
    </div>
  );
}

