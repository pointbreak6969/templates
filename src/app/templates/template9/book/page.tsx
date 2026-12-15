import { notFound, redirect } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE9_BASE_PATH } from "@/templates/template9/data";
import { getTemplate9ChromeData } from "@/templates/template9/umarella-data";

export default async function Template9BookAliasPage() {
  const chrome = await getTemplate9ChromeData(demoContext(TEMPLATE9_BASE_PATH));
  if (!chrome.reserveHref) notFound();
  redirect(chrome.reserveHref);
}
