import Link from "next/link";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { Template2ChromeData } from "./data";

interface Template2FooterProps {
  data: Template2ChromeData;
}

export function Template2Footer({ data }: Template2FooterProps) {
  const { brandName, footer, reserveHref, reserveLabel } = data;

  return (
    <footer
      id="footer"
      className="w-full border-t border-[#ECEEF4] bg-white text-[#231E41]"
    >
      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          {/* Brand & primary CTA */}
          <div className="flex flex-col items-start gap-4 lg:col-span-4">
            <Link
              href={data.homeHref}
              className="text-2xl font-extrabold tracking-tight text-[#231E41] transition-opacity hover:opacity-80"
            >
              {brandName}
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[#6F6F87]">
              {footer.tagline}
            </p>
            {reserveHref && (
              <div className="pt-2">
                <Button
                  asChild
                  className="h-11 rounded-none bg-[#F5C332] px-6 text-sm font-semibold text-[#231E41] shadow-none transition-colors hover:bg-[#e7b524]"
                >
                  <Link
                    href={reserveHref}
                    className="inline-flex items-center gap-2"
                  >
                    <Calendar className="size-4 stroke-[2]" />
                    <span>{reserveLabel}</span>
                  </Link>
                </Button>
              </div>
            )}
          </div>

          {/* Opening hours */}
          <div className="flex flex-col gap-4 lg:col-span-3">
            <h3 className="text-xs font-bold tracking-wide text-[#231E41] uppercase">
              Hours · {footer.location.branchName}
            </h3>
            <dl className="flex flex-col gap-3 text-sm">
              {footer.hours.map((entry) => (
                <div key={entry.label} className="flex flex-col gap-0.5">
                  <dt className="font-semibold text-[#231E41]">
                    {entry.label}
                  </dt>
                  <dd className="text-[#6F6F87] tabular-nums">{entry.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Address & contact */}
          <div className="flex flex-col gap-4 lg:col-span-3">
            <h3 className="text-xs font-bold tracking-wide text-[#231E41] uppercase">
              Location & Contact
            </h3>
            <address className="flex flex-col gap-1.5 text-sm not-italic text-[#6F6F87]">
              <span>{footer.location.addressLine1}</span>
              {footer.location.addressLine2 && (
                <span>{footer.location.addressLine2}</span>
              )}
              <span>{footer.location.cityLine}</span>
              {footer.location.phone && (
                <a
                  href={`tel:${footer.location.phone}`}
                  className="pt-1.5 font-semibold text-[#231E41] tabular-nums hover:text-[#D49B00]"
                >
                  {footer.location.phone}
                </a>
              )}
              {footer.location.email && (
                <a
                  href={`mailto:${footer.location.email}`}
                  className="hover:text-[#231E41] hover:underline"
                >
                  {footer.location.email}
                </a>
              )}
            </address>

            {footer.socials.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {footer.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#F3F4F8] px-3 py-1.5 text-xs font-semibold text-[#231E41] transition-colors hover:bg-[#F5C332]"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Navigation columns */}
          <div className="flex flex-col gap-6 lg:col-span-2">
            {footer.columns.map((column) => (
              <div key={column.title} className="flex flex-col gap-3">
                <h3 className="text-xs font-bold tracking-wide text-[#231E41] uppercase">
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
                      className="w-fit text-sm text-[#6F6F87] transition-colors hover:text-[#231E41]"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>
            ))}
          </div>
        </div>

        <Separator className="mt-12 bg-[#ECEEF4]" />

        <div className="flex flex-col gap-2 pt-6 text-xs text-[#6F6F87] sm:flex-row sm:items-center sm:justify-between">
          <p>{footer.copyright}</p>
          {footer.cuisines.length > 0 && (
            <p className="font-medium text-[#231E41]/70">
              {footer.cuisines.join(" · ")}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
