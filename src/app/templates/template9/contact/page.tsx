import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template9ContactPage } from "@/templates/template9/Template9ContactPage";
import { TEMPLATE9_BASE_PATH } from "@/templates/template9/data";
import {
  getTemplate9ContactData,
  getTemplate9Metadata,
} from "@/templates/template9/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate9Metadata(["contact"], demoContext(TEMPLATE9_BASE_PATH));
}

export default async function Template9ContactRoute() {
  const data = await getTemplate9ContactData(
    demoContext(TEMPLATE9_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template9ContactPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      bannerImage={data.bannerImage}
      whatsapp={data.whatsapp}
      faq={data.faq}
    />
  );
}
