import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template8MenuPage } from "@/templates/template8/Template8MenuPage";
import { TEMPLATE8_BASE_PATH } from "@/templates/template8/data";
import {
  getTemplate8MenuPageData,
  getTemplate8Metadata,
} from "@/templates/template8/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate8Metadata(["menu"], demoContext(TEMPLATE8_BASE_PATH));
}

export default async function Template8MenuRoute() {
  const data = await getTemplate8MenuPageData(
    demoContext(TEMPLATE8_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template8MenuPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      categories={data.categories}
      bannerImage={data.bannerImage}
      bannerSubtitle={data.bannerSubtitle}
      heading={data.heading}
      bottomCta={data.bottomCta}
    />
  );
}
