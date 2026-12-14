import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template5ContactPage } from "@/templates/template5/Template5ContactPage";
import { TEMPLATE5_BASE_PATH } from "@/templates/template5/data";
import {
  getTemplate5ContactData,
  getTemplate5Metadata,
} from "@/templates/template5/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate5Metadata(["contact"], demoContext(TEMPLATE5_BASE_PATH));
}

export default async function Template5ContactRoute() {
  const data = await getTemplate5ContactData(demoContext(TEMPLATE5_BASE_PATH));
  if (!data) notFound();

  return (
    <Template5ContactPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      bannerImage={data.bannerImage}
      whatsapp={data.whatsapp}
      faq={data.faq}
    />
  );
}
