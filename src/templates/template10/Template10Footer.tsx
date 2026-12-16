import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import type { Template10ChromeData } from "./data";

interface Template10FooterProps {
  data: Template10ChromeData;
}

export function Template10Footer({ data }: Template10FooterProps) {
  const { brandName, footer } = data;

  return (
    <footer className="w-full bg-[#1f1b18] text-[#eae4d7]">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand & Tagline */}
          <div className="md:col-span-5">
            <Link
              href={data.homeHref}
              className="t10-serif inline-block text-4xl font-normal tracking-wide text-[#f2efe7] transition-opacity hover:opacity-80"
            >
              {brandName}
            </Link>
            {footer.tagline && (
              <p className="mt-4 max-w-sm text-base leading-relaxed font-normal text-[#a69d91]">
                {footer.tagline}
              </p>
            )}

            {footer.socials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-5">
                {footer.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] font-medium tracking-[0.18em] text-[#eae4d7]/80 uppercase underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Location & Contact */}
          <div className="md:col-span-3">
            <p className="text-[13px] font-medium tracking-[0.2em] text-[#a69d91] uppercase">
              Location
            </p>
            {footer.location && (
              <div className="mt-4 space-y-1.5 text-base font-normal text-[#eae4d7]/85">
                <p className="font-normal text-[#f2efe7]">
                  {footer.location.branchName}
                </p>
                <p>{footer.location.addressLine1}</p>
                {footer.location.addressLine2 && (
                  <p>{footer.location.addressLine2}</p>
                )}
                <p>{footer.location.cityLine}</p>
                {footer.location.phone && (
                  <p className="pt-2">
                    <a
                      href={`tel:${footer.location.phone.replace(/\s+/g, "")}`}
                      className="transition-colors hover:text-white"
                    >
                      {footer.location.phone}
                    </a>
                  </p>
                )}
                {footer.location.email && (
                  <p>
                    <a
                      href={`mailto:${footer.location.email}`}
                      className="transition-colors hover:text-white"
                    >
                      {footer.location.email}
                    </a>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Hours */}
          <div className="md:col-span-2">
            <p className="text-[13px] font-medium tracking-[0.2em] text-[#a69d91] uppercase">
              Hours
            </p>
            <dl className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-[#eae4d7]/80">
              {footer.hours.map((row) => (
                <div key={row.label}>
                  <dt className="font-medium text-[#f2efe7]">{row.label}</dt>
                  <dd className="text-[#a69d91] tabular-nums">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2">
            <p className="text-[13px] font-medium tracking-[0.2em] text-[#a69d91] uppercase">
              Explore
            </p>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {footer.quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#eae4d7]/80 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-10 bg-white/10" />

        <div className="flex flex-col items-center justify-between gap-4 text-[15px] text-[#a69d91] sm:flex-row">
          <p>{footer.copyright}</p>
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium tracking-[0.18em] text-[#eae4d7]/80 uppercase transition-colors hover:text-white"
          >
            <span>Back to top</span>
            <ArrowUp className="size-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
