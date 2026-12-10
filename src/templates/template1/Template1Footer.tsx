import Link from "next/link";
import { ArrowUp } from "lucide-react";
import type { Template1ChromeData } from "./data";
import { Template1ReserveButton } from "./Template1ReserveButton";

interface Template1FooterProps {
  data: Template1ChromeData;
}

export function Template1Footer({ data }: Template1FooterProps) {
  const { brandName, footer, reserveButtonLabel, reserveHref } = data;

  return (
    <footer
      id="footer"
      className="w-full border-t border-neutral-200 bg-white text-neutral-900"
    >
      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col items-start gap-4 lg:col-span-4">
            <p
              style={{ fontFamily: "var(--font-template1-serif)" }}
              className="text-3xl font-medium tracking-[-0.02em] text-neutral-900 sm:text-4xl"
            >
              {brandName}
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-neutral-600">
              {footer.tagline}
            </p>
            {reserveHref && (
              <div className="pt-2">
                <Template1ReserveButton
                  href={reserveHref}
                  label={reserveButtonLabel}
                  className="h-10 px-6 text-[11px] tracking-[0.14em]"
                />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 lg:col-span-3">
            <h3 className="text-xs font-medium tracking-[0.16em] text-neutral-500 uppercase">
              Hours · {footer.location.branchName}
            </h3>
            <dl className="flex flex-col gap-2.5 text-sm">
              {footer.hours.map((entry) => (
                <div key={entry.label} className="flex flex-col gap-0.5">
                  <dt className="font-medium text-neutral-900">
                    {entry.label}
                  </dt>
                  <dd className="text-neutral-600">{entry.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-3">
            <h3 className="text-xs font-medium tracking-[0.16em] text-neutral-500 uppercase">
              Location & Contact
            </h3>
            <address className="flex flex-col gap-1.5 text-sm not-italic text-neutral-600">
              <span>{footer.location.addressLine1}</span>
              {footer.location.addressLine2 && (
                <span>{footer.location.addressLine2}</span>
              )}
              <span>{footer.location.cityLine}</span>
              {footer.location.phone && (
                <a
                  href={`tel:${footer.location.phone}`}
                  className="pt-1 text-neutral-900 hover:underline"
                >
                  {footer.location.phone}
                </a>
              )}
              {footer.location.email && (
                <a
                  href={`mailto:${footer.location.email}`}
                  className="hover:text-neutral-900 hover:underline"
                >
                  {footer.location.email}
                </a>
              )}
            </address>

            {footer.socials.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-3">
                {footer.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium tracking-[0.1em] text-neutral-500 uppercase transition-colors hover:text-neutral-900"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-6 lg:col-span-2">
            {footer.columns.map((column) => (
              <div key={column.title} className="flex flex-col gap-2.5">
                <h3 className="text-xs font-medium tracking-[0.16em] text-neutral-500 uppercase">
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
                      className="w-fit text-sm text-neutral-600 transition-colors duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutral-900"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-neutral-200/80 pt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-neutral-500">{footer.copyright}</p>
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.14em] text-neutral-600 uppercase transition-colors duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-neutral-900"
          >
            <span>Back to top</span>
            <ArrowUp className="size-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
