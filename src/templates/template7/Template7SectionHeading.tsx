import { cn } from "@/lib/utils";

interface Template7SectionHeadingProps {
  eyebrow?: string;
  title: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
}

export function Template7SectionHeading({
  eyebrow,
  title,
  align = "center",
  tone = "dark",
  className,
}: Template7SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className
      )}
    >
      {eyebrow && <span className="t7-eyebrow mb-3">{eyebrow}</span>}
      <h2
        className={cn(
          "t7-script text-4xl leading-[1.15] sm:text-5xl lg:text-[54px]",
          tone === "light" ? "text-white" : "text-[#222222]"
        )}
      >
        {title}
      </h2>
    </div>
  );
}
