import type { Metadata } from "next";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";
import {
  template4FontClassName,
  template4RootStyle,
} from "@/templates/template4/fonts";
import { getTemplate4Metadata } from "@/templates/template4/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate4Metadata([], demoContext(TEMPLATE4_BASE_PATH));
}

export default function Template4Layout({
  children,
}: LayoutProps<"/templates/template4">) {
  return (
    <div
      style={template4RootStyle}
      className={`${template4FontClassName} w-full bg-white text-[#666666] antialiased`}
    >
      {children}
    </div>
  );
}
