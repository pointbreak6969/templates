import type { ReactNode } from "react";

interface Template2DiagonalBackdropProps {
  children: ReactNode;
}

/**
 * Full-page warm limestone surface wrapper for Template 2.
 */
export function Template2DiagonalBackdrop({
  children,
}: Template2DiagonalBackdropProps) {
  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#f7f4ee] text-[#1f1b16]">
      {children}
    </div>
  );
}
