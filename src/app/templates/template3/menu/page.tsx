import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE3_BASE_PATH } from "@/templates/template3/data";
import { Template3MenuPage } from "@/templates/template3/Template3MenuPage";
import { getTemplate3MenuPageData } from "@/templates/template3/umarella-data";

export default async function Template3MenuRoutePage() {
  const data = await getTemplate3MenuPageData(demoContext(TEMPLATE3_BASE_PATH));
  if (!data) notFound();

  return (
    <Template3MenuPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      menus={data.menus}
    />
  );
}
