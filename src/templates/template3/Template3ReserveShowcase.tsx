import Link from "next/link";
import { Calendar, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Template3ReserveShowcaseData } from "./data";

interface Template3ReserveShowcaseProps {
  data: Template3ReserveShowcaseData;
}

export function Template3ReserveShowcase({
  data,
}: Template3ReserveShowcaseProps) {
  const mainImage =
    data.images.main ?? data.images.topInset ?? data.images.bottomInset;
  const topInset = data.images.main ? data.images.topInset : null;
  const bottomInset = data.images.main ? data.images.bottomInset : null;

  return (
    <section
      id="reserve"
      aria-label={data.title}
      className="mx-auto w-full max-w-7xl px-6 pt-12 pb-24 sm:px-10 sm:pt-16 sm:pb-32 lg:px-12"
    >
      <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-12">
        {mainImage && (
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-[540px] sm:pb-14 sm:pl-14">
              <div className="overflow-hidden rounded-2xl border border-[#183D32]/12 bg-[#EDE2CF] shadow-[0_24px_48px_rgba(24,61,50,0.12)]">

                <img
                  src={mainImage.src}
                  alt={mainImage.alt}
                  loading="lazy"
                  className="block aspect-[4/5] w-full object-cover"
                />
              </div>

              {topInset && (
                <div className="pointer-events-none absolute top-10 left-0 hidden w-36 overflow-hidden rounded-xl border-4 border-[#FAF5EC] bg-[#EDE2CF] shadow-[0_16px_36px_rgba(24,61,50,0.16)] sm:block lg:w-40">

                  <img
                    src={topInset.src}
                    alt={topInset.alt}
                    loading="lazy"
                    className="block aspect-square w-full object-cover"
                  />
                </div>
              )}

              {bottomInset && (
                <div className="pointer-events-none absolute right-8 bottom-0 hidden w-40 overflow-hidden rounded-xl border-4 border-[#FAF5EC] bg-[#EDE2CF] shadow-[0_16px_36px_rgba(24,61,50,0.16)] sm:block lg:w-44">

                  <img
                    src={bottomInset.src}
                    alt={bottomInset.alt}
                    loading="lazy"
                    className="block aspect-[4/3] w-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        <div
          className={`flex flex-col items-start ${
            mainImage ? "lg:col-span-6 lg:pl-6" : "lg:col-span-12"
          }`}
        >
          <p className="text-xs font-medium tracking-wider text-[#285C46] uppercase">
            {data.eyebrow}
          </p>

          <h2
            style={{ fontFamily: "var(--font-template3-serif)" }}
            className="mt-3 max-w-lg text-4xl leading-[1.06] font-medium tracking-[-0.02em] text-[#183D32] sm:text-5xl lg:text-[56px]"
          >
            {data.title}
          </h2>

          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[#183D32]/80">
            {data.description}
          </p>

          {(data.primaryAction || data.secondaryAction) && (
            <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
              {data.primaryAction && (
                <Button
                  asChild
                  className="h-auto flex-1 justify-start rounded-xl border-0 bg-[#183D32] px-5 py-4 text-left text-[#F4EBDD] shadow-none transition-colors hover:bg-[#285C46]"
                >
                  <Link
                    href={data.primaryAction.href}
                    className="flex items-center gap-3.5"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#C6A15B] text-[#183D32]">
                      <Calendar className="size-4 stroke-[1.75]" />
                    </span>
                    <span>
                      <span className="block text-[11px] font-medium tracking-wide text-[#C6A15B] uppercase">
                        {data.primaryAction.eyebrow}
                      </span>
                      <span className="mt-0.5 block text-base font-semibold text-[#F4EBDD]">
                        {data.primaryAction.label}
                      </span>
                    </span>
                  </Link>
                </Button>
              )}

              {data.secondaryAction && (
                <Button
                  asChild
                  variant="outline"
                  className="h-auto flex-1 justify-start rounded-xl border-[#183D32]/15 bg-[#FAF5EC] px-5 py-4 text-left text-[#183D32] shadow-none transition-colors hover:border-[#C6A15B] hover:bg-[#EDE2CF]"
                >
                  <a
                    href={data.secondaryAction.href}
                    className="flex items-center gap-3.5"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#183D32]/10 text-[#183D32]">
                      <MapPin className="size-4 stroke-[1.75] text-[#285C46]" />
                    </span>
                    <span>
                      <span className="block text-[11px] font-medium tracking-wide text-[#285C46] uppercase">
                        {data.secondaryAction.eyebrow}
                      </span>
                      <span className="mt-0.5 block text-base font-semibold text-[#183D32]">
                        {data.secondaryAction.label}
                      </span>
                    </span>
                  </a>
                </Button>
              )}
            </div>
          )}

          {data.branches.length > 0 && (
            <Card className="mt-8 w-full rounded-2xl border border-[#183D32]/12 bg-[#FAF5EC] py-0 shadow-none ring-0">
              <CardContent className="divide-y divide-[#183D32]/10 p-0">
                {data.branches.map((branch) => (
                  <div
                    key={branch.id}
                    className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-[#183D32]">
                          {branch.name}
                        </span>
                        {branch.bookable ? (
                          <Badge
                            variant="secondary"
                            className="rounded-full bg-[#C6A15B]/25 px-2 py-0 text-[10px] font-medium text-[#183D32]"
                          >
                            Bookings open
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="rounded-full border-[#183D32]/20 px-2 py-0 text-[10px] font-medium text-[#285C46]"
                          >
                            Walk-in
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#183D32]/65">
                        {branch.addressLine}
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-[#285C46]">
                      <Clock className="size-3.5 shrink-0 text-[#C6A15B]" />
                      <span>{branch.hoursSummary}</span>
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}
