import { notFound, redirect } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE7_BASE_PATH } from "@/templates/template7/data";
import { getTemplate7ChromeData } from "@/templates/template7/umarella-data";

export default async function Template7BookAliasPage() {
  const chrome = await getTemplate7ChromeData(demoContext(TEMPLATE7_BASE_PATH));
  if (!chrome.reserveHref) notFound();
  redirect(chrome.reserveHref);
}
