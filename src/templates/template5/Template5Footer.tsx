import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import type { Template5ChromeData } from "./data";

interface Template5FooterProps {
  data: Template5ChromeData;
}

export function Template5Footer({ data }: Template5FooterProps) {
  const { brandName, logoUrl, footer } = data;
  const location = footer.location;

  return (
    <footer className="w-full bg-[#16161a] text-[#868c98]">
      <div className="mx-auto w-full max-w-7xl px-6 pt-20 pb-12 sm:px-10 lg:px-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand & Contact Info */}
          <div className="flex flex-col gap-5 lg:col-span-4">
            <div className="flex items-center gap-3">
              {logoUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={logoUrl}
                  alt={brandName}
                  className="h-9 w-auto max-w-[140px] rounded bg-white/95 object-contain px-2 py-1"
                />
              )}
              <span className="t5-heading text-2xl font-bold text-white">
                {brandName}
              </span>
            </div>

            <p className="max-w-sm text-sm leading-7 text-white/75">
              {footer.tagline}
            </p>

            {location && (
              <address className="flex flex-col gap-1.5 text-sm not-italic text-[#868c98]">
                {location.addressLine1 && <span>{location.addressLine1}</span>}
                {location.cityLine && <span>{location.cityLine}</span>}
                {location.phone && (
                  <a
                    href={`tel:${location.phone}`}
                    className="pt-1 tabular-nums text-white/90 transition-colors hover:text-[#ff5600]"
                  >
                    {location.phone}
                  </a>
                )}
                {location.email && (
                  <a
                    href={`mailto:${location.email}`}
                    className="transition-colors hover:text-[#ff5600]"
                  >
                    {location.email}
                  </a>
                )}
              </address>
            )}
          </div>

          {/* Column 2 & 3: Dynamic Navigation / Useful Links */}
          {footer.columns.slice(0, 2).map((col) => (
            <div key={col.title} className="lg:col-span-2">
              <h3 className="t5-heading mb-7 text-lg font-medium text-white">
                {col.title}
              </h3>
              <ul className="space-y-3.5 text-sm">
                {col.links.map((link) => (
                  <li key={`${col.title}-${link.href}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="inline-block font-light text-[#868c98] capitalize transition-all hover:pl-1.5 hover:text-[#ff5600]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Column 4: Hours or Gallery Feed (from allfood-master Instagram Feed grid) */}
          <div className="lg:col-span-4">
            {footer.galleryThumbs.length > 0 ? (
              <div>
                <h3 className="t5-heading mb-7 text-lg font-medium text-white">
                  Gallery Feed
                </h3>
                <ul className="grid grid-cols-3 gap-2.5">
                  {footer.galleryThumbs.map((img, idx) => (
                    <li
                      key={`${img.src}-${idx}`}
                      className="overflow-hidden rounded-[4px] bg-[#303030]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.src}
                        alt={img.alt}
                        loading="lazy"
                        className="aspect-square w-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ) : footer.hours.length > 0 ? (
              <div>
                <h3 className="t5-heading mb-7 text-lg font-medium text-white">
                  Opening Hours
                </h3>
                <ul className="space-y-3 text-sm">
                  {footer.hours.map((entry) => (
                    <li
                      key={entry.label}
                      className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2"
                    >
                      <span className="text-white/85">{entry.label}</span>
                      <span className="tabular-nums text-[#868c98]">
                        {entry.value}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>

        <Separator className="mt-14 mb-8 bg-white/10" />

        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-sm font-light text-[#868c98]">{footer.copyright}</p>

          {footer.socials.length > 0 && (
            <div className="flex flex-wrap items-center gap-4">
              <span className="relative mr-10 text-sm text-white after:absolute after:top-1/2 after:-right-12 after:h-[2px] after:w-9 after:-translate-y-1/2 after:bg-[#3b3647] after:content-['']">
                Follow Us
              </span>
              {footer.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-[#848493] transition-colors hover:text-[#ff5600]"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight className="size-3.5" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
