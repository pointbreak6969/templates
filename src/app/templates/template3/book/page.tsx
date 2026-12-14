import { notFound, redirect } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE3_BASE_PATH } from "@/templates/template3/data";
import { getTemplate3ChromeData } from "@/templates/template3/umarella-data";

export default async function Template3BookAliasPage() {
  const chrome = await getTemplate3ChromeData(demoContext(TEMPLATE3_BASE_PATH));
  if (!chrome.reserveHref) notFound();
  redirect(chrome.reserveHref);
}
