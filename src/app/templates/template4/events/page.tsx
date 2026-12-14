import { notFound, redirect } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";
import { getTemplate4EventsData } from "@/templates/template4/umarella-data";

export default async function Template4EventsRedirectPage() {
  const data = await getTemplate4EventsData(demoContext(TEMPLATE4_BASE_PATH));
  if (!data) notFound();
  redirect(`${TEMPLATE4_BASE_PATH}/private-events`);
}
