import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template7MenuPage } from "@/templates/template7/Template7MenuPage";
import { TEMPLATE7_BASE_PATH } from "@/templates/template7/data";
import {
  getTemplate7MenuPageData,
  getTemplate7Metadata,
} from "@/templates/template7/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate7Metadata(["menu"], demoContext(TEMPLATE7_BASE_PATH));
}

export default async function Template7MenuRoute() {
  const data = await getTemplate7MenuPageData(
    demoContext(TEMPLATE7_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template7MenuPage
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
