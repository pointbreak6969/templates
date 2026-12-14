import { notFound, redirect } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE6_BASE_PATH } from "@/templates/template6/data";
import { getTemplate6ChromeData } from "@/templates/template6/umarella-data";

export default async function Template6BookAliasPage() {
  const chrome = await getTemplate6ChromeData(demoContext(TEMPLATE6_BASE_PATH));
  if (!chrome.reserveHref) notFound();
  redirect(chrome.reserveHref);
}
