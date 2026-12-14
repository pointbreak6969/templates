import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Template4ContactPage } from "@/templates/template4/Template4ContactPage";
import {
  getTemplate4ContactData,
  getTemplate4Metadata,
} from "@/templates/template4/umarella-data";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";
import { demoContext } from "@/shared/site-context";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate4Metadata(["contact"], demoContext(TEMPLATE4_BASE_PATH));
}

export default async function Template4ContactRoute() {
  const data = await getTemplate4ContactData(demoContext(TEMPLATE4_BASE_PATH));
  if (!data) notFound();

  return (
    <Template4ContactPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      whatsapp={data.whatsapp}
      faq={data.faq}
    />
  );
}
