import { Badge } from "@/components/ui/badge";
import type { Template2HeroDish } from "./data";

interface Template2HeroCollageProps {
  dishes: Template2HeroDish[];
  callouts: {
    top: string;
    bottom: string;
  };
}

/**
 * Overlapping 3-plate circular dish collage with floating dish label callouts.
 */
export function Template2HeroCollage({
  dishes,
  callouts,
}: Template2HeroCollageProps) {
  const plateLeft = dishes[0];
  const plateTopRight = dishes[1] ?? dishes[0];
  const plateBottomRight = dishes[2] ?? dishes[0];

  return (
    <div className="relative mx-auto h-[430px] w-full max-w-[540px] select-none sm:h-[520px] lg:h-[560px]">
      {/* Plate 2 (Top Right) — primary plum ceramic rim */}
      {plateTopRight && (
        <div className="absolute top-0 right-2 z-10 size-48 rounded-full bg-[#513449] p-2.5 shadow-[0_24px_48px_rgba(48,38,45,0.18)] transition-transform duration-300 ease-out hover:-translate-y-1 motion-reduce:transition-none sm:right-4 sm:size-60 lg:size-[250px]">
          <div className="size-full overflow-hidden rounded-full bg-[#EFE4DF]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={plateTopRight.imageUrl}
              alt={plateTopRight.alt}
              className="size-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Plate 1 (Middle Left) — secondary mauve ceramic rim */}
      {plateLeft && (
        <div className="absolute top-[105px] left-2 z-20 size-44 rounded-full bg-[#79576D] p-2.5 shadow-[0_24px_48px_rgba(48,38,45,0.2)] transition-transform duration-300 ease-out hover:-translate-y-1 motion-reduce:transition-none sm:top-[120px] sm:left-4 sm:size-56 lg:size-[236px]">
          <div className="size-full overflow-hidden rounded-full bg-[#EFE4DF]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={plateLeft.imageUrl}
              alt={plateLeft.alt}
              className="size-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Plate 3 (Bottom Right) — soft rose accent ceramic rim */}
      {plateBottomRight && (
        <div className="absolute right-6 bottom-2 z-10 size-48 rounded-full bg-[#C9A6A8] p-2.5 shadow-[0_24px_48px_rgba(48,38,45,0.16)] transition-transform duration-300 ease-out hover:-translate-y-1 motion-reduce:transition-none sm:right-10 sm:bottom-2 sm:size-60 lg:size-[248px]">
          <div className="size-full overflow-hidden rounded-full bg-[#EFE4DF]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={plateBottomRight.imageUrl}
              alt={plateBottomRight.alt}
              className="size-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Top floating dish label */}
      <div className="absolute top-[52px] right-[105px] z-30 sm:top-[64px] sm:right-[150px]">
        <Badge
          variant="secondary"
          className="relative h-auto rounded-xl border border-[#513449]/15 bg-[#FCF9F7] px-4 py-2.5 text-xs font-semibold text-[#30262D] shadow-[0_12px_32px_rgba(48,38,45,0.14)] sm:text-sm"
        >
          {callouts.top}
        </Badge>
        <span
          aria-hidden="true"
          className="absolute -bottom-1.5 right-6 size-3 rotate-45 border-r border-b border-[#513449]/15 bg-[#FCF9F7]"
        />
      </div>

      {/* Bottom floating dish label */}
      <div className="absolute bottom-[136px] left-[24%] z-30 sm:bottom-[160px] sm:left-[26%]">
        <Badge
          variant="secondary"
          className="relative h-auto rounded-xl border border-[#513449]/15 bg-[#FCF9F7] px-4 py-2.5 text-xs font-semibold text-[#30262D] shadow-[0_12px_32px_rgba(48,38,45,0.14)] sm:text-sm"
        >
          {callouts.bottom}
        </Badge>
        <span
          aria-hidden="true"
          className="absolute -bottom-1.5 right-6 size-3 rotate-45 border-r border-b border-[#513449]/15 bg-[#FCF9F7]"
        />
      </div>
    </div>
  );
}
