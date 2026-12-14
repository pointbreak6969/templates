import { notFound, redirect } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { getTemplate1ChromeData } from "@/templates/template1/umarella-data";

const SITE_CTX = demoContext("/templates/template1");

/** Canonical `/book` alias — only forwards while reservations are enabled. */
export default async function Template1BookAliasPage() {
  const chrome = await getTemplate1ChromeData(SITE_CTX);
  if (!chrome.reserveHref) notFound();
  redirect(chrome.reserveHref);
}
