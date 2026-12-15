import { notFound, redirect } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE10_BASE_PATH } from "@/templates/template10/data";
import { getTemplate10ChromeData } from "@/templates/template10/umarella-data";

export default async function Template10BookAliasPage() {
  const chrome = await getTemplate10ChromeData(
    demoContext(TEMPLATE10_BASE_PATH)
  );
  if (!chrome.reserveHref) notFound();
  redirect(chrome.reserveHref);
}
