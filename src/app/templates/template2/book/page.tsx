import { notFound, redirect } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import {
  getTemplate2HomeData,
  TEMPLATE2_BASE_PATH,
} from "@/templates/template2/umarella-data";

const ctx = demoContext(TEMPLATE2_BASE_PATH);

export default async function Template2BookAliasPage() {
  const { chrome } = await getTemplate2HomeData(ctx);
  if (!chrome.reserveHref) notFound();
  redirect(chrome.reserveHref);
}
