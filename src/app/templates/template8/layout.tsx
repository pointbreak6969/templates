import type { Metadata } from "next";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE8_BASE_PATH } from "@/templates/template8/data";
import {
  template8FontClassName,
  template8RootStyle,
} from "@/templates/template8/fonts";
import "@/templates/template8/theme.css";
import { getTemplate8Metadata } from "@/templates/template8/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate8Metadata([], demoContext(TEMPLATE8_BASE_PATH));
}

export default function Template8Layout({
  children,
}: LayoutProps<"/templates/template8">) {
  return (
    <div
      style={template8RootStyle}
      className={`${template8FontClassName} t8-root w-full bg-white antialiased`}
    >
      {children}
    </div>
  );
}
