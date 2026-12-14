import Link from "next/link";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Template3ChromeData } from "./data";

interface Template3FooterProps {
  data: Template3ChromeData;
}

export function Template3Footer({ data }: Template3FooterProps) {
  const { brandName, footer, reserveHref, reserveLabel } = data;
  const location = footer.location;
  const cityLine = footer.branches
    .map((branch) => branch.city)
    .filter(Boolean)
    .join(" · ");

  return (
    <footer
      id="footer"
      className="w-full border-t border-[#183D32]/15 bg-[#183D32] text-[#F4EBDD]"
    >
      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col items-start gap-4 lg:col-span-4">
            <p
              style={{ fontFamily: "var(--font-template3-serif)" }}
              className="text-3xl font-medium text-[#F4EBDD] sm:text-4xl"
            >
              {brandName}
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-[#F4EBDD]/78">
              {footer.tagline}
            </p>
            {reserveHref && (
              <div className="pt-2">
                <Button
                  asChild
                  className="h-10 rounded-full border-0 bg-[#C6A15B] px-6 text-sm font-semibold text-[#183D32] shadow-none transition-colors hover:bg-[#b58f48]"
                >
                  <Link href={reserveHref} className="inline-flex items-center gap-2">
                    <Calendar className="size-4 stroke-[1.75]" />
                    <span>{reserveLabel}</span>
                  </Link>
                </Button>
              </div>
            )}
          </div>

          {location && footer.hours.length > 0 && (
            <div className="flex flex-col gap-4 lg:col-span-3">
              <h3 className="text-xs font-medium tracking-wider text-[#C6A15B] uppercase">
                Hours · {location.branchName}
              </h3>
              <dl className="flex flex-col gap-3 text-sm">
                {footer.hours.map((entry) => (
                  <div key={entry.label} className="flex flex-col gap-1">
                    <dt className="font-medium text-[#F4EBDD]">{entry.label}</dt>
                    <dd className="tabular-nums text-[#F4EBDD]/75">
                      {entry.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {location && (
            <div className="flex flex-col gap-4 lg:col-span-3">
              <h3 className="text-xs font-medium tracking-wider text-[#C6A15B] uppercase">
                Location & contact
              </h3>
              <address className="flex flex-col gap-2 text-sm not-italic text-[#F4EBDD]/78">
                {location.addressLine1 && <span>{location.addressLine1}</span>}
                {location.addressLine2 && <span>{location.addressLine2}</span>}
                {location.cityLine && <span>{location.cityLine}</span>}
                {location.phone && (
                  <a
                    href={`tel:${location.phone}`}
                    className="pt-1 tabular-nums text-[#F4EBDD] hover:text-[#C6A15B] hover:underline"
                  >
                    {location.phone}
                  </a>
                )}
                {location.email && (
                  <a
                    href={`mailto:${location.email}`}
                    className="hover:text-[#C6A15B] hover:underline"
                  >
                    {location.email}
                  </a>
                )}
              </address>

              {footer.socials.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-4">
                  {footer.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-[#C6A15B] transition-colors hover:text-[#F4EBDD]"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {footer.columns.length > 0 && (
            <div className="flex flex-col gap-6 lg:col-span-2">
            {footer.columns.map((column) => (
              <div key={column.title} className="flex flex-col gap-3">
                <h3 className="text-xs font-medium tracking-wider text-[#C6A15B] uppercase">
                  {column.title}
                </h3>
                <nav
                  aria-label={`${column.title} navigation`}
                  className="flex flex-col gap-2"
                >
                  {column.links.map((link) => (
                    <Link
                      key={`${column.title}-${link.href}-${link.label}`}
                      href={link.href}
                      className="w-fit text-sm text-[#F4EBDD]/78 transition-colors hover:text-[#C6A15B]"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>
            ))}
            </div>
          )}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#F4EBDD]/15 pt-6 text-xs text-[#F4EBDD]/65 sm:flex-row sm:items-center">
          <p>{footer.copyright}</p>
          {cityLine && <p>{cityLine}</p>}
        </div>
      </div>
    </footer>
  );
}
