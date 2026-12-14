import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template1ContactPage } from "@/templates/template1/Template1ContactPage";
import { getTemplate1ContactData } from "@/templates/template1/umarella-data";

const SITE_CTX = demoContext("/templates/template1");

export default async function Template1ContactRoutePage() {
  const data = await getTemplate1ContactData(SITE_CTX);
  if (!data) notFound();

  return (
    <Template1ContactPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      whatsapp={data.whatsapp}
      faq={data.faq}
    />
  );
}
