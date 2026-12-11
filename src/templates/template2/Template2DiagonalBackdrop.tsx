import type { ReactNode } from "react";

interface Template2DiagonalBackdropProps {
  children: ReactNode;
}

const DIAGONAL_STRIPES_BACKGROUND = [
  "linear-gradient(143deg,",
  "  #ffffff 0,",
  "  #ffffff 40vw,",
  "  #f2f4f8 40vw,",
  "  #f2f4f8 100vw,",
  "  #ffffff 100vw,",
  "  #ffffff 128vw,",
  "  #f2f4f8 128vw,",
  "  #f2f4f8 188vw,",
  "  #ffffff 188vw,",
  "  #ffffff 216vw,",
  "  #f2f4f8 216vw,",
  "  #f2f4f8 276vw,",
  "  #ffffff 276vw,",
  "  #ffffff 304vw,",
  "  #f2f4f8 304vw,",
  "  #f2f4f8 364vw,",
  "  #ffffff 364vw",
  ")",
].join("\n");

/**
 * Full-page parallel diagonal stripe background running below the header:
 * crisp white canvas with clean top-right-to-bottom-left `#f4f6fa` bands.
 */
export function Template2DiagonalBackdrop({
  children,
}: Template2DiagonalBackdropProps) {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-white text-[#231E41]">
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
