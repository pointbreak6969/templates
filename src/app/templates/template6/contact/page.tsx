import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template6ContactPage } from "@/templates/template6/Template6ContactPage";
import { TEMPLATE6_BASE_PATH } from "@/templates/template6/data";
import {
  getTemplate6ContactData,
  getTemplate6Metadata,
} from "@/templates/template6/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate6Metadata(["contact"], demoContext(TEMPLATE6_BASE_PATH));
}

export default async function Template6ContactRoute() {
  const data = await getTemplate6ContactData(demoContext(TEMPLATE6_BASE_PATH));
  if (!data) notFound();

  return (
    <Template6ContactPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      bannerImage={data.bannerImage}
      whatsapp={data.whatsapp}
      faq={data.faq}
    />
  );
}
