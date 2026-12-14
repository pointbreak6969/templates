import { cn } from "@/lib/utils";

interface Template6SectionHeadingProps {
  scriptEyebrow?: string;
  title: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
}

export function Template6SectionHeading({
  scriptEyebrow,
  title,
  align = "center",
  tone = "dark",
  className,
}: Template6SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className
      )}
    >
      {scriptEyebrow && (
        <span className="t6-script text-[28px] leading-tight text-[#d61c22] sm:text-[30px]">
          {scriptEyebrow}
        </span>
      )}
      <h2
        className={cn(
          "t6-display text-3xl leading-[1.2] font-bold tracking-[0.14em] uppercase sm:text-4xl lg:text-[50px]",
          tone === "light" ? "text-white" : "text-[#222222]"
        )}
      >
        {title}
      </h2>
    </div>
  );
}
