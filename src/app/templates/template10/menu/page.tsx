import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template10MenuPage } from "@/templates/template10/Template10MenuPage";
import { TEMPLATE10_BASE_PATH } from "@/templates/template10/data";
import {
  getTemplate10MenuPageData,
  getTemplate10Metadata,
} from "@/templates/template10/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate10Metadata(["menu"], demoContext(TEMPLATE10_BASE_PATH));
}

export default async function Template10MenuRoute() {
  const data = await getTemplate10MenuPageData(
    demoContext(TEMPLATE10_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template10MenuPage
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
