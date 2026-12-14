import { notFound, redirect } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";
import { getTemplate4ChromeData } from "@/templates/template4/umarella-data";

export default async function Template4BookAliasPage() {
  const chrome = await getTemplate4ChromeData(demoContext(TEMPLATE4_BASE_PATH));
  if (!chrome.reserveHref) notFound();
  redirect(chrome.reserveHref);
}
