import { Template3MenuPage } from "@/templates/template3/Template3MenuPage";
import {
  getTemplate3ChromeData,
  getUmarellaMenus,
  getUmarellaRestaurant,
} from "@/templates/template3/umarella-data";

export default async function Template3MenuRoutePage() {
  const [chrome, restaurant, menusData] = await Promise.all([
    getTemplate3ChromeData(),
    getUmarellaRestaurant(),
    getUmarellaMenus(),
  ]);

  return (
    <Template3MenuPage
      chrome={chrome}
      restaurant={restaurant}
      menus={menusData.menus}
    />
  );
}
