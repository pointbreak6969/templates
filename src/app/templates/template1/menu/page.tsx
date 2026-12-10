import { Template1MenuPage } from "@/templates/template1/Template1MenuPage";
import {
  getTemplate1ChromeData,
  getUmarellaMenus,
  getUmarellaRestaurant,
} from "@/templates/template1/umarella-data";

export default async function Template1MenuRoutePage() {
  const [chrome, restaurant, menusData] = await Promise.all([
    getTemplate1ChromeData(),
    getUmarellaRestaurant(),
    getUmarellaMenus(),
  ]);

  return (
    <Template1MenuPage
      chrome={chrome}
      restaurant={restaurant}
      menus={menusData.menus}
    />
  );
}
