import type { Metadata } from "next";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE7_BASE_PATH } from "@/templates/template7/data";
import {
  template7FontClassName,
  template7RootStyle,
} from "@/templates/template7/fonts";
import "@/templates/template7/theme.css";
import { getTemplate7Metadata } from "@/templates/template7/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate7Metadata([], demoContext(TEMPLATE7_BASE_PATH));
}

export default function Template7Layout({
  children,
}: LayoutProps<"/templates/template7">) {
  return (
    <div
      style={template7RootStyle}
      className={`${template7FontClassName} t7-root w-full bg-white antialiased`}
    >
      {children}
    </div>
  );
}
