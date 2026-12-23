import type { ReactNode } from "react";

interface Template2DiagonalBackdropProps {
  children: ReactNode;
}

/**
 * Full-page warm porcelain canvas wrapper for Template 2.
 */
export function Template2DiagonalBackdrop({
  children,
}: Template2DiagonalBackdropProps) {
  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-[var(--t2-bg)] text-[var(--t2-ink)]">
      {children}
    </div>
  );
}
