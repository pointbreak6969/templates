import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Template4MenuPage } from "@/templates/template4/Template4MenuPage";
import {
  getTemplate4MenuPageData,
  getTemplate4Metadata,
} from "@/templates/template4/umarella-data";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";
import { demoContext } from "@/shared/site-context";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate4Metadata(["menu"], demoContext(TEMPLATE4_BASE_PATH));
}

export default async function Template4MenuRoute() {
  const data = await getTemplate4MenuPageData(
    demoContext(TEMPLATE4_BASE_PATH)
  );
  if (!data) notFound();

  return (
    <Template4MenuPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      menus={data.menus}
      bannerSubtitle={data.bannerSubtitle}
      heading={data.heading}
      bottomCta={data.bottomCta}
    />
  );
}
