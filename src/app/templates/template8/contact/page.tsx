import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template8ContactPage } from "@/templates/template8/Template8ContactPage";
import { TEMPLATE8_BASE_PATH } from "@/templates/template8/data";
import {
  getTemplate8ContactData,
  getTemplate8Metadata,
} from "@/templates/template8/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate8Metadata(["contact"], demoContext(TEMPLATE8_BASE_PATH));
}

export default async function Template8ContactRoute() {
  const data = await getTemplate8ContactData(
    demoContext(TEMPLATE8_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template8ContactPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      bannerImage={data.bannerImage}
      whatsapp={data.whatsapp}
      faq={data.faq}
    />
  );
}
