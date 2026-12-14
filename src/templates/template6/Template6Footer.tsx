import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import type { Template6ChromeData } from "./data";

interface Template6FooterProps {
  data: Template6ChromeData;
}

export function Template6Footer({ data }: Template6FooterProps) {
  const { footer } = data;
  const location = footer.location;

  return (
    <footer className="w-full bg-[#222222] text-[#999999]">
      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 lg:px-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Contact Us & Opening Times */}
          <div className="space-y-10 lg:col-span-4">
            {location && (
              <div>
                <h3 className="t6-display mb-7 text-base font-medium tracking-[0.14em] text-white uppercase">
                  Contact Us
                </h3>
                <ul className="space-y-3.5 text-[13px] leading-relaxed">
                  {location.addressLine1 && (
                    <li className="flex items-start gap-3">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-[#cccccc]" />
                      <span>
                        {[location.addressLine1, location.cityLine]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </li>
                  )}
                  {location.phone && (
                    <li className="flex items-center gap-3">
                      <Phone className="size-4 shrink-0 text-[#cccccc]" />
                      <a
                        href={`tel:${location.phone}`}
                        className="tabular-nums transition-colors hover:text-[#ec1d25]"
                      >
                        {location.phone}
                      </a>
                    </li>
                  )}
                  {location.email && (
                    <li className="flex items-center gap-3">
                      <Mail className="size-4 shrink-0 text-[#cccccc]" />
                      <a
                        href={`mailto:${location.email}`}
                        className="transition-colors hover:text-[#ec1d25]"
                      >
                        {location.email}
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            )}

            {footer.hours.length > 0 && (
              <div>
                <h3 className="t6-display mb-6 text-base font-medium tracking-[0.14em] text-white uppercase">
                  Opening Times
                </h3>
                <ul className="space-y-2 text-[13px]">
                  {footer.hours.map((entry) => (
                    <li key={entry.label} className="flex justify-between gap-4">
                      <span className="text-white/75">{entry.label}</span>
                      <span className="tabular-nums">{entry.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Column 2: Explore Links & Tagline */}
          <div className="space-y-8 lg:col-span-4">
            <div>
              <h3 className="t6-display mb-7 text-base font-medium tracking-[0.14em] text-white uppercase">
                Explore
              </h3>
              <p className="mb-6 text-[13px] leading-relaxed text-[#999999]">
                {footer.tagline}
              </p>

              <div className="grid grid-cols-2 gap-6">
                {footer.columns.slice(0, 2).map((col) => (
                  <div key={col.title}>
                    <h4 className="mb-3 text-xs font-semibold tracking-wider text-white/80 uppercase">
                      {col.title}
                    </h4>
                    <ul className="space-y-2 text-[13px]">
                      {col.links.map((link) => (
                        <li key={`${col.title}-${link.href}-${link.label}`}>
                          <Link
                            href={link.href}
                            className="text-[#ec1d25] transition-colors hover:text-white"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Column 3: Gallery 4-column grid */}
          <div className="lg:col-span-4">
            {footer.galleryThumbs.length > 0 && (
              <div>
                <h3 className="t6-display mb-7 text-base font-medium tracking-[0.14em] text-white uppercase">
                  Gallery
                </h3>
                <div className="grid grid-cols-4 gap-2.5">
                  {footer.galleryThumbs.slice(0, 8).map((img, idx) => (
                    <div
                      key={`${img.src}-${idx}`}
                      className="t6-gallery-thumb aspect-square rounded-[4px] bg-[#111111]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.src}
                        alt={img.alt}
                        loading="lazy"
                        className="size-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pato Dark End Footer */}
      <div className="w-full bg-[#111111] py-6">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-6 sm:flex-row sm:px-10 lg:px-12">
          <div className="flex flex-wrap items-center gap-5 text-xs">
            {footer.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-white/80 transition-colors hover:text-[#ec1d25]"
              >
                <span>{social.label}</span>
                <ArrowUpRight className="size-3" />
              </a>
            ))}
          </div>
          <p className="text-xs text-[#999999]">{footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
