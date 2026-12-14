import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { TEMPLATE3_BASE_PATH } from "@/templates/template3/data";
import { Template3ContactPage } from "@/templates/template3/Template3ContactPage";
import { getTemplate3ContactData } from "@/templates/template3/umarella-data";

export default async function Template3ContactRoutePage() {
  const data = await getTemplate3ContactData(demoContext(TEMPLATE3_BASE_PATH));
  if (!data) notFound();

  return (
    <Template3ContactPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      whatsapp={data.whatsapp}
      faq={data.faq}
    />
  );
}
