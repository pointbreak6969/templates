import { Template4Home } from "@/templates/template4/Template4Home";
import { getTemplate4HomeData } from "@/templates/template4/umarella-data";
import { TEMPLATE4_BASE_PATH } from "@/templates/template4/data";
import { demoContext } from "@/shared/site-context";

export default async function Template4HomePage() {
  const data = await getTemplate4HomeData(demoContext(TEMPLATE4_BASE_PATH));

  return (
    <Template4Home
      chrome={data.chrome}
      restaurant={data.restaurant}
      initialAvailability={data.initialAvailability}
      heroSlides={data.heroSlides}
      about={data.about}
      introBanner={data.introBanner}
      menuGroups={data.menuGroups}
      testimonials={data.testimonials}
      chefs={data.chefs}
      ingredients={data.ingredients}
      recentPosts={data.recentPosts}
      bottomCta={data.bottomCta}
    />
  );
}
