import { Suspense } from "react";
import { notFound } from "next/navigation";
import { collectAllBlocks, getMainBranch } from "@/shared/umarella-helpers";
import { Template1CmsPage } from "@/templates/template1/Template1CmsPage";
import {
  getTemplate1AboutTeamBlocks,
  getTemplate1ChromeData,
  getTemplate1FeaturesSection,
  getUmarellaMenus,
  getUmarellaPage,
  getUmarellaPosts,
  getUmarellaRestaurant,
} from "@/templates/template1/umarella-data";

export async function generateStaticParams() {
  const restaurant = await getUmarellaRestaurant();
  return restaurant.entryPages.map((entry) => ({ page: entry.slug }));
}

async function CmsPageContent({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page: slug } = await params;
  const [chrome, restaurant, page] = await Promise.all([
    getTemplate1ChromeData(),
    getUmarellaRestaurant(),
    getUmarellaPage(slug),
  ]);

  if (!page) notFound();

  const blockTypes = new Set(collectAllBlocks(page.blocks).map((b) => b.type));
  const mainBranch = getMainBranch(restaurant);

  const [menusData, postsData, extraBlocks, featuresSection] = await Promise.all([
    blockTypes.has("Menu") ? getUmarellaMenus() : Promise.resolve(null),
    blockTypes.has("Posts") ? getUmarellaPosts() : Promise.resolve(null),
    slug === "about" ? getTemplate1AboutTeamBlocks() : Promise.resolve([]),
    slug === "about" ? getTemplate1FeaturesSection() : Promise.resolve(null),
  ]);

  const branchDishes = (menusData?.menus ?? []).filter(
    (m) => m.branchId === mainBranch.id
  );
  const orderedDishes = [
    ...branchDishes.filter((m) => m.featured),
    ...branchDishes.filter((m) => !m.featured),
  ];

  return (
    <Template1CmsPage
      chrome={chrome}
      page={page}
      blockContext={{
        restaurant,
        dishes: orderedDishes,
        posts: postsData?.data ?? [],
      }}
      extraBlocks={extraBlocks}
      featuresSection={featuresSection}
    />
  );
}

export default function Template1CmsRoutePage({
  params,
}: PageProps<"/templates/template1/[page]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <CmsPageContent params={params} />
    </Suspense>
  );
}
