import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { RestaurantFooterData } from "./restaurant-footer";

export interface RestaurantFooterTheme {
  /** Outer <footer> background, text color, and top border classes. */
  rootClassName: string;
  /** Optional inline styles (e.g. fontFamily CSS variable) on <footer>. */
  rootStyle?: CSSProperties;
  /** Inner container width/padding override if needed. */
  containerClassName?: string;
  /** Brand logo wordmark typography & color classes. */
  brandClassName: string;
  brandStyle?: CSSProperties;
  /** Subtle uppercase eyebrow above or under the brand name. */
  eyebrowClassName: string;
  /** Short brand statement color & typography classes. */
  taglineClassName: string;
  /** Column heading classes (About Us, Explore, Find Us, Opening Hours). */
  headingClassName: string;
  /** Navigation / contact link classes including hover & focus-visible. */
  linkClassName: string;
  /** Non-link supporting text (address lines, secondary copy). */
  mutedTextClassName: string;
  /** Emphasized text (day labels in hours, icon tints). */
  strongTextClassName: string;
  /** Accent text for icons & "Get Directions" action. */
  accentTextClassName: string;
  /** 1px divider color. */
  separatorClassName: string;
  /** Conversion CTA surface container classes. */
  ctaBoxClassName: string;
  /** Conversion CTA heading typography & color classes. */
  ctaHeadingClassName: string;
  ctaHeadingStyle?: CSSProperties;
  /** Conversion CTA supporting description classes. */
  ctaDescriptionClassName: string;
  /** Primary reservation/action shadcn Button classes. */
  ctaButtonClassName: string;
  /** Optional distinct bottom bar background/border wrapper classes. */
  bottomBarClassName?: string;
  /** Bottom bar text & link classes. */
  bottomTextClassName: string;
  bottomLinkClassName: string;
}

interface RestaurantFooterProps {
  data: RestaurantFooterData;
  theme: RestaurantFooterTheme;
}

export function RestaurantFooter({ data, theme }: RestaurantFooterProps) {
  const hasAbout = data.aboutLinks.length > 0;
  const hasExplore = data.exploreLinks.length > 0;
  const hasContact = Boolean(data.contact);
  const hasHours = data.hours.length > 0;

  return (
    <footer
      id="footer"
      style={theme.rootStyle}
      className={cn("w-full", theme.rootClassName)}
    >
      <div
        className={cn(
          "mx-auto flex w-full max-w-7xl flex-col px-6 pt-16 pb-8 sm:px-10 sm:pt-20 lg:px-12 lg:pt-24",
          theme.containerClassName
        )}
      >
        {/* Section 1 · Brand */}
        <div className="order-1 flex flex-col gap-3 pb-10 lg:pb-12">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <Link
              href={data.homeHref}
              style={theme.brandStyle}
              className={cn(
                "w-fit text-3xl leading-tight tracking-tight transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 sm:text-[34px]",
                theme.brandClassName
              )}
            >
              {data.brandName}
            </Link>
            {data.eyebrow && (
              <p
                className={cn(
                  "text-xs font-medium tracking-[0.18em] uppercase",
                  theme.eyebrowClassName
                )}
              >
                {data.eyebrow}
              </p>
            )}
          </div>
          <p
            className={cn(
              "max-w-xl text-[15px] leading-relaxed",
              theme.taglineClassName
            )}
          >
            {data.tagline}
          </p>
        </div>

        <Separator className={cn("order-1", theme.separatorClassName)} />

        {/* Section 2 · Information (4 columns on desktop; appears below CTA on mobile) */}
        <div className="order-3 py-10 lg:order-2 lg:py-14">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
            {hasAbout && (
              <div className="flex flex-col gap-5 lg:col-span-2">
                <h3
                  className={cn(
                    "text-[13px] font-semibold tracking-[0.14em] uppercase",
                    theme.headingClassName
                  )}
                >
                  About Us
                </h3>
                <nav aria-label="About Us" className="flex flex-col gap-3">
                  {data.aboutLinks.map((item) => (
                    <Link
                      key={`about-${item.href}-${item.label}`}
                      href={item.href}
                      className={cn(
                        "inline-flex min-h-7 w-fit items-center text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current",
                        theme.linkClassName
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </div>
            )}

            {hasExplore && (
              <div className="flex flex-col gap-5 lg:col-span-2">
                <h3
                  className={cn(
                    "text-[13px] font-semibold tracking-[0.14em] uppercase",
                    theme.headingClassName
                  )}
                >
                  Explore
                </h3>
                <nav aria-label="Explore" className="flex flex-col gap-3">
                  {data.exploreLinks.map((item) => (
                    <Link
                      key={`explore-${item.href}-${item.label}`}
                      href={item.href}
                      className={cn(
                        "inline-flex min-h-7 w-fit items-center text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current",
                        theme.linkClassName
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </div>
            )}

            {hasContact && data.contact && (
              <div
                className={cn(
                  "flex flex-col gap-5",
                  hasAbout && hasExplore
                    ? "lg:col-span-4"
                    : hasAbout || hasExplore
                      ? "lg:col-span-5"
                      : "lg:col-span-6"
                )}
              >
                <h3
                  className={cn(
                    "text-[13px] font-semibold tracking-[0.14em] uppercase",
                    theme.headingClassName
                  )}
                >
                  Find Us
                </h3>
                <address className="flex flex-col gap-3 text-[15px] not-italic leading-relaxed">
                  {data.contact.addressLines.length > 0 && (
                    <div className="flex items-start gap-2.5">
                      <MapPin
                        aria-hidden="true"
                        className={cn("mt-1 size-4 shrink-0", theme.accentTextClassName)}
                      />
                      <div className={theme.mutedTextClassName}>
                        {data.contact.addressLines.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.contact.phone && (
                    <a
                      href={`tel:${data.contact.phone.replace(/\s+/g, "")}`}
                      className={cn(
                        "inline-flex min-h-7 w-fit items-center gap-2.5 tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current",
                        theme.linkClassName
                      )}
                    >
                      <Phone
                        aria-hidden="true"
                        className={cn("size-4 shrink-0", theme.accentTextClassName)}
                      />
                      <span>{data.contact.phone}</span>
                    </a>
                  )}

                  {data.contact.email && (
                    <a
                      href={`mailto:${data.contact.email}`}
                      className={cn(
                        "inline-flex min-h-7 w-fit items-center gap-2.5 break-all transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current",
                        theme.linkClassName
                      )}
                    >
                      <Mail
                        aria-hidden="true"
                        className={cn("size-4 shrink-0", theme.accentTextClassName)}
                      />
                      <span>{data.contact.email}</span>
                    </a>
                  )}

                  {data.contact.directionsHref && (
                    <a
                      href={data.contact.directionsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "mt-0.5 inline-flex min-h-8 w-fit items-center gap-1.5 text-sm font-medium underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current",
                        theme.accentTextClassName
                      )}
                    >
                      <span>Get Directions</span>
                      <ArrowUpRight aria-hidden="true" className="size-4" />
                    </a>
                  )}
                </address>
              </div>
            )}

            {hasHours && (
              <div
                className={cn(
                  "flex flex-col gap-5",
                  hasAbout && hasExplore
                    ? "lg:col-span-4"
                    : hasAbout || hasExplore
                      ? "lg:col-span-5"
                      : "lg:col-span-6"
                )}
              >
                <h3
                  className={cn(
                    "text-[13px] font-semibold tracking-[0.14em] uppercase",
                    theme.headingClassName
                  )}
                >
                  Opening Hours
                </h3>
                <dl className="flex flex-col gap-3 text-[15px]">
                  {data.hours.map((entry) => (
                    <div
                      key={entry.label}
                      className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                    >
                      <dt className={cn("font-medium", theme.strongTextClassName)}>
                        {entry.label}
                      </dt>
                      <dd className={cn("tabular-nums", theme.mutedTextClassName)}>
                        {entry.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                {data.specialHoursNote && (
                  <p className={cn("text-xs leading-relaxed", theme.mutedTextClassName)}>
                    Holiday schedule: {data.specialHoursNote}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Section 3 · Conversion CTA (appears right below Brand on mobile) */}
        {data.cta && (
          <div className="order-2 pt-8 lg:order-3 lg:pt-0 lg:pb-12">
            <div
              className={cn(
                "flex flex-col items-start justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:px-10 lg:py-9",
                theme.ctaBoxClassName
              )}
            >
              <div className="flex flex-col gap-2">
                <h2
                  style={theme.ctaHeadingStyle}
                  className={cn(
                    "text-2xl leading-tight tracking-tight sm:text-3xl lg:text-[34px]",
                    theme.ctaHeadingClassName
                  )}
                >
                  {data.cta.heading}
                </h2>
                <p
                  className={cn(
                    "max-w-xl text-sm leading-relaxed sm:text-[15px]",
                    theme.ctaDescriptionClassName
                  )}
                >
                  {data.cta.description}
                </p>
              </div>
              <Button
                asChild
                size="lg"
                className={cn(
                  "h-12 shrink-0 px-7 text-sm font-semibold tracking-wide transition-colors",
                  theme.ctaButtonClassName
                )}
              >
                <Link href={data.cta.buttonHref} className="inline-flex items-center gap-2">
                  <span>{data.cta.buttonLabel}</span>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        )}

        {/* Section 4 · Bottom Bar */}
        <div
          className={cn(
            "order-4 border-t pt-6",
            theme.bottomBarClassName,
            theme.separatorClassName
          )}
        >
          <div
            className={cn(
              "flex flex-col items-start justify-between gap-4 text-[13px] sm:flex-row sm:items-center",
              theme.bottomTextClassName
            )}
          >
            <p>{data.copyright}</p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {data.socials.length > 0 && (
                <nav aria-label="Social media" className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  {data.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${social.label} (opens in a new tab)`}
                      className={cn(
                        "inline-flex min-h-7 items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current",
                        theme.bottomLinkClassName
                      )}
                    >
                      <span>{social.label}</span>
                      <ArrowUpRight aria-hidden="true" className="size-3.5" />
                    </a>
                  ))}
                </nav>
              )}

              {data.legalLinks.length > 0 && (
                <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  {data.legalLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        "inline-flex min-h-7 items-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current",
                        theme.bottomLinkClassName
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
