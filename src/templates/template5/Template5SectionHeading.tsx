import { cn } from "@/lib/utils";

interface Template5SectionHeadingProps {
  eyebrow?: string;
  title: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
}

export function Template5SectionHeading({
  eyebrow,
  title,
  align = "center",
  tone = "dark",
  className,
}: Template5SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className
      )}
    >
      {eyebrow && (
        <span className="text-sm font-medium tracking-[0.06em] text-[#ff5600] capitalize sm:text-base">
          {eyebrow}
        </span>
      )}
      <h2
        className={cn(
          "t5-heading text-3xl leading-[1.2] font-semibold tracking-tight sm:text-4xl lg:text-[46px]",
          tone === "light" ? "text-white" : "text-[#212025]"
        )}
      >
        {title}
      </h2>
    </div>
  );
}
