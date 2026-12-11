import type { ReactNode } from "react";

interface Template2DiagonalBackdropProps {
  children: ReactNode;
}

const DIAGONAL_STRIPES_BACKGROUND = [
  "linear-gradient(143deg,",
  "  #F7F0ED 0,",
  "  #F7F0ED 40vw,",
  "  #EFE4DF 40vw,",
  "  #EFE4DF 100vw,",
  "  #F7F0ED 100vw,",
  "  #F7F0ED 128vw,",
  "  #EFE4DF 128vw,",
  "  #EFE4DF 188vw,",
  "  #F7F0ED 188vw,",
  "  #F7F0ED 216vw,",
  "  #EFE4DF 216vw,",
  "  #EFE4DF 276vw,",
  "  #F7F0ED 276vw,",
  "  #F7F0ED 304vw,",
  "  #EFE4DF 304vw,",
  "  #EFE4DF 364vw,",
  "  #F7F0ED 364vw",
  ")",
].join("\n");

/**
 * Full-page parallel diagonal stripe background running below the header:
 * warm `#F7F0ED` canvas with subtle `#EFE4DF` diagonal bands.
 */
export function Template2DiagonalBackdrop({
  children,
}: Template2DiagonalBackdropProps) {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-[#F7F0ED] text-[#30262D]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-20 bottom-0"
        style={{ backgroundImage: DIAGONAL_STRIPES_BACKGROUND }}
      />
      <div className="relative z-10 flex min-h-screen flex-col">
        {children}
      </div>
    </div>
  );
}
