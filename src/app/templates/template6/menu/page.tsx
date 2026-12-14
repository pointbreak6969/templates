import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template6MenuPage } from "@/templates/template6/Template6MenuPage";
import { TEMPLATE6_BASE_PATH } from "@/templates/template6/data";
import {
  getTemplate6MenuPageData,
  getTemplate6Metadata,
} from "@/templates/template6/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate6Metadata(["menu"], demoContext(TEMPLATE6_BASE_PATH));
}

export default async function Template6MenuRoute() {
  const data = await getTemplate6MenuPageData(demoContext(TEMPLATE6_BASE_PATH));
  if (!data) notFound();

  return (
    <Template6MenuPage
      chrome={data.chrome}
      restaurant={data.restaurant}
      menus={data.menus}
      bannerImage={data.bannerImage}
      bannerSubtitle={data.bannerSubtitle}
      heading={data.heading}
      bottomCta={data.bottomCta}
    />
  );
}
