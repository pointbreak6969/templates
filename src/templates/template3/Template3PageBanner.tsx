import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Template3PageBannerProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  backHref?: string;
  backLabel?: string;
}

export function Template3PageBanner({
  eyebrow,
  title,
  subtitle,
  imageUrl,
  backHref,
  backLabel,
}: Template3PageBannerProps) {
  return (
    <section
      aria-label={title}
      className="relative isolate flex w-full items-center justify-center overflow-hidden bg-[#183D32] px-6 py-20 text-center sm:px-10 sm:py-28 lg:px-12"
    >
      {imageUrl && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={imageUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 size-full object-cover"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#183D32]/75 via-[#183D32]/65 to-[#183D32]/82"
      />

      <div className="mx-auto flex max-w-3xl flex-col items-center">
        {backHref && backLabel && (
          <Link
            href={backHref}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#F4EBDD]/30 bg-[#183D32]/50 px-4 py-1.5 text-xs font-medium text-[#F4EBDD] backdrop-blur-sm transition-colors hover:bg-[#285C46]/70"
          >
            <ArrowLeft className="size-3.5 stroke-[1.75] text-[#C6A15B]" />
            <span>{backLabel}</span>
          </Link>
        )}

        {eyebrow && (
          <Badge
            variant="outline"
            className="h-auto rounded-full border-[#C6A15B]/55 bg-[#183D32]/55 px-4 py-1 text-xs font-medium tracking-wide text-[#F4EBDD] backdrop-blur-sm"
          >
            {eyebrow}
          </Badge>
        )}

        <h1
          style={{ fontFamily: "var(--font-template3-serif)" }}
          className="mt-4 text-5xl leading-[1.04] font-medium tracking-[-0.02em] text-[#F4EBDD] sm:text-6xl lg:text-7xl"
        >
          {title}
        </h1>

        {subtitle && (
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#F4EBDD]/85 sm:text-base">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
