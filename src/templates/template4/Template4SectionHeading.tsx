import { cn } from "@/lib/utils";

interface Template4SectionHeadingProps {
  eyebrow: string;
  title: string;
  align?: "center" | "left";
  tone?: "dark" | "light";
  className?: string;
}

export function Template4SectionHeading({
  eyebrow,
  title,
  align = "center",
  tone = "dark",
  className,
}: Template4SectionHeadingProps) {
  return (
    <div
      className={cn(
        align === "center" ? "text-center" : "text-left",
        className
      )}
    >
      <span
        style={{ fontFamily: "var(--font-template4-script), cursive" }}
        className={cn(
          "relative z-0 block text-[40px] leading-none font-normal sm:text-[46px]",
          tone === "light" ? "text-[#e52b34]" : "text-[#e52b34]/85"
        )}
      >
        {eyebrow}
      </span>
      <h2
        className={cn(
          "relative z-10 -mt-3 text-3xl leading-[1.25] font-black tracking-tight sm:text-[40px]",
          tone === "light" ? "text-white" : "text-black/85"
        )}
      >
        {title}
      </h2>
    </div>
  );
}
