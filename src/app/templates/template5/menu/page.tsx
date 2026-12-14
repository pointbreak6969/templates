import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoContext } from "@/shared/site-context";
import { Template5MenuPage } from "@/templates/template5/Template5MenuPage";
import { TEMPLATE5_BASE_PATH } from "@/templates/template5/data";
import {
  getTemplate5MenuPageData,
  getTemplate5Metadata,
} from "@/templates/template5/umarella-data";

export async function generateMetadata(): Promise<Metadata> {
  return getTemplate5Metadata(["menu"], demoContext(TEMPLATE5_BASE_PATH));
}

export default async function Template5MenuRoute() {
  const data = await getTemplate5MenuPageData(demoContext(TEMPLATE5_BASE_PATH));
  if (!data) notFound();

  return (
    <Template5MenuPage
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
