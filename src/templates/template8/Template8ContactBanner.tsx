import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Template8HomeData } from "./data";

interface Template8ContactBannerProps {
  data: Template8HomeData["contactBanner"];
}

export function Template8ContactBanner({ data }: Template8ContactBannerProps) {
  return (
    <section
      aria-label={data.title}
      className="relative isolate w-full overflow-hidden bg-[#f6f5f1] py-20 lg:py-28"
    >
      {data.backgroundImageUrl && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={data.backgroundImageUrl}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 -z-20 size-full object-cover"
        />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/20" />

      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
        <div className="max-w-lg bg-white p-8 shadow-[0_20px_40px_0_rgba(0,0,0,0.08)] sm:p-12">
          <h3 className="t8-serif text-3xl font-semibold text-[#2c3033]">
            {data.title}
          </h3>

          {data.address && (
            <div className="mt-7">
              <h5 className="text-xs font-semibold tracking-wider text-[#2c3033] uppercase">
                Address
              </h5>
              <p className="mt-2 text-sm leading-relaxed text-[#7b7b7b]">
                {data.address}
              </p>
            </div>
          )}

          {data.hours.length > 0 && (
            <div className="mt-7">
              <h5 className="text-xs font-semibold tracking-wider text-[#2c3033] uppercase">
                We Are Open
              </h5>
              <div className="mt-2 space-y-1 text-sm text-[#7b7b7b]">
                {data.hours.map((row) => (
                  <p key={row.label}>
                    {row.label} ({row.value})
                  </p>
                ))}
              </div>
            </div>
          )}

          {(data.phone || data.email) && (
            <div className="mt-7">
              <h5 className="text-xs font-semibold tracking-wider text-[#2c3033] uppercase">
                Reservation
              </h5>
              {data.phone && (
                <p className="mt-2 text-sm text-[#7b7b7b] tabular-nums">
                  <a
                    href={`tel:${data.phone}`}
                    className="transition-colors hover:text-[#d6ad86]"
                  >
                    {data.phone}
                  </a>
                </p>
              )}
              {data.email && (
                <p className="mt-1 text-sm text-[#d6ad86]">
                  <a
                    href={`mailto:${data.email}`}
                    className="transition-colors hover:text-[#2c3033]"
                  >
                    {data.email}
                  </a>
                </p>
              )}
            </div>
          )}

          {data.cta && (
            <Button
              asChild
              className="t8-btn mt-8 h-12 rounded-none bg-[#d6ad86] px-8 text-xs font-medium tracking-[0.08em] text-white uppercase shadow-none hover:bg-[#ffb830]"
            >
              <Link href={data.cta.href}>{data.cta.label}</Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
