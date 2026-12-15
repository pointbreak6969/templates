import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template9MenuPage } from "@/templates/template9/Template9MenuPage";
import { TEMPLATE9_BASE_PATH } from "@/templates/template9/data";
import {
  getTemplate9MenuPageData,
  getTemplate9Metadata,
} from "@/templates/template9/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate9Metadata(["menu"], demoContext(TEMPLATE9_BASE_PATH));
}

export default async function Template9MenuRoute() {
  const data = await getTemplate9MenuPageData(
    demoContext(TEMPLATE9_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template9MenuPage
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
