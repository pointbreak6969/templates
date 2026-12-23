import type { Metadata } from "next";
import { demoContext } from "@/shared/site-context";
import { cormorantGaramond } from "@/templates/template1/fonts";
import "@/templates/template1/theme.css";
import { getTemplate1Metadata } from "@/templates/template1/umarella-data";

const SITE_CTX = demoContext("/templates/template1");

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate1Metadata([], SITE_CTX);
}

export default function Template1Layout({
  children,
}: LayoutProps<"/templates/template1">) {
  return (
    <div className={`${cormorantGaramond.variable} template1-scope w-full`}>
      {children}
    </div>
  );
}
