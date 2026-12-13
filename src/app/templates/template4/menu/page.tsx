import type { Metadata } from "next";
import { Template4MenuPage } from "@/templates/template4/Template4MenuPage";
import {
  getTemplate4ChromeData,
  getUmarellaMenus,
  getUmarellaRestaurant,
} from "@/templates/template4/umarella-data";

export const metadata: Metadata = {
  title: "Menu · Casa Demo",
  description: "Explore dishes from our oak charcoal grill, seafood, sides, and drinks.",
};

export default async function Template4MenuRoute() {
  const [chrome, restaurant, menusData] = await Promise.all([
    getTemplate4ChromeData(),
    getUmarellaRestaurant(),
    getUmarellaMenus(),
  ]);

  return (
    <Template4MenuPage
      chrome={chrome}
      restaurant={restaurant}
      menus={menusData.menus}
    />
  );
}
