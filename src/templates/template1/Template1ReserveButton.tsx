"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Template1ReserveButtonProps {
  label: string;
  icon?: ReactNode;
  className?: string;
  href?: string;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  disabled?: boolean;
}

/**
 * Animated Reserve CTA button sharing the template1 shade-cycling background
 * and ease-out-to-ease-in hover label roll. Renders as a Next.js Link when
 * `href` is provided, or a native button otherwise.
 */
export function Template1ReserveButton({
  label,
  icon,
  className,
  href,
  type = "button",
  onClick,
  disabled,
}: Template1ReserveButtonProps) {
  const sharedClasses = cn(
    "reserve-shade-button rounded-full border-0 font-medium uppercase shadow-none hover:brightness-[0.98]",
    className
  );

  const content = (
    <>
      {icon}
      <span className="reserve-roll-track">
        <span className="reserve-roll-primary">{label}</span>
        <span aria-hidden="true" className="reserve-roll-secondary">
          {label}
        </span>
      </span>
    </>
  );

  if (href) {
    return (
      <Button asChild className={sharedClasses}>
        <Link href={href} onClick={onClick}>
          {content}
        </Link>
      </Button>
    );
  }

  return (
    <Button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={sharedClasses}
    >
      {content}
    </Button>
  );
}
