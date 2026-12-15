import Link from "next/link";
import { ArrowUp, ExternalLink, Globe, Share2 } from "lucide-react";
import type { Template9ChromeData } from "./data";

interface Template9FooterProps {
  data: Template9ChromeData;
}

function renderSocialIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes("tripadvisor") || lower.includes("web")) {
    return <Globe className="size-4" />;
  }
  if (lower.includes("instagram") || lower.includes("facebook")) {
    return <ExternalLink className="size-4" />;
  }
  return <Share2 className="size-4" />;
}

export function Template9Footer({ data }: Template9FooterProps) {
  const { brandName, footer } = data;

  return (
    <footer className="w-full bg-[#141414] py-20 text-center text-sm leading-relaxed text-white/55 sm:py-24">
      <div className="mx-auto max-w-5xl px-6 sm:px-10">
        <Link
          href={data.homeHref}
          className="t9-serif inline-block text-4xl font-bold italic text-white transition-colors hover:text-[#fb6e14]"
        >
          {brandName}
        </Link>

        {footer.tagline && (
          <p className="t9-body mx-auto mt-4 max-w-lg text-sm leading-relaxed font-light text-white/55">
            {footer.tagline}
          </p>
        )}

        {footer.quickLinks.length > 0 && (
          <nav
            aria-label="Footer navigation"
            className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs tracking-[1.5px] uppercase"
          >
            {footer.quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-white/70 transition-colors hover:text-[#fb6e14]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        {footer.hours.length > 0 && (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-xs text-white/50">
            {footer.hours.slice(0, 3).map((row) => (
              <span key={row.label}>
                <strong className="font-normal text-white/75">{row.label}:</strong>{" "}
                <span className="tabular-nums">{row.value}</span>
              </span>
            ))}
          </div>
        )}

        <p className="mt-8 text-xs text-white/45">{footer.copyright}</p>

        <p className="mt-5">
          <a
            href="#top"
            className="t9-serif inline-flex items-center gap-1.5 text-sm italic text-[#fb6e14] transition-colors hover:text-white"
          >
            <span>Go To Top</span>
            <ArrowUp className="size-3.5" />
          </a>
        </p>

        {footer.socials.length > 0 && (
          <ul className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {footer.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs tracking-[1.5px] text-[#fb6e14] uppercase transition-colors hover:border-[#fb6e14] hover:bg-[#fb6e14] hover:text-white"
                >
                  {renderSocialIcon(social.label)}
                  <span>{social.label}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  );
}
