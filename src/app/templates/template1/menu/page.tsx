import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template1MenuPage } from "@/templates/template1/Template1MenuPage";
import { getTemplate1MenuPageData } from "@/templates/template1/umarella-data";

const SITE_CTX = demoContext("/templates/template1");

export default async function Template1MenuRoutePage() {
  const data = await getTemplate1MenuPageData(SITE_CTX);
  if (!data) notFound();

  return (
    <Template1MenuPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      menus={data.menus}
    />
  );
}
