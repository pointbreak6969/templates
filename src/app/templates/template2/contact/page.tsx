import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template2ContactPage } from "@/templates/template2/Template2ContactPage";
import {
  getTemplate2ContactData,
  getTemplate2Metadata,
  TEMPLATE2_BASE_PATH,
} from "@/templates/template2/umarella-data";

const ctx = demoContext(TEMPLATE2_BASE_PATH);

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate2Metadata(["contact"], ctx);
}

export default async function Template2ContactRoute() {
  const data = await getTemplate2ContactData(ctx);
  if (!data) notFound();

  return (
    <Template2ContactPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      whatsapp={data.whatsapp}
      faq={data.faq}
    />
  );
}
