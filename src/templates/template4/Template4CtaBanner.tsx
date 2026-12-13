import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Template4CtaBannerProps {
  title: string;
  buttonLabel: string;
  buttonHref: string;
}

export function Template4CtaBanner({
  title,
  buttonLabel,
  buttonHref,
}: Template4CtaBannerProps) {
  return (
    <section className="w-full bg-[#e52b34] px-6 py-14 text-center text-white sm:px-10 lg:px-12">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-5">
        <h2 className="text-3xl leading-tight font-black tracking-tight text-white sm:text-[38px]">
          {title}
        </h2>
        <Button
          asChild
          variant="outline"
          className="h-11 rounded-[2px] border-white/85 bg-transparent px-7 text-sm font-medium text-white shadow-none transition-colors hover:bg-white hover:text-[#e52b34]"
        >
          <Link href={buttonHref}>{buttonLabel}</Link>
        </Button>
      </div>
    </section>
  );
}
