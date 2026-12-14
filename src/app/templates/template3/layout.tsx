import type { Metadata } from "next";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE3_BASE_PATH } from "@/templates/template3/data";
import { template3Serif } from "@/templates/template3/fonts";
import { getTemplate3Metadata } from "@/templates/template3/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate3Metadata([], demoContext(TEMPLATE3_BASE_PATH));
}

export default function Template3Layout({
  children,
}: LayoutProps<"/templates/template3">) {
  return (
    <div
      className={`${template3Serif.variable} w-full bg-[#F4EBDD] text-[#183D32]`}
    >
      {children}
    </div>
  );
}
