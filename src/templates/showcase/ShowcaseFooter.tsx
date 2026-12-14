import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import type { RestaurantShowcaseData } from "./restaurant-showcase";
import { SHOWCASE_THEMES } from "./theme-data";

export function ShowcaseFooter({ data }: { data: RestaurantShowcaseData }) {
  const locationLabel = data.address?.city
    ? `${data.typeLabel} in ${data.address.city}`
    : data.typeLabel;

  return (
    <footer className="bg-[#0e0e0f] text-white">
      <div className="mx-auto w-full max-w-7xl px-6 py-12 sm:px-10 lg:px-12">
        <div className="grid gap-10 border-t border-white/10 pt-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-lg font-semibold tracking-[-0.01em]">
              {data.name}
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/50">
              {locationLabel}, shown through four template themes from the
              linked API payload.
            </p>
            <div className="mt-5 space-y-2 text-sm text-white/65">
              {data.address && (
                <p className="flex items-start gap-2">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-white/50"
                    strokeWidth={1.5}
                  />
                  {[
                    data.address.line1,
                    data.address.city,
                    data.address.postalCode,
                    data.address.countryCode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              )}
              {data.phone && (
                <a
                  href={`tel:${data.phone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-2 hover:text-white"
                >
                  <Phone
                    aria-hidden="true"
                    className="size-4 shrink-0 text-white/50"
                    strokeWidth={1.5}
                  />
                  {data.phone}
                </a>
              )}
              {data.email && (
                <a
                  href={`mailto:${data.email}`}
                  className="flex items-center gap-2 hover:text-white"
                >
                  <Mail
                    aria-hidden="true"
                    className="size-4 shrink-0 text-white/50"
                    strokeWidth={1.5}
                  />
                  {data.email}
                </a>
              )}
            </div>
          </div>

          <nav aria-label="Theme anchors" className="md:col-span-3">
            <p className="text-[11px] font-medium tracking-[0.18em] text-white/50 uppercase">
              Preview themes
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {SHOWCASE_THEMES.map((theme) => (
                <li key={theme.id}>
                  <a
                    href={`#${theme.id}`}
                    className="inline-flex items-center gap-2 text-white/65 transition-colors hover:text-white"
                  >
                    <span className="text-[11px] tabular-nums text-white/30">
                      {theme.index}
                    </span>
                    {theme.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-4">
            <p className="text-[11px] font-medium tracking-[0.18em] text-white/50 uppercase">
              Elsewhere
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {data.socials.map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-white/65 transition-colors hover:text-white"
                  >
                    {social.label}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5"
                      strokeWidth={1.75}
                    />
                  </a>
                </li>
              ))}
              {data.reviewsUrl && (
                <li>
                  <a
                    href={data.reviewsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-white/65 transition-colors hover:text-white"
                  >
                    Google reviews
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5"
                      strokeWidth={1.75}
                    />
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50">
          <p>Source: {data.sourceHost}</p>
          <p>
            {data.typeLabel} &middot; {data.priceRangeLabel}
          </p>
        </div>
      </div>
    </footer>
  );
}
