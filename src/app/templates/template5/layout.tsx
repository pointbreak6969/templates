import type { Metadata } from "next";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE5_BASE_PATH } from "@/templates/template5/data";
import {
  template5FontClassName,
  template5RootStyle,
} from "@/templates/template5/fonts";
import "@/templates/template5/theme.css";
import { getTemplate5Metadata } from "@/templates/template5/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate5Metadata([], demoContext(TEMPLATE5_BASE_PATH));
}

export default function Template5Layout({
  children,
}: LayoutProps<"/templates/template5">) {
  return (
    <div
      style={template5RootStyle}
      className={`${template5FontClassName} t5-root w-full bg-white text-[#212025] antialiased`}
    >
      {children}
    </div>
  );
}
