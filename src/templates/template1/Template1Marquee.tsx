import { Diamond } from "lucide-react";

interface Template1MarqueeProps {
  items: string[];
}

export function Template1Marquee({ items }: Template1MarqueeProps) {
  if (items.length === 0) return null;

  // Duplicate list to create a seamless continuous horizontal loop
  const trackItems = [...items, ...items, ...items, ...items];

  return (
    <section
      aria-label="Restaurant highlights"
      className="relative w-full overflow-hidden border-y border-white/10 bg-[#111418] py-5 text-[#f3efe8] sm:py-6"
    >
      <div className="t1-marquee-viewport overflow-hidden">
        <div className="t1-marquee-track items-center gap-8 sm:gap-12">
          {trackItems.map((item, idx) => (
            <div
              key={`${item}-${idx}`}
              aria-hidden={idx >= items.length}
              className="flex shrink-0 items-center gap-8 sm:gap-12"
            >
              <span
                style={{ fontFamily: "var(--font-template1-serif)" }}
                className="whitespace-nowrap text-xl leading-none font-normal tracking-[0.04em] text-[#f3efe8]/90 sm:text-2xl"
              >
                {item}
              </span>
              <Diamond
                aria-hidden="true"
                className="size-2.5 shrink-0 fill-[#8bb1d4]/70 text-[#8bb1d4]/70"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
