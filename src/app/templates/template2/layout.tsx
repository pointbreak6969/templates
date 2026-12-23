import type { Metadata } from "next";
import { demoContext } from "@/shared/site-context";
import { template2FontClassName } from "@/templates/template2/fonts";
import "@/templates/template2/theme.css";
import {
  getTemplate2Metadata,
  TEMPLATE2_BASE_PATH,
} from "@/templates/template2/umarella-data";

const ctx = demoContext(TEMPLATE2_BASE_PATH);

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate2Metadata([], ctx);
}

export default function Template2Layout({
  children,
}: LayoutProps<"/templates/template2">) {
  return (
    <div
      className={`${template2FontClassName} template2-root w-full bg-[var(--t2-bg)] text-[var(--t2-ink)] antialiased`}
    >
      {children}
    </div>
  );
}
