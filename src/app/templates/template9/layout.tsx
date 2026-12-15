import type { Metadata } from "next";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE9_BASE_PATH } from "@/templates/template9/data";
import {
  template9FontClassName,
  template9RootStyle,
} from "@/templates/template9/fonts";
import "@/templates/template9/theme.css";
import { getTemplate9Metadata } from "@/templates/template9/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate9Metadata([], demoContext(TEMPLATE9_BASE_PATH));
}

export default function Template9Layout({
  children,
}: LayoutProps<"/templates/template9">) {
  return (
    <div
      style={template9RootStyle}
      className={`${template9FontClassName} t9-root w-full bg-white antialiased`}
    >
      {children}
    </div>
  );
}
