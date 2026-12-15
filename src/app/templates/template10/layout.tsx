import type { Metadata } from "next";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE10_BASE_PATH } from "@/templates/template10/data";
import {
  template10FontClassName,
  template10RootStyle,
} from "@/templates/template10/fonts";
import "@/templates/template10/theme.css";
import { getTemplate10Metadata } from "@/templates/template10/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate10Metadata([], demoContext(TEMPLATE10_BASE_PATH));
}

export default function Template10Layout({
  children,
}: LayoutProps<"/templates/template10">) {
  return (
    <div
      style={template10RootStyle}
      className={`${template10FontClassName} t10-root w-full bg-[#f2efe7] antialiased`}
    >
      {children}
    </div>
  );
}
