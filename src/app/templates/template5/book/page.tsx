import { notFound, redirect } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE5_BASE_PATH } from "@/templates/template5/data";
import { getTemplate5ChromeData } from "@/templates/template5/umarella-data";

export default async function Template5BookAliasPage() {
  const chrome = await getTemplate5ChromeData(demoContext(TEMPLATE5_BASE_PATH));
  if (!chrome.reserveHref) notFound();
  redirect(chrome.reserveHref);
}
