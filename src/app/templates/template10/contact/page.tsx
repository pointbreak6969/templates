import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template10ContactPage } from "@/templates/template10/Template10ContactPage";
import { TEMPLATE10_BASE_PATH } from "@/templates/template10/data";
import {
  getTemplate10ContactData,
  getTemplate10Metadata,
} from "@/templates/template10/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate10Metadata(["contact"], demoContext(TEMPLATE10_BASE_PATH));
}

export default async function Template10ContactRoute() {
  const data = await getTemplate10ContactData(demoContext(TEMPLATE10_BASE_PATH));
  if (!data) notFound();

  return (
    <Template10ContactPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      bannerImage={data.bannerImage}
      whatsapp={data.whatsapp}
      faq={data.faq}
    />
  );
}
