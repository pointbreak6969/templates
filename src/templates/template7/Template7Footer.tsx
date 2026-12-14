import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import type { Template7ChromeData } from "./data";

interface Template7FooterProps {
  data: Template7ChromeData;
}

export function Template7Footer({ data }: Template7FooterProps) {
  const { footer } = data;
  const location = footer.location;
  const brandWords = data.brandName.trim().split(/\s+/);
  const firstWord = brandWords[0] ?? data.brandName;
  const restWords = brandWords.slice(1).join(" ");

  return (
    <footer className="w-full bg-[#FFFCF8]">
      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 lg:px-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand + socials */}
          <div>
            <Link
              href={data.homeHref}
              className="t7-script text-4xl leading-none font-bold"
            >
              <span className="text-[#d4a762]">{firstWord}</span>
              {restWords && <span className="text-[#050709]"> {restWords}</span>}
            </Link>
            <p className="mt-5 text-sm leading-[1.8] text-[#7d7468]">
              {footer.tagline}
            </p>
            {footer.socials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {footer.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex size-9 items-center justify-center rounded-full bg-[#d4a762] text-[11px] font-bold text-white transition-colors hover:bg-[#050709]"
                  >
                    {social.label.slice(0, 2).toUpperCase()}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Link columns */}
          {footer.columns.slice(0, 2).map((column) => (
            <div key={column.title}>
              <h3 className="mb-5 text-base font-bold text-[#050709]">
                {column.title}
              </h3>
              <ul className="space-y-3 text-sm">
                {column.links.slice(0, 6).map((link) => (
                  <li key={`${column.title}-${link.href}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="text-[#7d7468] transition-colors hover:text-[#d4a762]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-base font-bold text-[#050709]">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm text-[#7d7468]">
              {location && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-[#d4a762]" />
                  <span>
                    {[location.addressLine1, location.cityLine]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </li>
              )}
              {location?.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="size-4 shrink-0 text-[#d4a762]" />
                  <a
                    href={`tel:${location.phone}`}
                    className="tabular-nums transition-colors hover:text-[#d4a762]"
                  >
                    {location.phone}
                  </a>
                </li>
              )}
              {location?.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="size-4 shrink-0 text-[#d4a762]" />
                  <a
                    href={`mailto:${location.email}`}
                    className="transition-colors hover:text-[#d4a762]"
                  >
                    {location.email}
                  </a>
                </li>
              )}
              {footer.hours[0] && (
                <li className="text-xs text-[#a2988a]">
                  {footer.hours[0].label}: {footer.hours[0].value}
                </li>
              )}
            </ul>

            {footer.galleryThumbs.length > 0 && (
              <div className="mt-6">
                <h4 className="mb-3 text-xs font-bold tracking-wider text-[#050709] uppercase">
                  Social Gallery
                </h4>
                <div className="grid grid-cols-6 gap-1.5">
                  {footer.galleryThumbs.slice(0, 6).map((thumb, idx) => (
                    <div
                      key={`${thumb.src}-${idx}`}
                      className="aspect-square overflow-hidden rounded-full border border-[#d4a762] p-1"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb.src}
                        alt={thumb.alt}
                        loading="lazy"
                        className="size-full rounded-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="w-full bg-[#050709] py-5">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-6 text-xs text-white/70 sm:flex-row sm:px-10 lg:px-12">
          <p>{footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-4">
            {footer.socials.map((social) => (
              <a
                key={`footer-${social.label}`}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#d4a762]"
              >
                <span>{social.label}</span>
                <ArrowUpRight className="size-3" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
