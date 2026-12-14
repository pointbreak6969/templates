import { notFound, redirect } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE8_BASE_PATH } from "@/templates/template8/data";
import { getTemplate8ChromeData } from "@/templates/template8/umarella-data";

export default async function Template8BookAliasPage() {
  const chrome = await getTemplate8ChromeData(demoContext(TEMPLATE8_BASE_PATH));
  if (!chrome.reserveHref) notFound();
  redirect(chrome.reserveHref);
}
