import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template7ContactPage } from "@/templates/template7/Template7ContactPage";
import { TEMPLATE7_BASE_PATH } from "@/templates/template7/data";
import {
  getTemplate7ContactData,
  getTemplate7Metadata,
} from "@/templates/template7/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate7Metadata(["contact"], demoContext(TEMPLATE7_BASE_PATH));
}

export default async function Template7ContactRoute() {
  const data = await getTemplate7ContactData(
    demoContext(TEMPLATE7_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template7ContactPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      bannerImage={data.bannerImage}
      whatsapp={data.whatsapp}
      faq={data.faq}
    />
  );
}
