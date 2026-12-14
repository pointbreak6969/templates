import type { Metadata } from "next";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE6_BASE_PATH } from "@/templates/template6/data";
import {
  template6FontClassName,
  template6RootStyle,
} from "@/templates/template6/fonts";
import "@/templates/template6/theme.css";
import { getTemplate6Metadata } from "@/templates/template6/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate6Metadata([], demoContext(TEMPLATE6_BASE_PATH));
}

export default function Template6Layout({
  children,
}: LayoutProps<"/templates/template6">) {
  return (
    <div
      style={template6RootStyle}
      className={`${template6FontClassName} t6-root w-full bg-white text-[#666666] antialiased`}
    >
      {children}
    </div>
  );
}
