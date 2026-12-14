import { cn } from "@/lib/utils";

interface Template8SectionHeadingProps {
  eyebrow: string;
  title: string;
  align?: "center" | "left";
  className?: string;
}

export function Template8SectionHeading({
  eyebrow,
  title,
  align = "center",
  className,
}: Template8SectionHeadingProps) {
  return (
    <div
      className={cn(
        align === "center" ? "mx-auto max-w-xl text-center" : "text-left",
        className
      )}
    >
      <p className="text-sm font-normal tracking-[0.08em] text-[#d6ad86] capitalize sm:text-base">
        {eyebrow}
      </p>
      <h2 className="t8-serif mt-2 text-3xl leading-[1.2] font-semibold text-[#2c3033] sm:text-[42px]">
        {title}
      </h2>
    </div>
  );
}
