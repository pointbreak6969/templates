import { cn } from "@/lib/utils";

interface Template9SectionHeadingProps {
  title: string;
  subtitle?: string;
  iconUrl?: string;
  tone?: "light" | "dark";
  align?: "center" | "left";
  className?: string;
}

export function Template9SectionHeading({
  title,
  subtitle,
  iconUrl,
  tone = "light",
  align = "center",
  className,
}: Template9SectionHeadingProps) {
  const isDark = tone === "dark";
  const isLeft = align === "left";

  return (
    <div
      className={cn(
        "mx-auto max-w-2xl",
        isLeft ? "mx-0 text-left" : "text-center",
        className
      )}
    >
      {iconUrl && (
        <div className={cn("mb-5", isLeft ? "flex justify-start" : "flex justify-center")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={iconUrl}
            alt=""
            aria-hidden="true"
            className="h-14 w-auto object-contain opacity-90"
          />
        </div>
      )}

      <h2
        className={cn(
          "t9-serif t9-heading-underline text-4xl leading-tight font-normal italic sm:text-[50px]",
          isLeft && "t9-heading-underline-left",
          isDark ? "text-white" : "text-black"
        )}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={cn(
            "t9-body mt-7 text-base leading-[1.6] font-light sm:text-[20px]",
            isDark ? "text-[#a99c92]" : "text-[#a99c92]"
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
